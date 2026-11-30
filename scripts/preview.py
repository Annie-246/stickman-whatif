"""Render one still per shot (or chosen shots) and tile them into out/preview*.jpg (12 per sheet) for visual QC.

python preview.py --project <project> [--shots s003,s007] [--at 0.5]
--at: position inside each shot (0 = first frame, 0.5 = middle, 0.9 = near the end).
"""
import argparse, json, os, shutil, subprocess, sys

ap = argparse.ArgumentParser()
ap.add_argument("--project", required=True)
ap.add_argument("--shots")
ap.add_argument("--at", type=float, default=0.5)
ap.add_argument("--cols", type=int, default=3)
a = ap.parse_args()
sys.stdout.reconfigure(encoding="utf-8")

os.chdir(a.project)
plan = json.load(open("public/plan.json", encoding="utf-8"))
want = set(a.shots.split(",")) if a.shots else None
tmp = os.path.join("out", "_preview")
shutil.rmtree(tmp, ignore_errors=True)
os.makedirs(tmp)
n = 0
for s in plan["shots"]:
    if want and s["id"] not in want:
        continue
    fr = s["from"] + min(s["dur"] - 1, int(s["dur"] * a.at))
    out = os.path.join(tmp, f"{n:03d}.png")
    r = subprocess.run(["npx", "remotion", "still", "src/index.ts", "WhatIf", out, f"--frame={fr}", "--log=error"], shell=True, capture_output=True, text=True, encoding="utf-8")
    if r.returncode:
        print(f"{s['id']} FAILED: {r.stderr.strip()[-400:]}")
        continue
    print(f"{n:02d} {s['id']} f{fr} {s.get('line', '')[:70]}")
    n += 1
per = a.cols * 4
for sheet in range((n + per - 1) // per):
    count = min(per, n - sheet * per)
    rows = (count + a.cols - 1) // a.cols
    out = os.path.join("out", f"preview{'' if n <= per else f'_{sheet + 1:02d}'}.jpg")
    part = os.path.join(tmp, f"sheet{sheet}")
    os.makedirs(part)
    for k in range(count):  # each sheet tiles its own 000..N sequence; tiles read left-to-right in the printed order
        shutil.copy(os.path.join(tmp, f"{sheet * per + k:03d}.png"), os.path.join(part, f"{k:03d}.png"))
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", os.path.join(part, "%03d.png"),
                    "-vf", f"scale=640:-1,tile={a.cols}x{rows}:padding=4", "-frames:v", "1", out], check=True)
    print("->", out)
