// teardown · blank skeleton — DATA ONLY (one assignment, plain data, no functions). Every name: `teardown catalog` · references/teardown-craft.md
// product = a preset (watch phone earbuds controller drone kettle) or { name, tag, layers: [ { id, name, spec, parts: [...] } ] } (bottom layer first).
// Layer ids of the kettle preset: base, control, element, seal, body, lid (bottom → top). Times: "<caption key>±s". The model is illustrative, not to scale.
window.TD_SCENE = {
  palette: "white",       // studio · slate · workbench · white
  product: "kettle",
  title: "กาต้มน้ำไฟฟ้า",
  tag: "ELECTRIC KETTLE",
  model: "โมเดลภาพประกอบ ไม่ใช่ขนาดจริง",
  pitch: 32,
  spread: 0.3,
  shots: [
    { id: "s1", type: "hero", captions: ["a1", "a2"], camera: "orbit" },
    { id: "s2", type: "explode", captions: ["b1", "b2"], camera: "pull", explode: { at: "b1", dur: 1.1, stagger: 0.12 },
      labels: [ { layer: "element", n: 1, at: "b1+1.2" }, { layer: "control", n: 2, at: "b2" } ] },
    { id: "s3", type: "verdict", captions: ["c1", "c2"], explode: { to: 0, at: "c1-0.1", dur: 0.9 },
      rows: [ { k: "HEAT", v: "ขดลวดความร้อน", at: "c1+0.4" } ], verdict: "เดือดแล้วตัดไฟเอง", verdictAt: "c2+0.6" },
  ],
};
// genhaha:af4ccaa76026
