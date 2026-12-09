// teardown safe — safe area for a 9:16 clip. Everything (product, labels, spec cards, subtitles, header) is painted on ONE canvas, so there is no DOM text to measure:
// the kit's layout is fixed inside the safe area (header y 258–346, product view y 344–1302, label column x 712–952, subtitles y 1360–1470, all left of x 960)
// and td-validate.js warns about names / times / too many labels. Labels whose anchor leaves the view are hidden on purpose. Look at the frames as well.
//   Reels / TikTok / Shorts UI covers: top y < 250 · bottom y > 1520 · right x > 960.
//   teardown safe [--project <dir>]        exit 1 when something is outside (the same rules run inside `teardown check`)
import path from "node:path";
import { parseArgs, projectDir } from "./lib/common.mjs";
import { loadScene, loadCaps, lintScene } from "./lib/td.mjs";

export const SAFE_TALL = { left: 0, top: 250, bottom: 1520, right: 960, rightFromY: 250, subBottom: 1520 };
const isSafe = (i) => /safe area|leaves the view|outside the view|x ≤ 960|y 250|y 1520|off the 1080/.test(i.msg + " " + (i.fix || ""));

// same shape as the other skills' safe check: { samples, groups: [{ from, to, el, text, why }], errors }
export async function check(root) {
  const S = loadScene(path.join(root, "scene.js")), caps = loadCaps(path.join(root, "captions.js"), path.join(root, "timing.js")) || [];
  const r = lintScene(S, caps, root), bad = r.issues.filter(isSafe);
  return { samples: r.ids.length, groups: bad.map((i) => ({ from: 0, to: 0, el: i.path, text: "", why: i.msg })), errors: [] };
}
export async function run(argv) {
  const root = projectDir(parseArgs(argv)), { samples, groups } = await check(root);
  if (!groups.length) { console.log(`✓ safe area (9:16): ${samples} shots, product, labels, spec cards and subtitles inside y ${SAFE_TALL.top}-${SAFE_TALL.bottom}, nothing right of x ${SAFE_TALL.right}`); return 0; }
  console.log(`✗ ${groups.length} item(s) outside the safe area:`);
  for (const g of groups) console.log(`  ${g.el}: ${g.why}`);
  return 1;
}
// genhaha:af4ccaa76026
