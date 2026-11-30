"""Lay voice lines on a timeline with the reference pacing and write voice/lines.json.

Pacing (measured on the Ifverse reference): lines are short and fast, gaps carry the story.
  default gap after a line            0.30 s
  line ends with "..." (cliffhanger)  0.50 s
  speaker changes                     0.45 s
  [pause X] in script.txt             X * --pause-scale s (replaces the default gap; visual-only beats)
Usage: python build_voice.py --dir <project>/public/voice [--lead 0.8]
While TTS is still running: --estimate 14 --out <project>/out/lines_est.json fills missing lines at 14 chars/s
(vi ~14, en ~15) so shots.py can be written and previewed before the voice exists.
"""
import argparse, json, os, re, wave


def dur(path):
    with wave.open(path) as w:
        return w.getnframes() / w.getframerate()


def trim_silence_bounds(path, thr=0.012):
    """Seconds of leading/trailing near-silence OmniVoice pads around speech."""
    import struct
    with wave.open(path) as w:
        n, sr, sw = w.getnframes(), w.getframerate(), w.getsampwidth()
        raw = w.readframes(n)
    if sw != 2:
        return 0.0, 0.0
    s = struct.unpack(f"<{n}h", raw)
    win = int(sr * 0.02)
    lv = [max(abs(x) for x in s[i:i + win]) / 32768 for i in range(0, n, win)]
    first = next((i for i, v in enumerate(lv) if v > thr), 0)
    last = next((i for i, v in enumerate(reversed(lv)) if v > thr), 0)
    return first * 0.02, last * 0.02


ap = argparse.ArgumentParser()
ap.add_argument("--dir", required=True)
ap.add_argument("--pause-scale", type=float, default=0.7, help="multiplier on [pause X]; lower = tighter video")
ap.add_argument("--lead", type=float, default=1.2, help="seconds of picture before the first line (establishing shot)")
ap.add_argument("--partial", action="store_true", help="stop at the first missing wav instead of failing (render an act early)")
ap.add_argument("--estimate", type=float, help="chars/s for lines whose wav does not exist yet")
ap.add_argument("--out", help="output path (default <dir>/lines.json)")
a = ap.parse_args()

items = []
for raw in open(os.path.join(a.dir, "script.txt"), encoding="utf-8"):
    m = re.match(r"\s*(\w+)\s*\|\s*(.+)", raw)
    p = re.match(r"\s*\[pause\s+([\d.]+)\]", raw)
    if m:
        items.append(("line", m.group(1), m.group(2).strip()))
    elif p:
        items.append(("pause", float(p.group(1))))

t = a.lead
out, i, prev_who = [], 0, None
pending_pause = None
for it in items:
    if it[0] == "pause":
        pending_pause = it[1]
        continue
    _, who, text = it
    wav = os.path.join(a.dir, f"l{i:03d}.wav")
    est = not os.path.exists(wav) and a.estimate
    if not os.path.exists(wav) and not est:
        if a.partial:
            print(f"partial: stopped before line {i}")
            break
        raise SystemExit(f"missing {wav} (run tts.py first)")
    head, tail = (0.0, 0.0) if est else trim_silence_bounds(wav)
    if out:
        last = out[-1]
        gap = pending_pause * a.pause_scale if pending_pause is not None else (0.5 if last["text"].rstrip().endswith("...") else 0.45 if who != prev_who else 0.3)
        t = last["start"] + last["dur"] + gap
    d = len(text) / a.estimate if est else dur(wav)
    # start = moment speech is heard; the clip itself is placed `head` seconds earlier.
    out.append({"i": i, "who": who, "text": text, "src": f"voice/l{i:03d}.wav", "start": round(t, 3), "dur": round(d - head - tail, 3), "clip_offset": round(head, 3)})
    pending_pause, prev_who = None, who
    i += 1

end = out[-1]["start"] + out[-1]["dur"] + (pending_pause or 1.0)
json.dump(out, open(a.out or os.path.join(a.dir, "lines.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
speech = sum(x["dur"] for x in out)
print(f"{len(out)} lines, timeline {end:.1f}s, speech {speech:.1f}s ({speech / end * 100:.0f}%; reference 48%)")
