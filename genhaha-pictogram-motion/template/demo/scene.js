// pictogram-motion · demo "ถุงขยะ 1 ใบ ทิ้งแล้วไปไหนต่อ" — title, route, grid 10, compare, timeline, before/after, icon wall (7 shots, ~28 s).
// DATA ONLY, same shape as the MCP style's `const SCENE = {…}`.

// Numbers and times of day on these cards are MADE-UP EXAMPLES (source: "ตัวอย่างสมมติ"); the validator refuses a number card without `source`.
window.PG_SCENE = {
  palette: "festival", motion: "pop", transition: "rows", bpm: 96, seed: 100,
  lines: {
    s1: { hi: ["ถุงขยะ"] }, s2: { hi: ["รถเก็บขยะ"] }, s3: { cap: [["ลองสมมติว่ามี 10 ถุง", "ลองสมมติว่ามีสิบถุง"], "ถูกคัดแยกออกเป็นสามทาง"], hi: ["10 ถุง"] },
    s4: { hi: ["รีไซเคิล"] }, s5: { hi: ["รุ่งขึ้น"] }, s6: { hi: ["แยกขยะ"] }, s7: { hi: ["ถังใบแรก"] },
  },
  shots: {
    s1: { type: "title", hue: 0, title: "ถุงขยะ 1 ใบ", sub: "ทิ้งแล้วไปไหนต่อ?", picto: "bag", tag: "START", motion: "bands" },
    s2: { type: "flow", hue: 1, title: "เส้นทางของขยะ", nodes: [{ picto: "bin", label: "ถังหน้าบ้าน" }, { picto: "truck", label: "รถเก็บขยะ" }, { picto: "factory", label: "โรงคัดแยก" }], token: "bag", tag: "ROUTE", transition: "push", motion: "slide" },
    s3: { type: "grid", hue: 2, title: "สมมติมี 10 ถุง", picto: "bag", total: 10, groups: [{ n: 6, label: "ฝังกลบ", c: "ink" }, { n: 3, label: "รีไซเคิล", c: "cream" }, { n: 1, label: "ปุ๋ยหมัก", c: "dark" }], source: "ตัวอย่างสมมติ", tag: "10 ถุง", transition: "cols", motion: "cascade" },
    s4: { type: "compare", hue: 3, title: "ไปทางไหนบ้าง", items: [{ label: "ฝังกลบ", value: 6, picto: "mountain" }, { label: "รีไซเคิล", value: 3, picto: "recycle" }, { label: "ปุ๋ยหมัก", value: 1, picto: "leaf" }], unit: "ถุง", source: "ตัวอย่างสมมติ", tag: "3 ทาง", transition: "iris", motion: "rise" },
    s5: { type: "timeline", hue: 4, title: "หนึ่งวันของถุงขยะ", steps: [{ label: "ทิ้งหน้าบ้าน", picto: "bag", time: "เช้า" }, { label: "รถมารับ", picto: "truck", time: "ค่ำ" }, { label: "ถึงโรงคัดแยก", picto: "worker", time: "รุ่งขึ้น" }], tag: "1 วัน", source: "ตัวอย่างสมมติ", transition: "rows", motion: "pop" },
    s6: { type: "beforeafter", hue: 0, title: "แยกตั้งแต่ที่บ้าน", before: { picto: "bag", n: 6, title: "ไม่แยก", label: "ต้องฝังกลบ", value: 6, unit: "ถุง" }, after: { picto: "bag", n: 3, title: "แยกแล้ว", label: "ต้องฝังกลบ", value: 3, unit: "ถุง", c: "cream" }, source: "ตัวอย่างสมมติ", tag: "ลดลง", transition: "quarter", motion: "slide" },
    s7: { type: "wall", hue: 1, title: "เริ่มที่ถังใบแรก", sub: "วันนี้เลย", pictos: ["bin", "bag", "bottle", "box", "leaf", "recycle", "truck", "factory", "person", "tree", "cup", "check"], tag: "วันนี้", transition: "push", motion: "cascade" },
  },
};
// genhaha:b9906f21b23c
