"""Render -> listen back -> re-render bad lines with a new take, until every line passes check_voice.py.

  python voice_qc.py --dir <project>/public/voice [--rounds 4] [--only 3,7]

Run after tts.py has produced every lNNN.wav. From round 3 on, re-takes are read 5% slower (clearer tones).
OmniVoice runs under env OMNIVOICE_PY (the venv python); ElevenLabs under this python.
ElevenLabs re-takes cost credits: default rounds drop to 2 for that engine.
Lines still BAD after the last round are printed for the hand-over (and kept in _bad_ids.txt).
"""
import argparse, json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument("--dir", required=True)
ap.add_argument("--rounds", type=int)
ap.add_argument("--only", help="start from these line indexes instead of checking every line")
ap.add_argument("--seed-base", type=int, default=0)
a = ap.parse_args()
sys.stdout.reconfigure(encoding="utf-8")
cfg = json.load(open(os.path.join(a.dir, "voice.json"), encoding="utf-8"))
engine_py = os.environ.get("OMNIVOICE_PY", sys.executable) if cfg["engine"] == "omnivoice" else sys.executable
rounds = a.rounds if a.rounds is not None else (2 if cfg["engine"] == "elevenlabs" else 4)
ids_file = os.path.join(a.dir, "_bad_ids.txt")
base_speed = cfg.get("speed", 1.0)

only = a.only
for r in range(rounds + 1):
    cmd = [sys.executable, os.path.join(HERE, "check_voice.py"), "--dir", a.dir, "--ids-out", ids_file]
    if only:
        cmd += ["--only", only]
    subprocess.run(cmd, check=True)
    only = open(ids_file).read().strip()
    if not only:
        print("voice QC: every line passes")
        break
    if r == rounds:
        print(f"voice QC: still flagged after {rounds} re-takes: {only}  (list them in the hand-over)")
        break
    print(f"round {r + 1}: re-taking {only}", flush=True)
    cmd = [engine_py, os.path.join(HERE, "tts.py"), "--dir", a.dir, "--only", only, "--seed", str(a.seed_base + r + 1)]
    if r >= 2:
        cmd += ["--speed", f"{base_speed * 0.95:.3f}"]
    subprocess.run(cmd, check=True)
