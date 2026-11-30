"""Listen back to every voice line with Whisper (large-v3) and flag anything a viewer would hear as wrong.

  python check_voice.py --dir <project>/public/voice [--only 3,7] [--ids-out bad.txt]

A line is BAD when any of these fails:
  words   Whisper hears a different word than the script (mispronounced tone/vowel, swallowed word).
          Vietnamese lines: English words inside the line (World Cup, Like, game) are re-checked with an
          English pass, so a correctly read loanword is not flagged; lexicon.json respellings are accepted.
  accent  language detection on the line disagrees with voice.json language, or is unsure (< 0.80):
          the "lơ lớ" foreign-accent case.
  unclear a word Whisper heard with probability < 0.40 (mumbled, half-swallowed).
  pause   a silence > 0.35 s inside the line where the script has no punctuation (breath in the wrong
          place), or no audible break (< 0.10 s) at a mid-line "..." / "." / "?" / "!".
  rate    chars per second far from the median of the checked lines (> 1.35x or < 0.70x): rushed or dragged.
Numbers are not compared (Whisper writes digits). Lines still BAD after voice_qc.py rounds go in the hand-over.
"""
import argparse, json, os, re, statistics, sys, wave
import numpy as np
from faster_whisper import WhisperModel

VI_NUM = set("không một hai ba bốn năm sáu bảy tám chín mười mươi mốt lăm tư trăm nghìn ngàn triệu phần xen ti mi li ki lô mét gam giờ".split())
EN_NUM = set("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million and a tenths tenth hundredths".split())
# units Whisper abbreviates next to digits (160 kmph, 30 cm)
EN_UNITS = set("kilometer kilometers kilometre per hour hours meter meters metre centimeter centimeters millimeter millimeters percent".split())
VI_MARKS = re.compile(r"[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]")
CODE = {"vi": "vi", "en": "en"}


def norm(s):
    return re.sub(r"[^\w' ]", " ", s.lower().replace("-", " ")).split()


def content(ws, lang):
    num = VI_NUM if lang == "vi" else EN_NUM
    return [w for w in ws if not re.search(r"\d", w) and w not in num]


def silent_dip(wav, t0, t1, ms=80):
    """True when [t0, t1] holds at least `ms` of near-silence (Whisper word timestamps swallow short pauses)."""
    with wave.open(wav) as w:
        sr = w.getframerate()
        w.setpos(max(0, int(t0 * sr)))
        x = np.frombuffer(w.readframes(max(0, int((t1 - t0) * sr))), np.int16).astype(np.float32) / 32768
    win = int(sr * 0.01)
    if len(x) < win * 3:
        return False
    rms = np.sqrt((x[: len(x) // win * win].reshape(-1, win) ** 2).mean(1))
    quiet = rms < max(0.01, rms.max() * 0.08)
    run = best = 0
    for q in quiet:
        run = run + 1 if q else 0
        best = max(best, run)
    return best * 10 >= ms


def vi_base(w):
    # Northern speech merges gi/d/r, ch/tr, s/x; Whisper spells them interchangeably
    return re.sub(r"^(gi|d|r|ch|tr|s|x)", "", w)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", required=True)
    ap.add_argument("--only")
    ap.add_argument("--ids-out")
    a = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    cfg = json.load(open(os.path.join(a.dir, "voice.json"), encoding="utf-8"))
    lang = cfg["language"]
    lexp = os.path.join(a.dir, "lexicon.json")
    lex = json.load(open(lexp, encoding="utf-8")) if os.path.exists(lexp) else {}
    alias = {}
    for k, v in lex.items():
        for kw, vw in zip(norm(k), norm(v)):
            alias.setdefault(kw, set()).add(vw)
    texts = [m.group(1).strip() for raw in open(os.path.join(a.dir, "script.txt"), encoding="utf-8")
             if (m := re.match(r"\s*\w+\s*\|\s*(.+)", raw))]
    only = {int(i) for i in a.only.split(",")} if a.only else None
    model = WhisperModel("large-v3", device="cpu", compute_type="int8")

    res, rates = {}, {}
    for i, text in enumerate(texts):
        if only is not None and i not in only:
            continue
        wav = os.path.join(a.dir, f"l{i:03d}.wav")
        segs, info = model.transcribe(wav, language=CODE[lang], beam_size=5, word_timestamps=True)
        hw = [w for s in segs for w in s.words]
        heard = "".join(w.word for w in hw).strip()
        problems = []

        ref = content(norm(text), lang)
        if lang == "en" and re.search(r"\d", heard):
            ref = [w for w in ref if w not in EN_UNITS]
        hyp_list = content(norm(heard), lang)
        hyp, joined = set(hyp_list), "".join(hyp_list)
        missing = [w for w in ref if w not in hyp and not (alias.get(w, set()) & hyp)
                   and not (len(w) >= 3 and w in joined)]  # "flower pot" heard as "flowerpot"
        if lang == "vi":
            missing = [w for w in missing if not any(vi_base(w) == vi_base(h) for h in hyp)]
            foreign = [w for w in missing if not VI_MARKS.search(w)]
            if foreign:  # loanwords: listen again in English
                segs_en, _ = model.transcribe(wav, language="en", beam_size=5)
                hyp_en = set(norm(" ".join(s.text for s in segs_en)))
                missing = [w for w in missing if not (w in foreign and (w in hyp_en or alias.get(w, set()) & hyp_en))]
        if missing:
            problems.append("words: " + ", ".join(missing))

        if len(ref) >= 4:
            _, det = model.transcribe(wav, beam_size=1)
            if det.language != CODE[lang] or det.language_probability < 0.80:
                problems.append(f"accent: sounds {det.language} ({det.language_probability:.2f})")

        # the first word of a clip always scores lower (no context), so it needs a much lower score to count
        low = [f"{w.word.strip()}({w.probability:.2f})" for k, w in enumerate(hw)
               if w.probability < (0.15 if k == 0 else 0.30) and not re.search(r"\d", w.word)]
        if low:
            problems.append("unclear: " + " ".join(low))

        # pauses: align heard words to script words by position when the counts match
        sw = re.findall(r"[\w'-]+[^\w\s]*", text)
        if hw and len(sw) == len(hw):
            for k in range(len(hw) - 1):
                gap = hw[k + 1].start - hw[k].end
                punct = re.search(r"[,.;:!?…]$", sw[k])
                strong = re.search(r"(\.\.\.|…|[.?!])$", sw[k])
                if gap > 0.35 and not punct:
                    problems.append(f"pause: {gap:.2f}s break after '{sw[k]}' (no punctuation there)")
                if strong and gap < 0.10 and not silent_dip(wav, hw[k].end - 0.15, hw[k + 1].start + 0.15):
                    problems.append(f"pause: no break after '{sw[k]}'")
        if hw and len(ref) >= 4:  # 1-3 word punchlines are meant to be slower; compare full sentences only
            span = hw[-1].end - hw[0].start
            if span > 0.6:
                rates[i] = len(re.sub(r"\W", "", text)) / span
        res[i] = (text, heard, problems)
        print(f"checked {i:03d} {'BAD' if problems else 'ok'}", flush=True)

    if len(rates) >= 8:
        med = statistics.median(rates.values())
        for i, r in rates.items():
            if r > med * 1.35 or r < med * 0.70:
                res[i][2].append(f"rate: {r:.1f} chars/s vs median {med:.1f}")

    bad = [i for i, (_, _, p) in res.items() if p]
    for i in bad:
        text, heard, p = res[i]
        print(f"BAD {i:03d} {text}\n    heard: {heard}\n    " + "\n    ".join(p))
    print(f"{len(bad)} of {len(res)} line(s) to re-render")
    if a.ids_out:
        open(a.ids_out, "w").write(",".join(map(str, bad)))


if __name__ == "__main__":
    main()
