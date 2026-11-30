"""Check public/plan.json against the What-If style rules before rendering.

python lint_plan.py --project <project>
ERROR = must fix before render. WARN = fix or justify in the hand-over.
"""
import argparse, json, os, re, sys

ap = argparse.ArgumentParser()
ap.add_argument("--project", required=True)
a = ap.parse_args()
sys.stdout.reconfigure(encoding="utf-8")
os.chdir(a.project)
plan = json.load(open("public/plan.json", encoding="utf-8"))
fps = plan["fps"]
errs, warns = [], []


def keys_of(path, pattern):
    return set(re.findall(pattern, open(path, encoding="utf-8").read(), re.M))


scenes = keys_of("src/scenes.tsx", r"^  (\w+): \(")
props = keys_of("src/props.tsx", r"^  (\w+): \(")
poses = keys_of("src/poses.ts", r"^  (\w+): P\(") | {"walk", "run"}
ovs = set(re.search(r"REGISTRY[^{]*\{([^}]*)\}", open("src/overlays.tsx", encoding="utf-8").read()).group(1).replace(" ", "").split(",")) - {""}
ovs = {o.split(":")[0] for o in ovs}

shots = plan["shots"]
cursor = 0
for s in shots:
    sid = s["id"]
    if s["from"] != cursor:
        errs.append(f"{sid}: starts at f{s['from']}, expected f{cursor} (gap/overlap)")
    cursor = s["from"] + s["dur"]
    if s["scene"] not in scenes:
        errs.append(f"{sid}: unknown scene {s['scene']!r}")
    sec = s["dur"] / fps
    if sec > 5.0 and not s.get("note"):
        warns.append(f"{sid}: {sec:.1f}s long (reference: 90% of shots < 3.8s); split it or add note=")
    cam = s["camera"]
    moved = len(cam) > 1 and any(abs(cam[0][k] - c[k]) > (0.015 if k == "zoom" else 4) for c in cam[1:] for k in ("x", "y", "zoom"))
    if not moved:
        errs.append(f"{sid}: locked-off camera; every shot needs a push, pull or pan")
    for e in s["elements"]:
        if e["kind"] == "actor":
            if e["char"] not in plan["characters"]:
                errs.append(f"{sid}: unknown character {e['char']!r}")
            for k in e["keys"]:
                for part in (k.get("pose") or "").split("+"):
                    if part and part not in poses:
                        errs.append(f"{sid}: unknown pose {part!r}")
        else:
            if e["type"] not in props:
                errs.append(f"{sid}: unknown prop {e['type']!r}")
            if e.get("attach") and not (0 <= e["attach"]["el"] < len(s["elements"]) and s["elements"][e["attach"]["el"]]["kind"] == "actor"):
                errs.append(f"{sid}: attach.el {e['attach']['el']} is not an actor")
    for o in s.get("overlays", []):
        if o["type"] not in ovs:
            errs.append(f"{sid}: unknown overlay {o['type']!r}")
if cursor != plan["durationInFrames"]:
    errs.append(f"durationInFrames {plan['durationInFrames']} != end of last shot {cursor}")

NUM = re.compile(r"\d|phần (tư|ba|năm|mười|trăm)|mươi|trăm|nghìn|mi li|xen ti|ki lô|mốt|gấp mười|không đều", re.I)
for c in plan.get("voiceClips", []):
    if not os.path.exists(os.path.join("public", c["src"])):
        errs.append(f"voice file missing: {c['src']}")
    if NUM.search(c.get("text", "")):
        a0, a1 = c["frame"], c["frame"] + c["dur"] + fps
        hit = any(s["from"] + o["from"] < a1 and s["from"] + o.get("to", s["dur"]) > a0 for s in shots for o in s.get("overlays", []))
        if not hit:
            warns.append(f"number spoken without on-screen label @{c['frame'] / fps:.1f}s: {c['text']}")
    covered = any(s["from"] < c["frame"] + c["dur"] and s["from"] + s["dur"] > c["frame"] for s in shots)
    if not covered:
        errs.append(f"voice line outside every shot @{c['frame'] / fps:.1f}s: {c['text']}")

RULES = {f"L{i}" for i in range(1, 23)}
for x in plan.get("sfx", []):
    if x["rule"] not in RULES:
        errs.append(f"sfx @{x['frame'] / fps:.1f}s: rule {x['rule']!r} is not L1..L22 (L23 = no sound on a plain cut)")
    if not x.get("note"):
        errs.append(f"sfx @{x['frame'] / fps:.1f}s: note must name the on-screen event")
    if not os.path.exists(os.path.join("public", x["src"])):
        errs.append(f"sfx file missing: {x['src']}")
for m in plan.get("music", []):
    if not os.path.exists(os.path.join("public", m["src"])):
        errs.append(f"music file missing: {m['src']}")

dur = plan["durationInFrames"] / fps
asl = dur / max(1, len(shots))
print(f"{len(shots)} shots · {dur:.1f}s · ASL {asl:.2f}s (reference 2.3s) · SFX {len(plan.get('sfx', [])) / dur * 60:.1f}/min (reference ~11)")
for e in errs:
    print("ERROR", e)
for w in warns:
    print("WARN ", w)
sys.exit(1 if errs else 0)
