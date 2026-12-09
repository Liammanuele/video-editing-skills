"""Render a 9:16 TikTok affiliate ("ปักตะกร้า") clip from a JSON spec.

Usage:  python make_clip.py spec.json
Needs:  ffmpeg on PATH, python packages edge-tts + Pillow (pip install --user edge-tts pillow)

Pipeline: per-scene Thai TTS (edge-tts, or your own recorded audio) -> per-scene
video (image Ken-Burns or video clip, blurred-fill 1080x1920) -> concat ->
burn ASS captions (pop-in, keyword highlight) + hook banner + CTA card ->
mix voice + ducked music + cut SFX -> loudnorm -14 LUFS -> H.264/AAC mp4.
See ../SKILL.md for the spec format.
"""
import asyncio, json, os, re, shutil, subprocess, sys
from pathlib import Path

W, H, FPS = 1080, 1920, 30
FONT_DIRS = [Path(os.environ.get("WINDIR", "C:/Windows")) / "Fonts",
             Path(os.environ.get("LOCALAPPDATA", "")) / "Microsoft/Windows/Fonts"]
SFX_DEFAULT = {"cut": r"D:\Tools\sound\transition\transition.mp3",
               "cta": r"D:\Tools\sound\effect\button\CARTPOP.WAV"}
IMG_EXT = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}


def run(cmd, cwd=None):
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode:
        sys.exit(f"FAILED: {' '.join(map(str, cmd))[:400]}\n{r.stderr[-2500:]}")
    return r


def dur(path):
    r = run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)])
    return float(r.stdout.strip())


def find_font(name):
    p = Path(name)
    if p.is_file():
        return p
    for d in FONT_DIRS:
        q = d / name
        if q.is_file():
            return q
    sys.exit(f"font not found: {name}")


async def _edge(text, voice, rate, pitch, out):
    import edge_tts
    await edge_tts.Communicate(text, voice, rate=rate, pitch=pitch).save(str(out))


def tts(text, voice, rate, pitch, out):
    """edge-tts Thai voices sometimes refuse a whole sentence (NoAudioReceived; seen
    with th-TH-PremwadeeNeural). Fallbacks: same voice phrase-by-phrase (split on spaces,
    joined with tiny gaps), then the other Thai voice for the whole line."""
    try:
        asyncio.run(_edge(text, voice, rate, pitch, out))
        return voice
    except Exception as e:
        first_err = e
    phrases = [p for p in text.split() if p]
    if len(phrases) > 1:
        try:
            parts = []
            for k, p in enumerate(phrases):
                f = out.with_name(f"{out.stem}_p{k}.mp3")
                asyncio.run(_edge(p, voice, rate, pitch, f))
                parts.append(f)
            ins = sum([["-i", str(f)] for f in parts], [])
            fc = "".join(f"[{k}:a]apad=pad_dur=0.06[p{k}];" for k in range(len(parts)))
            fc += "".join(f"[p{k}]" for k in range(len(parts))) + f"concat=n={len(parts)}:v=0:a=1[o]"
            run(["ffmpeg", "-y", "-v", "error", *ins, "-filter_complex", fc, "-map", "[o]", str(out)])
            print(f"  tts: phrase-split fallback for: {text[:30]}")
            return voice
        except Exception:
            pass
    alt = "th-TH-NiwatNeural" if voice != "th-TH-NiwatNeural" else "th-TH-PremwadeeNeural"
    try:
        asyncio.run(_edge(text, alt, rate, pitch, out))
        print(f"  tts: WARNING used {alt} instead of {voice} for: {text[:30]}")
        return alt
    except Exception:
        sys.exit(f"TTS failed for '{text}': {first_err}")


def clean_speech(t):
    # captions may carry *keyword* marks and | line breaks; the voice must not read them
    return re.sub(r"[*|]", "", t)


def ass_time(s):
    s = max(0, s)
    return f"{int(s // 3600)}:{int(s % 3600 // 60):02d}:{s % 60:05.2f}"


def chunk_caption(text, max_chars):
    """Split Thai caption into short screen chunks. Thai has no word spaces, so we split
    on the spaces/| the writer put between phrases, then pack phrases up to max_chars."""
    if "|" in text:
        return [p.strip() for p in text.split("|") if p.strip()]
    # Thai has no spaces between words: split with PyThaiNLP so a chunk never breaks mid-word.
    # Keep *highlight* marks intact by tokenizing marked spans as one unit.
    try:
        from pythainlp.tokenize import word_tokenize
        units = []
        for part in re.split(r"(\*[^*]+\*|\s+)", text):
            if not part:
                continue
            if part.isspace():
                units.append(" ")
            elif part.startswith("*"):
                units.append(part)
            else:
                units += word_tokenize(part, engine="newmm", keep_whitespace=False)
    except ImportError:
        units = [u for w in text.split() for u in (w, " ")]
    out, cur = [], ""
    for u in units:
        if cur.strip() and u != " " and len(clean_speech(cur + u).strip()) > max_chars:
            out.append(cur.strip())
            cur = u
        else:
            cur += u
    if cur.strip():
        out.append(cur.strip())
    return out


def ass_markup(chunk, hl):
    # *word* -> highlight colour; keep it ASS-safe
    chunk = chunk.replace("{", "(").replace("}", ")")
    return re.sub(r"\*(.+?)\*", lambda m: "{\\c" + hl + "}" + m.group(1) + "{\\c&HFFFFFF&}", chunk)


def hex_to_ass(hexrgb):
    h = hexrgb.lstrip("#")
    return f"&H{h[4:6]}{h[2:4]}{h[0:2]}&".upper()


def build_scene_video(sc, d, out, idx, zoom):
    src = Path(sc["media"])
    is_img = src.suffix.lower() in IMG_EXT
    frames = max(1, round(d * FPS))
    # blurred cover background + fitted foreground, so square product photos fill 9:16 nicely
    fit = sc.get("fit", "contain")  # contain = product fully visible; cover = full-bleed crop
    if fit == "cover":
        fg = f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}"
        base = f"[0:v]{fg},setsar=1[base]"
    else:
        base = (f"[0:v]split[a][b];[a]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},"
                f"boxblur=30:2,eq=brightness=-0.12[bg];[b]scale={W}:{H}:force_original_aspect_ratio=decrease[fg];"
                f"[bg][fg]overlay=(W-w)/2:(H-h)/2,setsar=1[base]")
    if is_img and zoom:
        # Ken Burns: render at 2x then zoompan for smooth sub-pixel motion; alternate in/out per scene
        z0, z1 = (1.0, 1.12) if idx % 2 == 0 else (1.12, 1.0)
        motion = (f"[base]scale={W*2}:{H*2},zoompan=z='{z0}+({z1}-{z0})*on/{frames}':"
                  f"x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s={W}x{H}:fps={FPS}[v]")
    elif zoom:
        # video: gentle punch-in over the scene
        motion = (f"[base]scale=w='{W}*(1+0.08*t/{d:.3f})':h='{H}*(1+0.08*t/{d:.3f})':eval=frame,"
                  f"crop={W}:{H},fps={FPS}[v]")
    else:
        motion = f"[base]fps={FPS}[v]"
    inp = (["-loop", "1", "-framerate", str(FPS), "-i", str(src)] if is_img
           else ["-stream_loop", "-1", "-ss", str(sc.get("start", 0)), "-i", str(src)])
    run(["ffmpeg", "-y", "-v", "error", *inp, "-filter_complex", f"{base};{motion}", "-map", "[v]",
         "-t", f"{d:.3f}", "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "16",
         "-pix_fmt", "yuv420p", str(out)])


def main(spec_path):
    spec_path = Path(spec_path).resolve()
    spec = json.loads(spec_path.read_text(encoding="utf-8"))
    base = spec_path.parent
    rel = lambda p: str((base / p).resolve()) if p and not Path(p).is_absolute() else p
    out = Path(rel(spec.get("out", "clip.mp4")))
    work = out.parent / (out.stem + "_work")
    shutil.rmtree(work, ignore_errors=True)
    (work / "fonts").mkdir(parents=True)

    voice = spec.get("voice", "th-TH-NiwatNeural")  # Premwadee refuses Thai lines and the fallback can hang
    rate, pitch = spec.get("rate", "+12%"), spec.get("pitch", "+0Hz")
    gap = float(spec.get("gap", 0.12))
    font_file = find_font(spec.get("font", "Kanit-Black.ttf"))
    shutil.copy(font_file, work / "fonts" / font_file.name)
    font_name = spec.get("font_name", "Kanit Black")
    hl = hex_to_ass(spec.get("highlight", "#FFE600"))
    sfx = {**SFX_DEFAULT, **spec.get("sfx", {})}

    # 1) voice per scene
    scenes = spec["scenes"]
    # one voice for the whole clip: if any line forces the fallback voice, redo all lines with it
    for attempt in range(2):
        used = set()
        for i, sc in enumerate(scenes):
            if not sc.get("audio") and sc.get("say", "").strip():
                used.add(tts(clean_speech(sc["say"]), sc.get("voice", voice), rate, pitch, work / f"v{i:02d}.mp3"))
        if used <= {voice} or len(used) == 1 and attempt == 1:
            break
        voice = (used - {voice}).pop()
        print(f"  tts: switching whole clip to {voice} so all lines match")
    t, timeline = 0.0, []
    for i, sc in enumerate(scenes):
        a = work / f"v{i:02d}.mp3"
        if sc.get("audio"):
            run(["ffmpeg", "-y", "-v", "error", "-i", rel(sc["audio"]), str(a)])
        elif not sc.get("say", "").strip():
            a = None
        d = (dur(a) if a else float(sc.get("duration", 1.5))) + gap
        d = max(d, float(sc.get("min_duration", 0)))
        timeline.append((t, d, a))
        t += d
    total = t
    print(f"scenes={len(scenes)} total={total:.1f}s")

    # 2) scene videos + concat
    lst = []
    for i, (sc, (st, d, _)) in enumerate(zip(scenes, timeline)):
        sc = {**sc, "media": rel(sc["media"])}
        f = work / f"s{i:02d}.mp4"
        build_scene_video(sc, d, f, i, spec.get("zoom", True))
        lst.append(f"file '{f.name}'")
    (work / "list.txt").write_text("\n".join(lst), encoding="utf-8")
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", "list.txt",
         "-c", "copy", "video.mp4"], cwd=work)

    # 3) ASS: captions + hook banner + CTA
    cap_y = int(H * spec.get("caption_y", 0.64))  # above TikTok's bottom UI / product basket
    size = int(spec.get("caption_size", 92))
    ev = []
    for sc, (st, d, a) in zip(scenes, timeline):
        cap = sc.get("caption", sc.get("say", ""))
        if not cap.strip():
            continue
        pop = "{\\fscx80\\fscy80\\t(0,90,\\fscx106\\fscy106)\\t(90,160,\\fscx100\\fscy100)}"
        if a and sc.get("say", "").strip():  # timed from the real voice (see sync.py)
            import sync
            words, missing = sync.word_times(sc["say"], cap, a, st)
            if missing:
                print(f"  WARNING caption words not spoken: {missing} -> caption should reuse the spoken words")
            for c in sync.chunks(words, int(spec.get("max_chars", 18)), st + d):
                ev.append(f"Dialogue: 1,{ass_time(c['t0'])},{ass_time(c['t1'])},Cap,,0,0,0,,{pop}{ass_markup(c['text'], hl)}")
            continue
        chunks = chunk_caption(cap, int(spec.get("max_chars", 16)))
        weights = [max(1, len(clean_speech(c))) for c in chunks]
        talk = d - gap
        ct = st
        for c, wgt in zip(chunks, weights):
            cd = talk * wgt / sum(weights)
            ev.append(f"Dialogue: 1,{ass_time(ct)},{ass_time(ct + cd)},Cap,,0,0,0,,{pop}{ass_markup(c, hl)}")
            ct += cd
    hook = spec.get("hook_banner")
    if hook:
        hd = min(float(spec.get("hook_seconds", 3.0)), total)
        ev.append(f"Dialogue: 2,{ass_time(0)},{ass_time(hd)},Hook,,0,0,0,,"
                  "{\\fad(0,200)\\fscx70\\fscy70\\t(0,120,\\fscx100\\fscy100)}" + ass_markup(hook, hl))
    cta = spec.get("cta")
    cta_start = None
    if cta:
        cta_start = max(0, total - float(cta.get("seconds", 3.5)))
        lines = []
        if cta.get("price"):
            lines.append("{\\fs130\\c" + hl + "}" + cta["price"])
        if cta.get("old_price"):
            lines.append("{\\fs60\\c&HDDDDDD&\\s1}" + cta["old_price"] + "{\\s0}")
        lines.append("{\\fs78\\c&HFFFFFF&}" + cta.get("text", "กดตะกร้าด้านล่างได้เลย"))
        ev.append(f"Dialogue: 3,{ass_time(cta_start)},{ass_time(total)},CTA,,0,0,0,,"
                  "{\\fscx60\\fscy60\\t(0,140,\\fscx108\\fscy108)\\t(140,240,\\fscx100\\fscy100)}"
                  + "\\N".join(lines))
    ass = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,{font_name},{size},&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,7,3,5,90,170,0,222
Style: Hook,{font_name},{int(size*1.05)},&H00FFFFFF,&H00FFFFFF,&H000000E0,&H00000000,0,0,0,0,100,100,0,0,3,22,0,8,80,80,{int(H*0.13)},222
Style: CTA,{font_name},80,&H00FFFFFF,&H00FFFFFF,&H00000000,&HA0000000,0,0,0,0,100,100,0,0,1,8,4,5,80,170,0,222

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    # \pos for centred captions at cap_y; CTA a bit higher so it never sits on the basket
    ev = [e.replace(",Cap,,0,0,0,,", ",Cap,,0,0,0,,{\\pos(" + f"{(W-80)//2},{cap_y}" + ")}", 1)
          .replace(",CTA,,0,0,0,,", ",CTA,,0,0,0,,{\\pos(" + f"{(W-80)//2},{int(H*0.45)}" + ")}", 1) for e in ev]
    (work / "subs.ass").write_text(ass + "\n".join(ev) + "\n", encoding="utf-8-sig")

    # 4) audio: voices at their scene starts + cut whooshes + CTA pop + ducked music
    ins, parts, n = [], [], 1  # input 0 is the video
    for i, (st, d, a) in enumerate(timeline):
        if a:
            ins += ["-i", str(a)]
            parts.append(f"[{n}:a]adelay={int(st*1000)}|{int(st*1000)},volume=1.0[a{n}]")
            n += 1
        if i > 0 and sfx.get("cut") and Path(sfx["cut"]).is_file() and spec.get("cut_sfx", True):
            ins += ["-t", "0.8", "-i", sfx["cut"]]  # input-side trim: a half-read input stalled ffmpeg (11-30)
            parts.append(f"[{n}:a]adelay={int(max(0,st-0.08)*1000)}|{int(max(0,st-0.08)*1000)},"
                         f"volume={spec.get('sfx_vol', 0.35)}[a{n}]")
            n += 1
    if cta_start is not None and sfx.get("cta") and Path(sfx["cta"]).is_file():
        ins += ["-i", sfx["cta"]]
        parts.append(f"[{n}:a]adelay={int(cta_start*1000)}|{int(cta_start*1000)},volume={spec.get('sfx_vol', 0.35)*1.4}[a{n}]")
        n += 1
    fg = "".join(f"[a{k}]" for k in range(1, n))
    parts.append(f"{fg}amix=inputs={n-1}:normalize=0,apad,atrim=0:{total:.3f}[fx]")
    music = rel(spec.get("music"))
    if music:
        ins += ["-stream_loop", "-1", "-i", music]
        mv = spec.get("music_vol", 0.18)
        parts.append(f"[{n}:a]atrim=0:{total:.3f},volume={mv},afade=t=out:st={max(0,total-1.2):.2f}:d=1.2[mus]")
        parts.append("[fx]asplit[fx1][key];[mus][key]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=300[duck]")
        parts.append("[fx1][duck]amix=inputs=2:normalize=0[mix]")
        last = "mix"
    else:
        last = "fx"
    parts.append(f"[{last}]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[aout]")
    # shaping=complex = HarfBuzz; without it stacked Thai marks drop (นี้ -> นี, ฉ่ำ -> ฉ่า)
    vf = "ass=subs.ass:fontsdir=fonts:shaping=complex"
    # audio and video in separate passes: one graph with video + ~40 audio inputs hung forever (11-30)
    # input 0 = 0.1 s of silence, only to keep the [1:a].. input numbering
    run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-f", "lavfi", "-t", "0.1", "-i", "anullsrc=r=48000:cl=stereo",
         *ins, "-filter_complex", ";".join(parts),
         "-map", "[aout]", "-t", f"{total:.3f}", "-ac", "2", "-c:a", "pcm_s16le", "mix.wav"], cwd=work)
    run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", "video.mp4", "-i", "mix.wav",
         "-vf", vf, "-map", "0:v", "-map", "1:a", "-t", f"{total:.3f}",
         "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-profile:v", "high", "-pix_fmt", "yuv420p",
         "-r", str(FPS), "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(out)], cwd=work)
    print(f"OK {out}  ({total:.1f}s)")
    if not spec.get("keep_work"):
        shutil.rmtree(work, ignore_errors=True)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
