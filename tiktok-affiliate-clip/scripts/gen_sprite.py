"""Generate a flat-vector sprite with Gemini image models and cut it out to a transparent PNG.

python gen_sprite.py "<what to draw>" out.png [--ref style_ref.png] [--model gemini-3.1-flash-image]

All sprites share one house style (STYLE below) so a clip looks like one illustrator drew it.
Pass --ref with an existing sprite (e.g. the character) to keep the same character across poses.
Cut-out: the model draws on pure white; we flood-fill white from the borders to alpha (flat art with
outlines keeps its inner whites), then trim to content.
"""
import argparse, io, sys
from pathlib import Path
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).parent))
import gemini_tts  # for the API key lookup

STYLE = ("Flat 2D vector illustration for a Thai explainer video, clean simple shapes, thin dark outlines, "
         "soft pastel colours, subtle flat shading, no text, no letters, no shadows on the ground, "
         "single object centred, isolated on a pure white (#FFFFFF) background, nothing else in the image.")


def generate(prompt, model="gemini-3.1-flash-image", ref=None):
    from google import genai
    from google.genai import types
    c = genai.Client(api_key=gemini_tts._key())
    parts = [f"{prompt}. {STYLE}"]
    if ref:
        parts = [Image.open(ref), f"Same character and exact same art style as the reference image. {prompt}. {STYLE}"]
    r = c.models.generate_content(model=model, contents=parts,
                                  config=types.GenerateContentConfig(response_modalities=["IMAGE"]))
    for p in r.candidates[0].content.parts:
        if getattr(p, "inline_data", None) and p.inline_data.data:
            return Image.open(io.BytesIO(p.inline_data.data)).convert("RGBA")
    raise RuntimeError("no image returned")


def cutout(im, tol=28):
    im = im.convert("RGBA")
    w, h = im.size
    rgb = im.convert("RGB")
    mask = Image.new("L", (w, h), 0)
    # flood fill near-white from every border pixel step
    seeds = [(x, 0) for x in range(0, w, 8)] + [(x, h - 1) for x in range(0, w, 8)] + \
            [(0, y) for y in range(0, h, 8)] + [(w - 1, y) for y in range(0, h, 8)]
    work = rgb.copy()
    for s in seeds:
        r, g, b = work.getpixel(s)
        if min(r, g, b) > 255 - tol and work.getpixel(s) != (1, 2, 3):
            ImageDraw.floodfill(work, s, (1, 2, 3), thresh=tol)
    px, mp = work.load(), mask.load()
    for y in range(h):
        for x in range(w):
            if px[x, y] != (1, 2, 3):
                mp[x, y] = 255
    im.putalpha(mask)
    bbox = mask.getbbox()
    return im.crop(bbox) if bbox else im


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("prompt"); a.add_argument("out")
    a.add_argument("--ref"); a.add_argument("--model", default="gemini-3.1-flash-image")
    a.add_argument("--raw", action="store_true", help="also save the uncut image")
    o = a.parse_args()
    img = generate(o.prompt, o.model, o.ref)
    if o.raw:
        img.save(Path(o.out).with_suffix(".raw.png"))
    cutout(img).save(o.out)
    print("OK", o.out)
