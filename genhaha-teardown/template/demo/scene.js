// scene.js — DATA ONLY (one statement, no functions): inside a mechanical watch, taken apart layer by layer.
// product = a preset (watch, phone, earbuds, controller, drone, kettle) or { name, layers: [ { id, name, spec, parts: [...] } ] }.
// Layer ids of the watch preset: back, rotor, barrel, train, escape, dial, hands, case (bottom → top).
// Times: "<caption key>±s" (captions.js). Every name: `teardown catalog` · references/teardown-craft.md. Facts: Wikipedia "Mechanical watch" (checked 2026-11-22). The model is illustrative, not to scale.
window.TD_SCENE = {
  palette: "studio",
  product: "watch",
  title: "นาฬิกาจักรกล เดินยังไง",
  tag: "MECHANICAL WATCH",
  model: "โมเดลภาพประกอบ ไม่ใช่ขนาดจริง",
  source: "Wikipedia: Mechanical watch",
  pitch: 30,
  spread: 0.3,
  shots: [
    { id: "s1", type: "hero", captions: ["a1", "a2"], camera: "orbit" },
    { id: "s2", type: "explode", captions: ["b1", "b2"], camera: "pull", explode: { at: "b1", dur: 1.2, stagger: 0.12 },
      labels: [
        { layer: "dial", n: 4, at: "b1+1.4" },
        { layer: "escape", n: 3, at: "b1+1.9" },
        { layer: "train", n: 2, at: "b2" },
        { layer: "barrel", n: 1, at: "b2+0.5" } ] },
    { id: "s3", type: "focus", captions: ["c1", "c2"], focus: "barrel", n: 1, camera: "push",
      acts: [ { layer: "barrel", at: "c2", speed: 4, do: "spin" } ],
      specs: [ { k: "ROLE", v: "เก็บพลังงาน", at: "c1+0.8" }, { k: "FORM", v: "สปริงเหล็กขดในกระปุก", at: "c2" } ] },
    { id: "s4", type: "motion", captions: ["d1", "d2"], camera: { move: "dive", on: "train", amount: 0.9 },
      acts: [ { layer: "train", at: "d1+0.2", speed: 1.6, arrows: true }, { layer: "hands", at: "d2", speed: 1 } ],
      labels: [ { layer: "train", n: 2, at: "d1+0.4", text: "ชุดเฟือง", spec: "GEAR TRAIN" } ] },
    { id: "s5", type: "focus", captions: ["e1", "e2"], focus: "escape", n: 3, camera: "hold",
      acts: [ { layer: "escape", at: "e1", speed: 1 } ],
      specs: [ { k: "ROLE", v: "ปล่อยแรงทีละจังหวะ", at: "e1+0.6" }, { k: "BEAT", v: "8 จังหวะ/วินาที", at: "e2+0.2" }, { k: "SOURCE", v: "Wikipedia", at: "e2+0.6" } ] },
    { id: "s6", type: "grid", captions: ["f1", "f2"], grid: { title: "{n} ชิ้นในโมเดลนี้", dur: 2.2 } },
    { id: "s7", type: "verdict", captions: ["g1", "h1"], camera: "orbit", explode: { to: 0, at: "g1-0.1", dur: 0.9, stagger: 0.1 },
      rows: [ { k: "POWER", v: "สปริงลาน", at: "h1" }, { k: "TIMING", v: "จักรกรอก + เอสเคปเมนต์", at: "h1+0.5" } ],
      verdict: "ไม่ใช้แบตเตอรี่", verdictAt: "h1+1.1" },
  ],
};
// genhaha:af4ccaa76026
