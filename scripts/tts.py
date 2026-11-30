"""Render one wav per spoken line of <voice dir>/script.txt with ONE voice for the whole video.

  python tts.py --dir <project>/public/voice [--only 3,7] [--seed 2] [--speed 1.0]

Engine and voice come from <voice dir>/voice.json (see template/voice.json):
  engine "elevenlabs": cloud API, key in env ELEVENLABS_API_KEY or <project>/.env. Plain python is enough.
  engine "omnivoice":  local model; run this script with the OmniVoice venv python (env OMNIVOICE_PY).
                       No ref yet -> one reference clip is designed from "instruct" with a fixed seed and saved
                       as ref.wav; every line is then cloned from it, so the timbre never drifts between lines.
lexicon.json (optional, same dir): {"written form": "spoken respelling"} applied to TTS input only, e.g.
  {"Like": "Lai", "VAR": "va"}. check_voice.py accepts either form when it listens back.
Existing wavs are skipped unless listed in --only.
"""
import argparse, json, os, re, subprocess, sys, time, urllib.error, urllib.request

LANG = {"vi": "Vietnamese", "en": "English"}
REF_TEXT = {
    "vi": "Một con ruồi bay ngang qua. Bạn chẳng cần suy nghĩ, giơ tay tóm gọn. Một người bình thường mất khoảng một phần tư giây để phản xạ.",
    "en": "A fly buzzes past. Without thinking, you raise your hand and catch it. A normal person takes about a quarter of a second to react.",
}


def spoken_lines(d):
    out = []
    for raw in open(os.path.join(d, "script.txt"), encoding="utf-8"):
        m = re.match(r"\s*(\w+)\s*\|\s*(.+)", raw)
        if m:
            out.append(m.group(2).strip())
    return out


def apply_lexicon(text, lex):
    for k in sorted(lex, key=len, reverse=True):
        text = re.sub(r"(?<!\w)" + re.escape(k) + r"(?!\w)", lex[k], text)
    return text


def api_key(project):
    if os.environ.get("ELEVENLABS_API_KEY"):
        return os.environ["ELEVENLABS_API_KEY"].strip()
    env = os.path.join(project, ".env")
    if os.path.exists(env):
        for ln in open(env, encoding="utf-8"):
            if ln.strip().startswith("ELEVENLABS_API_KEY="):
                return ln.split("=", 1)[1].strip().strip('"')
    sys.exit("ElevenLabs: no API key. Put ELEVENLABS_API_KEY=... in <project>/.env (see HUONG-DAN.md)")


def eleven(text, prev, nxt, cfg, lang, speed, seed, key, out):
    e = cfg["elevenlabs"]
    if not e.get("voice_id"):
        sys.exit("ElevenLabs: voice.json elevenlabs.voice_id is empty (see HUONG-DAN.md)")
    body = {"text": text, "model_id": e.get("model", "eleven_v4"), "language_code": lang, "seed": seed,
            "previous_text": prev, "next_text": nxt,
            "voice_settings": {"stability": e.get("stability", 0.5), "similarity_boost": e.get("similarity", 0.8), "speed": speed}}
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{e['voice_id']}?output_format=mp3_44100_128"
    for attempt in range(4):
        req = urllib.request.Request(url, json.dumps(body).encode(), {"xi-api-key": key, "Content-Type": "application/json"})
        try:
            mp3 = urllib.request.urlopen(req, timeout=120).read()
            break
        except urllib.error.HTTPError as err:
            msg = err.read().decode("utf-8", "ignore")[:300]
            if err.code == 400 and ("previous_text" in msg or "next_text" in msg) and "previous_text" in body:
                body.pop("previous_text"); body.pop("next_text")  # model without context support
                continue
            if err.code == 429 and attempt < 3:
                time.sleep(5 * (attempt + 1))
                continue
            sys.exit(f"ElevenLabs HTTP {err.code}: {msg}")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "mp3", "-i", "-", "-ac", "1", "-ar", "24000", out], input=mp3, check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", required=True)
    ap.add_argument("--only", help="comma list of line indexes to (re)render")
    ap.add_argument("--seed", type=int, default=0, help="change to get a different take of the same line")
    ap.add_argument("--speed", type=float, help="override voice.json speed (slightly slower reads tones more clearly)")
    ap.add_argument("--steps", type=int, default=16, help="OmniVoice diffusion steps")
    a = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    d = os.path.abspath(a.dir)
    cfg = json.load(open(os.path.join(d, "voice.json"), encoding="utf-8"))
    lang = cfg["language"]
    lexp = os.path.join(d, "lexicon.json")
    lex = json.load(open(lexp, encoding="utf-8")) if os.path.exists(lexp) else {}
    lines = spoken_lines(d)
    only = {int(i) for i in a.only.split(",")} if a.only else None
    todo = [i for i in range(len(lines)) if (i in only if only is not None else not os.path.exists(os.path.join(d, f"l{i:03d}.wav")))]
    if not todo:
        print("nothing to render")
        return
    speed = a.speed or cfg.get("speed", 1.0)
    say = [apply_lexicon(t, lex).replace("...", "…") for t in lines]

    if cfg["engine"] == "elevenlabs":
        key = api_key(os.path.dirname(os.path.dirname(d)))
        for i in todo:
            t = time.time()
            eleven(say[i], say[i - 1] if i else "", say[i + 1] if i + 1 < len(say) else "", cfg, lang, speed,
                   a.seed * 1000 + i, key, os.path.join(d, f"l{i:03d}.wav"))
            print(i, "ok in", round(time.time() - t, 1), "s", flush=True)
        return

    os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")
    import torch, soundfile as sf
    from omnivoice import OmniVoice
    o = cfg["omnivoice"]
    torch.set_num_threads(os.cpu_count())
    model = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map="cpu", dtype=torch.float32)
    ref = o.get("ref") and os.path.join(d, o["ref"])
    if not ref or not os.path.exists(ref):
        torch.manual_seed(o.get("design_seed", 1))
        audio = model.generate(text=REF_TEXT[lang], num_step=a.steps, instruct=o["instruct"], language=LANG[lang], speed=1.0)
        sf.write(os.path.join(d, "ref.wav"), audio[0], 24000)
        o["ref"], o["ref_text"] = "ref.wav", REF_TEXT[lang]
        json.dump(cfg, open(os.path.join(d, "voice.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        ref = os.path.join(d, "ref.wav")
        print("designed reference voice -> ref.wav (listen to it; delete it and change design_seed for another voice)")
    prompt = model.create_voice_clone_prompt(ref_audio=ref, ref_text=o["ref_text"])
    for i in todo:
        torch.manual_seed(a.seed * 1000 + i)
        t = time.time()
        # language is mandatory: without it OmniVoice runs language-agnostic and the accent drifts
        audio = model.generate(text=say[i], num_step=a.steps, voice_clone_prompt=prompt, language=LANG[lang], speed=speed)
        sf.write(os.path.join(d, f"l{i:03d}.wav"), audio[0], 24000)
        print(i, round(len(audio[0]) / 24000, 2), "s in", round(time.time() - t), "s", flush=True)


if __name__ == "__main__":
    main()
