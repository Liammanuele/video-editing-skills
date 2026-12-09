"""Screenshot stage3d/propsheet.html (every prop + character pose) -> PNG for style review.
python propsheet.py out.png"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from render3d import serve, STAGE_DIR
from playwright.sync_api import sync_playwright

out = sys.argv[1] if len(sys.argv) > 1 else "propsheet.png"
srv = serve(STAGE_DIR)
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 1080, "height": 1400})
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(f"http://127.0.0.1:{srv.server_address[1]}/propsheet.html")
    pg.wait_for_function("window.READY === true", timeout=20000)
    pg.screenshot(path=out, full_page=True)
    b.close()
srv.shutdown()
print("OK", out, errs or "")
