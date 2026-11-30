"""Create a What-If video project from the template and install Remotion.

python new_project.py "<parent folder>/<project-name>" [--lang vi|en] [--engine elevenlabs|omnivoice]
Refuses to run on a folder that already has src/: a project's src/ holds per-video additions
(new scenes, props, poses) that must not be overwritten.
"""
import argparse, json, os, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
TPL = os.path.join(HERE, "..", "template")
ap = argparse.ArgumentParser()
ap.add_argument("dst")
ap.add_argument("--lang", choices=["vi", "en"], default="vi")
ap.add_argument("--engine", choices=["elevenlabs", "omnivoice"], default="elevenlabs")
a = ap.parse_args()
if os.path.exists(os.path.join(a.dst, "src")):
    sys.exit(f"{a.dst} already has src/; not overwriting")
shutil.copytree(TPL, a.dst, dirs_exist_ok=True)
voice = os.path.join(a.dst, "public", "voice")
os.makedirs(voice, exist_ok=True)
cfg = json.load(open(os.path.join(a.dst, "voice.json"), encoding="utf-8"))
cfg["language"], cfg["engine"] = a.lang, a.engine
json.dump(cfg, open(os.path.join(voice, "voice.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
os.remove(os.path.join(a.dst, "voice.json"))
for d in ("sfx", "music"):
    os.makedirs(os.path.join(a.dst, "public", d), exist_ok=True)
os.makedirs(os.path.join(a.dst, "out"), exist_ok=True)
subprocess.run("npm install --no-audit --no-fund", cwd=a.dst, shell=True, check=True)
print("project ready:", a.dst)
