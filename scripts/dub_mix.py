"""Re-voice a finished video without re-rendering frames.

python dub_mix.py --project . --voice public/voice_en --video out/final.mp4 --out out/final_en.mp4

Line i of the new voice dir dubs voice clip i of public/plan.json: it starts where the original line's speech
started and is sped up (atempo, capped) when it is longer than the gap before the next line.
Music (fades + ducking) and SFX are mixed with the same rules as src/Video.tsx, then the audio replaces the
video's track with the picture stream copied untouched.
"""
import argparse, json, os, subprocess, sys
import numpy as np

SR = 48000
FPS = 24
ap = argparse.ArgumentParser()
ap.add_argument("--project", required=True)
ap.add_argument("--voice", required=True)
ap.add_argument("--video", required=True)
ap.add_argument("--out", required=True)
ap.add_argument("--max-tempo", type=float, default=1.35)
a = ap.parse_args()
sys.stdout.reconfigure(encoding="utf-8")
os.chdir(a.project)
plan = json.load(open("public/plan.json", encoding="utf-8"))
orig = json.load(open("public/voice/lines.json", encoding="utf-8"))
total = int(plan["durationInFrames"] / FPS * SR)


def load(path, tempo=1.0, trim=False):
    af = []
    if trim:
        af.append("silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse")
    while tempo > 1.0001:
        step = min(tempo, 2.0)
        af.append(f"atempo={step:.4f}")
        tempo /= step
    cmd = ["ffmpeg", "-v", "error", "-i", path] + (["-af", ",".join(af)] if af else []) + ["-f", "f32le", "-ac", "2", "-ar", str(SR), "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2)


def place(bus, x, start, gain=1.0):
    s = max(0, int(start))
    x = x[: max(0, len(bus) - s)]
    bus[s: s + len(x)] += x * (gain[: len(x), None] if isinstance(gain, np.ndarray) else gain)


# 1. voice: one dubbed line per original line, at the original speech start
assert len(orig) == len(plan["voiceClips"]), "lines.json and plan.json disagree; re-run shots.py"
voice = np.zeros((total, 2), np.float32)
windows = []
starts = [ln["start"] for ln in orig]
for i, ln in enumerate(orig):
    src = os.path.join(a.voice, f"l{i:03d}.wav")
    x = load(src, trim=True)
    nxt = starts[i + 1] if i + 1 < len(starts) else plan["durationInFrames"] / FPS
    room = nxt - ln["start"] - 0.12
    dur = len(x) / SR
    tempo = 1.0
    if dur > room:
        tempo = min(a.max_tempo, dur / room)
        x = load(src, tempo, trim=True)
        dur = len(x) / SR
        flag = "  OVERRUN %.2fs" % (dur - room) if dur > room + 0.01 else ""
        print(f"l{i:03d} {len(x)/SR*tempo:.2f}s -> x{tempo:.2f} into {room:.2f}s{flag}")
    place(voice, x, ln["start"] * SR)
    windows.append((ln["start"] * FPS, dur * FPS))

# 2. music with fades and ducking under the new voice (same curve as Video.tsx duck())
fr = np.arange(plan["durationInFrames"] + 1, dtype=np.float64)
duck = np.zeros_like(fr)
for f0, d in windows:
    lo, hi = f0 - 6, f0 + d + 8
    duck = np.maximum(duck, np.interp(fr, [lo - 6, lo, hi, hi + 6], [0, 1, 1, 0]))
bed = np.zeros((total, 2), np.float32)
for m in plan["music"]:
    n = m["to"] - m["from"]
    x = load("public/" + m["src"])[int(m.get("offset", 0) / FPS * SR):][: int(n / FPS * SR)]
    rel = np.arange(len(x)) / SR * FPS
    fade = np.interp(rel, [0, m.get("fadeIn", 24), n - m.get("fadeOut", 36), n], [0, 1, 1, 0])
    dk = np.interp(rel + m["from"], fr, duck)
    place(bed, x, m["from"] / FPS * SR, (m.get("vol", 0.25) * fade * (1 - 0.55 * dk)).astype(np.float32))

# 3. sfx
for s in plan["sfx"]:
    x = load("public/" + s["src"])
    g = s.get("vol", 0.5)
    if s.get("dur"):
        x = x[: int(s["dur"] / FPS * SR)]
        rel = np.arange(len(x)) / SR * FPS
        g = (g * np.interp(rel, [s["dur"] - 6, s["dur"]], [1, 0])).astype(np.float32)
    place(bed, x, max(0, s["frame"]) / FPS * SR, g)

mix = voice + bed
raw = os.path.join("out", "_dub_mix.f32")
mix.astype(np.float32).tofile(raw)
# two-pass loudnorm: one pass undershoots on a 5+ minute mix (measured -15.8 instead of -14 LUFS)
pcm = ["-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", raw]
probe = subprocess.run(["ffmpeg", "-hide_banner", "-nostats"] + pcm + ["-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True, check=True).stderr
m = json.loads(probe[probe.rindex("{"): probe.rindex("}") + 1])
ln = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
      f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000,alimiter=limit=0.7:level=false")
# normalise + limit to a wav first, then mux: limiting inside the mux command left +0.3 dB peaks
wav = raw[:-4] + ".wav"
subprocess.run(["ffmpeg", "-v", "error", "-y"] + pcm + ["-af", ln, "-c:a", "pcm_f32le", wav], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.video, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                "-c:a", "aac", "-b:a", "192k", "-shortest", a.out], check=True)
os.remove(raw)
os.remove(wav)
print("->", a.out)
