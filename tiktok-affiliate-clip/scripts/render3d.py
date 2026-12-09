"""Render an animated 3D affiliate clip (blocky character + 3D product + sticker overlays).

Usage:
  python render3d.py spec3d.json              full MP4
  python render3d.py spec3d.json --preview    one PNG per beat (fast look before a full render)

Engine: ../stage3d/stage.html (three.js) driven frame-by-frame in headless Chromium on the GPU,
frames piped to ffmpeg; voice = edge-tts per beat (make_clip.tts), SFX per beat, ducked music,
loudnorm -14 LUFS. Spec format: see ../SKILL.md ("3D mode").
"""
import base64, functools, http.server, json, mimetypes, shutil, subprocess, sys, threading
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from make_clip import tts, dur, run, clean_speech, chunk_caption  # noqa: E402

STAGE_DIR = Path(__file__).resolve().parent.parent / "stage3d"
W, H, FPS = 1080, 1920, 30
SND = Path(r"D:\Tools\sound")
SFX_FILES = {
    "swoosh": SND / "effect/transition/Swoosh SFX 5.mp3",
    "pop": SND / "effect/button/pop 2.mp3",
    "popup": SND / "effect/button/Pop up 1.mp3",
    "cart": SND / "effect/button/CARTPOP.WAV",
    "ding": SND / "effect/button/HIGHPOP.WAV",
}
# synthesized cartoon sounds (no file needed)
SYNTH = {
    "squish": "aevalsrc='0.7*sin(2*PI*t*(520-700*t))*exp(-5*t)':d=0.45",
    "boing": "aevalsrc='0.6*sin(2*PI*t*(180+60*sin(2*PI*14*t)))*exp(-3.5*t)':d=0.7",
    "drop": "aevalsrc='0.8*sin(2*PI*t*(160-120*t))*exp(-9*t)':d=0.3",
}
ACTION_SFX = {"squeeze": "squish", "drop": "drop", "pop": "pop", "gift": "popup", "bag": "drop",
              "measure": "swoosh", "sizes": "pop", "pile": "popup", "spin": "swoosh", "knife": "ding"}


class _Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve(root):
    h = functools.partial(_Quiet, directory=str(root))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def data_url(p):
    mt = mimetypes.guess_type(str(p))[0] or "image/png"
    return f"data:{mt};base64," + base64.b64encode(Path(p).read_bytes()).decode()


def main(spec_path, preview=False):
    spec_path = Path(spec_path).resolve()
    spec = json.loads(spec_path.read_text(encoding="utf-8"))
    base = spec_path.parent
    rel = lambda p: str((base / p).resolve()) if p and not Path(p).is_absolute() else p
    out = Path(rel(spec.get("out", "clip3d.mp4")))
    work = out.parent / (out.stem + "_work")
    shutil.rmtree(work, ignore_errors=True)
    work.mkdir(parents=True)

    # Niwat by default: edge-tts Premwadee refused every Thai line in 11-2026 tests
    voice, rate, pitch = spec.get("voice", "th-TH-NiwatNeural"), spec.get("rate", "+15%"), spec.get("pitch", "+0Hz")
    # 2D mode: spec has "scenes" (each with items + lines); flatten lines into beats, remember the scene
    is2d = "scenes" in spec
    if is2d:
        spec["beats"] = []
        for si, sc in enumerate(spec["scenes"]):
            for ln in sc.get("lines", []):
                spec["beats"].append({**ln, "_scene": si})
    beats = spec["beats"]
    gap = float(spec.get("gap", 0.08))
    # --- voice ---
    # Gemini 3.8 Flash TTS (expressive, per-line "style") when a key exists; else edge-tts (flat).
    import gemini_tts
    engine = spec.get("tts", "gemini" if gemini_tts.available() else "edge")
    if engine == "gemini":
        gv = spec.get("gemini_voice", "Puck")
        base_style = spec.get("voice_style", "Thai TikTok product storyteller, casual friend-to-friend, lively, fast pace")
        for i, b in enumerate(beats):
            if b.get("say", "").strip() and not b.get("audio"):
                st = f"{base_style}; {b['style']}" if b.get("style") else base_style
                # say_tts = optional phonetic version for the voice (numbers/English); caption keeps `say`
                gemini_tts.gemini_say(clean_speech(b.get("say_tts", b["say"])), work / f"v{i:02d}.wav", st, gv)
        voice = f"gemini:{gv}"
    for attempt in range(2 if engine == "edge" else 0):
        used = set()
        for i, b in enumerate(beats):
            if b.get("say", "").strip() and not b.get("audio"):
                used.add(tts(clean_speech(b["say"]), voice, rate, pitch, work / f"v{i:02d}.mp3"))
        if used <= {voice}:
            break
        voice = (used - {voice}).pop()
        print(f"  tts: whole clip -> {voice}")
    t = float(spec.get("lead_in", 0.25))
    timeline = []
    for i, b in enumerate(beats):
        a = work / f"v{i:02d}.wav" if engine == "gemini" else work / f"v{i:02d}.mp3"
        if b.get("audio"):
            run(["ffmpeg", "-y", "-v", "error", "-i", rel(b["audio"]), str(a)])
        if not a.exists():
            a = None
        d = (dur(a) if a else float(b.get("duration", 1.2))) + gap
        d = max(d, float(b.get("min", 0.9)))
        b["t0"], b["t1"] = round(t, 3), round(t + d, 3)
        cap = b.get("caption", b.get("say", ""))
        caps = []
        if cap.strip() and a and b.get("say", "").strip():
            # words timed from the real voice (voiced frames), caption words located inside the spoken text
            import sync
            words, missing = sync.word_times(b["say"], cap, a, t)
            if missing:
                print(f"  WARNING caption words not spoken in line {i}: {missing} -> caption should reuse the spoken words")
            caps = sync.chunks(words, int(spec.get("max_chars", 20)), round(t + d, 3))
        elif cap.strip():
            chunks = chunk_caption(cap, int(spec.get("max_chars", 18)))
            wts = [max(1, len(clean_speech(c))) for c in chunks]
            ct = t
            for c, w in zip(chunks, wts):
                cd = (d - gap) * w / sum(wts)
                caps.append({"t0": round(ct, 3), "t1": round(ct + cd + (gap if c is chunks[-1] else 0), 3), "text": c})
                ct += cd
        b["caps"] = caps
        timeline.append((t, d, a))
        t += d
    total = t + float(spec.get("tail", 0.4))
    beats[-1]["t1"] = total
    print(f"beats={len(beats)} total={total:.1f}s voice={voice}")

    product = dict(spec.get("product", {}))
    if product.get("image"):
        product["image"] = data_url(rel(product["image"]))
    stage = {"beats": beats, "product": product, "shirt": spec.get("shirt")}
    page = "stage.html"
    if is2d:
        import fluent
        scenes = []
        for si, sc in enumerate(spec["scenes"]):
            bs = [b for b in beats if b["_scene"] == si]
            t0 = bs[0]["t0"] if bs else (scenes[-1]["t1"] if scenes else 0)
            t1 = bs[-1]["t1"] if bs else t0 + float(sc.get("duration", 1.5))
            items = []
            for it in sc.get("items", []):
                it = dict(it)
                src = it.get("src")
                if src and src.startswith("fluent:"):
                    it["src"] = data_url(fluent.get(src[7:]))
                elif src and not src.startswith("data:"):
                    it["src"] = data_url(rel(src))
                items.append(it)
            scenes.append({**{k: v for k, v in sc.items() if k not in ("items", "lines")}, "items": items, "t0": 0 if si == 0 else t0, "t1": t1})
        scenes[-1]["t1"] = total
        stage = {"scenes": scenes, "lines": [{"t0": b["t0"], "t1": b["t1"]} for b in beats],
                 "caps": [c for b in beats for c in b["caps"]], "shirt": spec.get("shirt"), "scale": spec.get("scale", 1.35)}
        page = "stage2d.html"

    # --- frames ---
    from playwright.sync_api import sync_playwright
    srv = serve(STAGE_DIR)
    url = f"http://127.0.0.1:{srv.server_address[1]}/{page}"
    with sync_playwright() as p:
        br = p.chromium.launch(args=["--use-gl=angle", "--use-angle=d3d11", "--ignore-gpu-blocklist"])
        pg = br.new_page(viewport={"width": W, "height": H})
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.add_init_script(f"window.STAGE = {json.dumps(stage, ensure_ascii=False)};")
        pg.goto(url)
        try:
            pg.wait_for_function("window.READY === true", timeout=30000)
        except Exception:
            sys.exit(f"stage failed to load: {errs}")
        if preview:
            prev = out.parent / (out.stem + "_preview")
            prev.mkdir(exist_ok=True)
            for i, b in enumerate(beats):
                tm = b["t0"] + min(0.9, (b["t1"] - b["t0"]) * 0.7)
                pg.evaluate(f"renderAt({tm})")
                pg.screenshot(path=str(prev / f"beat{i:02d}.jpg"), type="jpeg", quality=85)
            br.close()
            srv.shutdown()
            print(f"OK preview -> {prev}")
            return
        n = int(round(total * FPS))
        ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg",
                               # jpeg frames are full-range BT.601 -> convert to TV-range BT.709 yuv420p (TikTok/iOS safe)
                               "-i", "-", "-vf", "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p",
                               "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p",
                               "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
                               str(work / "video.mp4")], stdin=subprocess.PIPE)
        for f in range(n):
            pg.evaluate(f"renderAt({f / FPS})")
            ff.stdin.write(pg.screenshot(type="jpeg", quality=93))
            if f % 150 == 0:
                print(f"  frame {f}/{n}", flush=True)
        ff.stdin.close()
        ff.wait()
        br.close()
    srv.shutdown()
    if errs:
        print("page errors:", errs[:3])

    # --- audio ---
    ins, parts, k = [], [], 1
    def add(src_args, start, vol, trim=None):
        nonlocal k
        ins.extend(src_args)
        ms = int(max(0, start) * 1000)
        parts.append(f"[{k}:a]{f'atrim=0:{trim},' if trim else ''}aresample=48000,adelay={ms}|{ms},volume={vol}[a{k}]")
        k += 1
    sv = float(spec.get("sfx_vol", 0.32))
    prev_shot = None
    for i, (b, (st, d, a)) in enumerate(zip(beats, timeline)):
        if a:
            add(["-i", str(a)], st, 1.0)
        names = [b["sfx"]] if isinstance(b.get("sfx"), str) else list(b.get("sfx", []))
        shot_key = b.get("_scene") if is2d else b.get("shot", "studio")
        if "sfx" not in b:
            if shot_key != prev_shot and i > 0:
                names.append("swoosh")
            if b.get("action") in ACTION_SFX:
                names.append(ACTION_SFX[b["action"]])
            if b.get("cta"):
                names.append("cart")
        prev_shot = shot_key
        for nm in names:
            off = {"drop": 0.42, "pop": 0.0, "squish": 0.05, "cart": 0.1}.get(nm, 0.0)
            if nm in SYNTH:
                add(["-f", "lavfi", "-i", SYNTH[nm]], st + off, sv * 1.2)
            elif nm in SFX_FILES and SFX_FILES[nm].is_file():
                add(["-i", str(SFX_FILES[nm])], st + off - (0.12 if nm == "swoosh" else 0), sv, trim=1.2)
            elif Path(rel(nm)).is_file():
                add(["-i", rel(nm)], st, sv)
    if is2d:  # a pop when each prop/label appears (item "sfx" overrides, "sfx": "" = silent)
        for sc in stage["scenes"]:
            for it in sc["items"]:
                nm = it.get("sfx", "pop" if it.get("kind") in (None, "icon", "prop", "pill", "text", "fx") and it.get("type") not in ("stink", "drops", "sparkle", "zzz") else "")
                if not nm:
                    continue
                st = sc["t0"] + float(it.get("at", 0))
                if nm in SYNTH:
                    add(["-f", "lavfi", "-i", SYNTH[nm]], st, sv)
                elif nm in SFX_FILES and SFX_FILES[nm].is_file():
                    add(["-i", str(SFX_FILES[nm])], st, sv * .8, trim=1.0)
    mix_in = "".join(f"[a{j}]" for j in range(1, k))
    parts.append(f"{mix_in}amix=inputs={k-1}:normalize=0,apad,atrim=0:{total:.3f}[fx]")
    last = "fx"
    if spec.get("music"):
        ins += ["-stream_loop", "-1", "-i", rel(spec["music"])]
        parts.append(f"[{k}:a]aresample=48000,atrim=0:{total:.3f},volume={spec.get('music_vol', 0.16)},"
                     f"afade=t=out:st={max(0, total-1.2):.2f}:d=1.2[mus]")
        parts.append("[fx]asplit[f1][key];[mus][key]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=300[dk];[f1][dk]amix=inputs=2:normalize=0[mx]")
        last = "mx"
    parts.append(f"[{last}]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[aout]")
    run(["ffmpeg", "-y", "-v", "error", "-i", str(work / "video.mp4"), *ins, "-filter_complex", ";".join(parts),
         "-map", "0:v", "-map", "[aout]", "-t", f"{total:.3f}", "-c:v", "copy", "-c:a", "aac", "-ac", "2", "-b:a", "192k",
         "-movflags", "+faststart", str(out)])
    print(f"OK {out} ({total:.1f}s)")
    # caption timeline for the sync QA (python sync.py qa <mp4> <timeline>)
    tl = out.with_suffix(".captions.json")
    tl.write_text(json.dumps([c for b in beats for c in b["caps"] if c.get("words")], ensure_ascii=False), encoding="utf-8")
    if not spec.get("skip_sync_qa"):
        import sync
        if sync.qa(out, tl) == 1:
            print("  !! captions drift from the voice — fix before sending")
    if not spec.get("keep_work"):
        shutil.rmtree(work, ignore_errors=True)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    main(sys.argv[1], "--preview" in sys.argv)
