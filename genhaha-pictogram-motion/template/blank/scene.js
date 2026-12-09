// pictogram-motion · blank: two cards to rewrite. DATA ONLY (one assignment, no code). Names: `pictogram-motion catalog` · references/pictogram-motion-craft.md
// palette: festival | coastal | kitchen | nightline     motion: pop | bands | slide | rise | cascade | cut     transition: rows | cols | push | iris | quarter | cut
// types: title · count · compare · flow · grid · timeline · beforeafter · number · wall      A card that shows numbers needs `source` (the real source, or "ตัวอย่างสมมติ").
window.PG_SCENE = {
  palette: "festival", motion: "pop", transition: "rows", bpm: 96,
  lines: {},
  shots: {
    a1: { type: "title", hue: 0, title: "หัวเรื่องของคลิป", sub: "คำถามหรือประโยคสั้นๆ", picto: "question", tag: "START" },
    a2: { type: "flow", hue: 1, title: "เส้นทางของสิ่งนี้", nodes: [{ picto: "box", label: "ต้นทาง" }, { picto: "truck", label: "ระหว่างทาง" }, { picto: "house", label: "ปลายทาง" }], token: "box", tag: "ROUTE", transition: "push", motion: "slide" },
  },
};
// genhaha:b9906f21b23c
