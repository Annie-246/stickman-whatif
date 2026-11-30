"""Shot-list builder for the stickman What-If template. A project writes shots.py:

    from whatif import *
    V = Voice("public/voice/lines.json")          # per-line timings from build_voice.py
    P = Plan(characters={...})
    P.shot("cafe", 2.2, line=V[0], cam=push(960, 600, 1.0, 1.15), els=[...])
    P.save("public/plan.json")

Times in helpers are seconds unless a name ends in _f (frames). Element keys use shot-relative seconds.
"""
import json, os

FPS = 24


def F(sec):
    return int(round(sec * FPS))


class Voice:
    """lines.json: [{"i":0,"text":"...","start":0.8,"dur":1.9,"src":"voice/l000.wav","who":"narrator"}, ...]"""

    def __init__(self, path):
        self.lines = json.load(open(path, encoding="utf-8"))

    def __getitem__(self, i):
        return self.lines[i]

    def __len__(self):
        return len(self.lines)

    def start(self, i, word=None):
        """Seconds where line i starts, or where `word` (substring) is spoken if word timings exist."""
        ln = self.lines[i]
        if word and ln.get("words"):
            for w in ln["words"]:
                if word.lower() in w["w"].lower():
                    return w["start"]
            raise KeyError(f"word {word!r} not in line {i}: {ln['text']}")
        return ln["start"]

    def end(self, i):
        return self.lines[i]["start"] + self.lines[i]["dur"]


def k(t, **kw):
    """Keyframe at shot-relative second t. kw: pose x y rot scale facing expr ease opacity state."""
    d = {"f": F(t)}
    d.update(kw)
    return d


def actor(char, p=1.0, *keys, ghost=False, trail=0, holding=None, noShadow=False):
    a = {"kind": "actor", "char": char, "p": p, "keys": list(keys)}
    if noShadow:
        a["noShadow"] = True
    if ghost:
        a["ghost"] = True
    if trail:
        a["trail"] = trail
    if holding:
        a["holding"] = holding
    return a


def prop(type_, p=1.0, *keys, trail=0, attach=None, **props):
    """attach=hand(el_index, "F", t_from, t_to=None): prop rides that actor's hand (catches, holding)."""
    d = {"kind": "prop", "type": type_, "p": p, "keys": list(keys), "props": props}
    if trail:
        d["trail"] = trail
    if attach:
        d["attach"] = attach
    return d


def hand(el, which="F", t_from=0.0, t_to=None, blend=0.17, dx=0, dy=0):
    d = {"el": el, "hand": which, "from": F(t_from), "blend": max(1, F(blend)), "dx": dx, "dy": dy}
    if t_to is not None:
        d["to"] = F(t_to)
    return d


def cam(*keys):
    """Raw camera keys: cam((0, 960, 540, 1.0), (2.0, 980, 520, 1.1, {"ease": "out", "focus": 1.2}))."""
    out = []
    for key in keys:
        t, x, y, z = key[:4]
        d = {"f": F(t), "x": x, "y": y, "zoom": z}
        if len(key) > 4:
            d.update(key[4])
        out.append(d)
    return out


def push(x, y, z0, z1, dur=None, x1=None, y1=None, focus=1.0, ease="inOut"):
    """Slow push-in (or pull-out when z1 < z0). Camera always moves; never a locked-off frame."""
    end = F(dur) if dur else 9999
    return [{"f": 0, "x": x, "y": y, "zoom": z0, "focus": focus}, {"f": end, "x": x1 if x1 is not None else x, "y": y1 if y1 is not None else y, "zoom": z1, "focus": focus, "ease": ease}]


def pan(x0, x1, y, z=1.0, dur=None, focus=1.0, y1=None):
    end = F(dur) if dur else 9999
    return [{"f": 0, "x": x0, "y": y, "zoom": z, "focus": focus}, {"f": end, "x": x1, "y": y1 if y1 is not None else y, "zoom": z, "focus": focus, "ease": "inOut"}]


def ov(type_, t0, t1=None, **props):
    d = {"type": type_, "from": F(t0), "props": props}
    if t1 is not None:
        d["to"] = F(t1)
    return d


class Plan:
    def __init__(self, characters, width=1920, height=1080):
        self.d = {"fps": FPS, "width": width, "height": height, "characters": characters, "shots": [], "voiceClips": [], "music": [], "sfx": []}
        self.t = 0.0  # running cursor in seconds

    def shot(self, scene, dur, line=None, cam=None, els=(), ovs=(), grade=None, fx=None, lb=None, tr=None, at=None, sp=None, note=None):
        """Append a shot. `at` (seconds) jumps the cursor; otherwise shots are back to back."""
        if at is not None:
            if at < self.t - 1e-6:
                raise ValueError(f"shot at {at:.2f}s overlaps previous end {self.t:.2f}s")
            if at > self.t + 1e-6 and self.d["shots"]:
                self.d["shots"][-1]["dur"] += F(at) - F(self.t)  # extend previous shot over the gap
            self.t = at
        s = {"id": f"s{len(self.d['shots']):03d}", "from": F(self.t), "dur": F(self.t + dur) - F(self.t), "scene": scene, "camera": cam or push(960, 540, 1.0, 1.06), "elements": list(els), "overlays": list(ovs)}
        if line is not None:
            s["line"] = line["text"] if isinstance(line, dict) else str(line)
        for key, val in (("grade", grade), ("fx", fx), ("letterbox", lb), ("transitionIn", tr), ("sceneProps", sp), ("note", note)):
            if val is not None:
                s[key] = val
        self.d["shots"].append(s)
        self.t += dur
        return s

    def seq(self, t_end, *makers, w=None):
        """Fill the time up to t_end with shots. Each maker is d -> dict of shot() kwargs (without dur).
        w = relative weights (default equal). Returns the list of (start_seconds, dur) per shot."""
        total = t_end - self.t
        if total <= 0.2:
            raise ValueError(f"seq: no time left ({total:.2f}s) at {self.t:.2f}s")
        w = w or [1] * len(makers)
        out = []
        for mk, wt in zip(makers, w):
            d = total * wt / sum(w)
            out.append((self.t, d))
            self.shot(dur=d, **mk(d))
        return out

    def voice(self, V, offset=0.0, vol=1.0):
        for ln in V.lines:
            self.d["voiceClips"].append({"src": ln["src"], "frame": F(ln["start"] - ln.get("clip_offset", 0) + offset), "dur": F(ln["dur"]), "vol": vol, "text": ln["text"]})

    def music(self, src, t0, t1, vol=0.22, offset=0.0, fade_in=1.0, fade_out=1.5):
        self.d["music"].append({"src": src, "from": F(t0), "to": F(t1), "vol": vol, "offset": F(offset), "fadeIn": F(fade_in), "fadeOut": F(fade_out)})

    def sfx(self, rule, src, t, vol=0.5, note="", dur=None):
        """rule = code from sound-effects-guide.md (L1..L22). Every SFX must name its event in note.
        dur (seconds) cuts long files, with a short fade so the cut is not heard."""
        d = {"rule": rule, "src": src, "frame": F(t), "vol": vol, "note": note}
        if dur:
            d["dur"] = F(dur)
        self.d["sfx"].append(d)

    def save(self, path):
        last = self.d["shots"][-1]
        self.d["durationInFrames"] = last["from"] + last["dur"]
        os.makedirs(os.path.dirname(path), exist_ok=True)
        json.dump(self.d, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print(f"plan: {len(self.d['shots'])} shots, {self.d['durationInFrames'] / FPS:.1f}s, {len(self.d['sfx'])} sfx -> {path}")
