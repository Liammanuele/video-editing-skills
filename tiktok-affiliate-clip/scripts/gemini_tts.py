"""Expressive Thai voice-over with Gemini 3.8 Flash TTS.

gemini_say(text, out_path, style="...", voice="Puck")
  text  = verbatim words (may contain inline tags like <short pause>, <laugh>, <gasp>)
  style = how to say the whole line, in English works best ("shocked, then curious; fast; Thai TikTok host")
Key: GEMINI_API_KEY from the process env, else from the Windows *User* env (so a key set after the
app started still works without a restart). Output is converted to 48 kHz WAV/MP3 by ffmpeg.
"""
import base64, os, subprocess, sys, time
from pathlib import Path

MODEL = "gemini-3.8-flash-tts"
_client = None


def _key():
    k = os.environ.get("GEMINI_API_KEY")
    if not k and sys.platform == "win32":
        import winreg
        try:
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as h:
                k = winreg.QueryValueEx(h, "GEMINI_API_KEY")[0]
        except OSError:
            k = None
    return k


def available():
    return bool(_key())


def _get_client():
    global _client
    if _client is None:
        from google import genai
        # no silent SDK retries: free tier is ~a few requests/minute; we pace + report ourselves
        _client = genai.Client(api_key=_key(), http_options={"api_version": "v1beta", "retry_options": {"attempts": 1}})
    return _client


CACHE = Path(r"E:\VideoStudio\01_Affiliate\_cache\tts")


def gemini_say(text, out, style="", voice="Puck", tries=6):
    """Cached: same text+style+voice reuses the earlier take (saves free-tier quota on re-renders)."""
    import hashlib, re, shutil
    out = Path(out)
    CACHE.mkdir(parents=True, exist_ok=True)
    key = hashlib.sha1(f"{MODEL}|{voice}|{style}|{text}".encode("utf-8")).hexdigest()[:16]
    cached = CACHE / f"{key}.wav"
    if cached.exists():
        shutil.copy(cached, out)
        return voice
    ann = {"type": "speech_metadata"}
    if style:
        ann["style"] = style
    last = None
    for i in range(tries):
        try:
            it = _get_client().interactions.create(
                model=MODEL,
                input=[{"type": "user_input", "content": [{"type": "text", "text": text, "annotations": [ann]}]}],
                response_format={"type": "audio"},
                generation_config={"speech_config": [{"voice": voice}]},
            )
            a = it.output_audio
            raw = base64.b64decode(a.data)
            mime = (getattr(a, "mime_type", None) or "").lower()
            tmp = out.with_suffix(".gem.raw")
            tmp.write_bytes(raw)
            if raw[:4] == b"RIFF":
                src = ["-i", str(tmp)]
            else:  # raw PCM s16le, rate from mime (audio/L16;rate=24000) or 24 kHz
                rate = 24000
                if "rate=" in mime:
                    rate = int(mime.split("rate=")[1].split(";")[0])
                src = ["-f", "s16le", "-ar", str(rate), "-ac", "1", "-i", str(tmp)]
            # trim leading/trailing silence so beats stay tight
            r = subprocess.run(["ffmpeg", "-y", "-v", "error", *src, "-af",
                                "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
                                "silenceremove=start_periods=1:start_threshold=-45dB,areverse,aresample=48000",
                                str(out)], capture_output=True, text=True)
            tmp.unlink(missing_ok=True)
            if r.returncode:
                raise RuntimeError(r.stderr[-500:])
            shutil.copy(out, cached)
            return voice
        except Exception as e:  # rate limits / transient errors
            last = e
            s = str(e)
            if "per day" in s and "429" in s:
                raise RuntimeError("Gemini TTS daily free quota used up — wait until tomorrow, enable billing, or render with \"tts\": \"edge\"")
            m = re.search(r"retry in ([\d.]+)s", s)
            wait = min(70, float(m.group(1)) + 1) if m else 8 * (i + 1)
            print(f"  gemini tts: {'rate limit' if '429' in s else 'error'}, waiting {wait:.0f}s ({i+1}/{tries})", flush=True)
            time.sleep(wait)
    raise RuntimeError(f"Gemini TTS failed: {last}")


if __name__ == "__main__":
    # quick test: python gemini_tts.py "ข้อความ" out.wav "style" [voice]
    gemini_say(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else "", sys.argv[4] if len(sys.argv) > 4 else "Puck")
    print("OK", sys.argv[2])
