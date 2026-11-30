"""Background music from the Kevin MacLeod archive on archive.org (CC BY 4.0, credit required).

python fetch_music.py --out <project>/public/music act1="Inspired" sports="Heroic Age" final="Impact Prelude"
Prints the credit line to paste into the video description.
Mood picks that fit the What-If arc: curious "Inspired" / "Investigations"; science "Carefree";
sports "Heroic Age" / "Chase Pulse"; tension "Impact Prelude" / "Ossuary 1 - A Beginning";
emotional "Past Sadness" / "Sadness on White Keys"; mystery "Sneaky Adventure" / "Hitman".
"""
import argparse, os, re, sys, urllib.parse, urllib.request

ZIP = "https://archive.org/download/kevin-macleod-all-music/Kevin%20Macleod%20ALL%20MUSIC.zip/"

ap = argparse.ArgumentParser()
ap.add_argument("--out", required=True)
ap.add_argument("pairs", nargs="+")
a = ap.parse_args()
sys.stdout.reconfigure(encoding="utf-8")
os.makedirs(a.out, exist_ok=True)

listing = urllib.request.urlopen(urllib.request.Request(ZIP, headers={"User-Agent": "Mozilla/5.0"}), timeout=60).read().decode("utf-8", "ignore")
files = re.findall(r'href="(//archive\.org/download/[^"]+\.mp3)"', listing)
names = [(f, urllib.parse.unquote(f.rsplit("%2F", 1)[-1])) for f in files]

for pair in a.pairs:
    key, q = pair.split("=", 1)
    hit = next(((f, n) for f, n in names if f"~ {q.lower()} [" in n.lower()), None) or next(((f, n) for f, n in names if q.lower() in n.lower()), None)
    if not hit:
        print(f"{key}: no track matching {q!r}")
        continue
    dest = os.path.join(a.out, f"{key}.mp3")
    if not os.path.exists(dest):
        urllib.request.urlretrieve("https:" + hit[0], dest)
    title = re.sub(r"\s*\[[^\]]+\]\.mp3$", "", hit[1]).split("~", 1)[-1].strip()
    print(f'{key}: "{title}" Kevin MacLeod (incompetech.com), Licensed under Creative Commons: By Attribution 4.0')
