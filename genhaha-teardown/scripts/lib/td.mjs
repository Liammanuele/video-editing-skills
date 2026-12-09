// The teardown validator (td-validate.js) run in Node, so `check`, `lint`, `catalog` and `sync` see exactly what the page sees.
// td-lib.js / td-parts.js / td-validate.js are loaded from the project folder when it has them (a project carries its own kit), else from template/kit.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { TEMPLATE } from "./common.mjs";

const KIT = ["td-lib.js", "td-parts.js", "td-validate.js"];
export function load(files, extra = {}) {
  const win = { ...extra }, ctx = vm.createContext({ window: win, module: undefined, console, Intl, Math });
  for (const f of files) vm.runInContext(fs.readFileSync(f, "utf8"), ctx, { filename: f });
  return win;
}
export const kitDir = (root) => (root && KIT.every((f) => fs.existsSync(path.join(root, f))) ? root : path.join(TEMPLATE, "kit"));
export const kit = (root) => load(KIT.map((f) => path.join(kitDir(root), f)), { document: undefined });   // { TDL?, TDP, TDV }
export const TDV = (root) => kit(root).TDV;
export function loadScene(f) {
  const src = fs.readFileSync(f, "utf8");
  if (/\bfunction\b|=>/.test(src.replace(/\/\/.*$/gm, ""))) throw new Error(`${path.basename(f)} contains function / => — scene.js must be plain data (one assignment window.TD_SCENE = { … })`);
  return load([f]).TD_SCENE;
}
export function loadCaps(f, timing) {
  if (!f || !fs.existsSync(f)) return null;
  const w = { TTS_TIMING: null };
  if (timing && fs.existsSync(timing)) Object.assign(w, load([timing]));
  return load([f], { TTS_TIMING: w.TTS_TIMING }).CAPTIONS || null;
}
// shot ids in scene.js order (the kit cuts to a shot at its first caption − 0.3 s; the first shot starts at 0)
export const shotIds = (S, caps) => Array.isArray(S?.shots) ? S.shots.map((s, i) => s.id || `s${i + 1}`) : [...new Set((caps || []).map((c) => c.shot))];
// lint a scene + captions → { issues, errors, warnings, ids }; prints nothing
export function lintScene(S, caps, root) {
  const ids = shotIds(S, caps), issues = TDV(root).validate(S, caps || []);
  return { ids, issues, errors: issues.filter((i) => i.level === "error"), warnings: issues.filter((i) => i.level === "warn") };
}
export function printIssues(issues, log = console.log) {
  for (const i of issues) log(`  ${i.level === "error" ? "✗" : "⚠"} ${i.path}: ${i.msg}${i.fix ? `\n      fix: ${i.fix}` : ""}`);
}
// screen time of each shot from the captions (start = first line − 0.3 s, first shot at 0; end = next shot's start or last line + 0.4 s)
export function shotSpans(S, caps) {
  const ids = shotIds(S, caps), first = {}, last = {};
  for (const c of caps || []) { if (first[c.shot] == null) first[c.shot] = c.start; last[c.shot] = Math.max(last[c.shot] || 0, c.end || c.start); }
  const st = ids.map((id, i) => (i === 0 ? 0 : first[id] != null ? first[id] - 0.3 : null));
  const total = Math.max(0, ...Object.values(last));
  return ids.map((id, i) => ({ id, s: st[i], e: st.slice(i + 1).find((x) => x != null) ?? total + 0.4 }));
}
// genhaha:af4ccaa76026
