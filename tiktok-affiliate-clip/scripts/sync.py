"""Caption ↔ voice sync.

1) word_times(say, caption, wav, t_offset): time every caption word from the REAL voice file —
   spoken characters of `say` are spread over the *voiced* frames only (pauses are skipped), then each
   caption word is located inside `say` and gets the time its characters are spoken.
   Caption words not found in `say` are reported (captions must reuse the spoken words).
2) qa(mp4, timeline_json): independent check with whisper (medium, word timestamps): for every caption
   word that whisper also heard, drift = caption time - heard time. Prints median/max; exit 1 if bad.
"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np

KEEP = re.compile(r"[฀-๿a-zA-Z0-9]")


def norm(s):
    return "".join(ch for ch in s if KEEP.match(ch)).lower()


def _pcm(path, sr=16000):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(sr), "-f", "s16le", "-"],
                       capture_output=True)
    return np.frombuffer(r.stdout, np.int16).astype(np.float32) / 32768, sr


def voiced_map(wav, hop=0.01):
    """returns (times[], cum_voiced[]) — cumulative voiced seconds at each frame start"""
    x, sr = _pcm(wav)
    n = int(sr * hop)
    if len(x) < n:
        return np.array([0.0]), np.array([0.0])
    fr = x[: len(x) // n * n].reshape(-1, n)
    db = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9)
    voiced = db > max(db.max() - 32, -50)
    # bridge tiny gaps (<60 ms) inside syllables
    v = voiced.copy()
    for i in range(1, len(v) - 6):
        if not v[i] and v[i - 1] and v[i + 1:i + 7].any():
            v[i] = True
    cum = np.concatenate([[0], np.cumsum(v) * hop])
    times = np.arange(len(cum)) * hop
    return times, cum


def char_time_fn(say, wav):
    s = norm(say)
    times, cum = voiced_map(wav)
    total = cum[-1] if cum[-1] > 0 else times[-1]
    def at(i):  # time when spoken char i (0..len) is reached
        target = total * i / max(1, len(s))
        j = int(np.searchsorted(cum, target))
        return float(times[min(j, len(times) - 1)])
    return s, at


def tokenize(caption):
    from pythainlp.tokenize import word_tokenize
    out, hl = [], False
    for part in re.split(r"(\*|\|)", caption):
        if part == "*":
            hl = not hl; continue
        if part == "|":
            out.append({"w": "|", "hl": False}); continue
        for w in word_tokenize(part, engine="newmm", keep_whitespace=True):
            out.append({"w": w, "hl": hl})
    return out


def word_times(say, caption, wav, t0):
    """caption words with absolute times; also returns list of words missing from say"""
    s, at = char_time_fn(say, wav)
    words = tokenize(caption)
    pos, missing = 0, []
    for w in words:
        k = norm(w["w"])
        if not k:
            w["i"] = None; continue
        j = s.find(k, pos)
        if j < 0:
            j = s.find(k)
        if j < 0:
            w["i"] = None; missing.append(w["w"]); continue
        w["i"] = j; pos = j + len(k)
    # interpolate words not found (numbers written differently, etc.)
    idx = [w["i"] for w in words]
    known = [(n, i) for n, i in enumerate(idx) if i is not None]
    for n, w in enumerate(words):
        if w["i"] is None:
            prev = next((i for m, i in reversed(known) if m < n), 0)
            nxt = next((i for m, i in known if m > n), len(s))
            w["i"] = (prev + nxt) / 2
        w["t"] = round(t0 + at(w["i"]), 3)
    return words, missing


def chunks(words, max_chars, t_end):
    """split into screen chunks at '|' or by length; chunk spans first word time -> next chunk start"""
    out, cur = [], []
    def flush():
        if any(norm(x["w"]) for x in cur):
            out.append(cur[:])
        cur.clear()
    for w in words:
        if w["w"] == "|":
            flush(); continue
        if cur and len(norm("".join(x["w"] for x in cur + [w]))) > max_chars and w["w"].strip():
            flush()
        cur.append(w)
    flush()
    # no orphan chunks: a short leftover (≤4 spoken chars, e.g. "ซอย", "แล้ว") joins the chunk before it
    merged = []
    for c in out:
        n_c = len(norm("".join(x["w"] for x in c)))
        if merged and n_c <= 4 and not any(x["w"] == "|" for x in c):
            merged[-1].extend(c)
        else:
            merged.append(c)
    out = merged
    caps = []
    for n, c in enumerate(out):
        t0 = min(x["t"] for x in c if norm(x["w"])) - 0.04
        t1 = (min(x["t"] for x in out[n + 1] if norm(x["w"])) - 0.04) if n + 1 < len(out) else t_end
        text = ""
        for x in c:
            text += f"*{x['w']}*" if x["hl"] and x["w"].strip() else x["w"]
        caps.append({"t0": round(t0, 3), "t1": round(t1, 3), "text": text.strip().replace("**", ""),
                     "words": [{"w": x["w"], "hl": x["hl"], "t": x["t"]} for x in c]})
    return caps


def qa(mp4, timeline, limit_median=0.25, limit_max=0.6):
    import whisper
    caps = json.loads(Path(timeline).read_text(encoding="utf-8"))
    m = whisper.load_model("medium")
    r = m.transcribe(str(mp4), language="th", word_timestamps=True, fp16=False)
    # heard char stream with times
    hs, ht = [], []
    for seg in r["segments"]:
        for w in seg.get("words", []):
            k = norm(w["word"])
            for c_i, ch in enumerate(k):
                hs.append(ch); ht.append(w["start"] + (w["end"] - w["start"]) * c_i / max(1, len(k)))
    heard = "".join(hs)
    drifts, unmatched = [], 0
    for c in caps:
        for w in c["words"]:
            k = norm(w["w"])
            if len(k) < 3:
                continue
            best = None
            for mt in re.finditer(re.escape(k), heard):
                d = w["t"] - ht[mt.start()]
                if abs(d) < 2.5 and (best is None or abs(d) < abs(best)):
                    best = d
            if best is None:
                unmatched += 1
            else:
                drifts.append(best)
    if not drifts:
        print("SYNC QA: whisper matched no caption words — check by ear"); return 2
    a = np.abs(np.array(drifts))
    med, mx = float(np.median(a)), float(a.max())
    ok = med <= limit_median and mx <= limit_max
    print(f"SYNC QA: {len(drifts)} words matched, {unmatched} unmatched | median drift {med:.2f}s, max {mx:.2f}s "
          f"| caption early(-)/late(+) mean {np.mean(drifts):+.2f}s -> {'PASS' if ok else 'FAIL'}")
    return 0 if ok else 1


if __name__ == "__main__":
    if sys.argv[1] == "qa":
        sys.exit(qa(sys.argv[2], sys.argv[3]))
