// Script by shot. One chunk = one spoken line (SPOKEN Thai, numbers as Thai words). scene.js refers to a line by its key ("@key" is not used
// here; shots simply start with their line). [word] in t = highlighted word in the subtitle band. Shown phrases / digits go in scene.js lines.<key>:
//   cap: ["phrase", ["shown", "as spoken"]] · en: ["English per phrase"] · hi: ["highlight word"]. sfx: "name@0.3" (library/sfx) — local only.
// Demo: "ถุงขยะ 1 ใบ ทิ้งแล้วไปไหนต่อ" — the route of a household waste bag. Qualitative steps only (bin → truck → sorting); every number and
// every time of day on screen is a made-up example and the cards say so ("ที่มา: ตัวอย่างสมมติ"); nothing here is a real statistic.
(function () {
  const SHOTS = [
    { id: "s1", start: 0, end: 3.6, chunks: [{ t: "[ถุงขยะ]หนึ่งใบที่เราทิ้งทุกวัน แล้วมันไปไหนต่อ", key: "s1", en: "The one bag of waste we throw out every day: where does it go?" }] },
    { id: "s2", start: 3.6, end: 8.2, chunks: [{ t: "ในหลายเมือง เริ่มจากถังหน้าบ้าน [รถเก็บขยะ]มารับ แล้วส่งต่อไปโรงคัดแยก", key: "s2", en: "In many cities: from the bin, a truck collects it and sends it to a sorting plant" }] },
    { id: "s3", start: 8.2, end: 12.0, chunks: [{ t: "ลองสมมติว่ามี[สิบถุง] ถูกคัดแยกออกเป็นสามทาง", key: "s3", en: "Imagine ten bags, sorted three ways (made-up numbers)" }] },
    { id: "s4", start: 12.0, end: 17.0, chunks: [{ t: "ในตัวอย่างนี้ ฝังกลบหกถุง [รีไซเคิล]สามถุง และทำปุ๋ยหมักหนึ่งถุง", key: "s4", en: "In this example: six to landfill, three recycled, one composted" }] },
    { id: "s5", start: 17.0, end: 21.0, chunks: [{ t: "ตัวอย่างหนึ่งวัน ทิ้งตอนเช้า รถมารับตอนค่ำ [รุ่งขึ้น]ถึงโรงคัดแยก", key: "s5", en: "One made-up day: dropped in the morning, collected at night, sorted the next day" }] },
    { id: "s6", start: 21.0, end: 25.0, chunks: [{ t: "ถ้า[แยกขยะ]ตั้งแต่ที่บ้าน ถุงที่ต้องฝังกลบก็จะลดลง", key: "s6", en: "Sort at home and fewer bags need to be buried" }] },
    { id: "s7", start: 25.0, end: 28.4, chunks: [{ t: "เริ่มได้ที่[ถังใบแรก]ของคุณ ตั้งแต่วันนี้ ทีละใบก็พอ", key: "s7", en: "Start with your first bin, today, one bag at a time" }] },
  ];

  function timeCaptions(shots) {
    const out = [];
    for (const shot of shots) {
      const weights = shot.chunks.map((c) => c.t.replace(/[\[\]\s]/g, "").length + 6);
      const total = weights.reduce((a, b) => a + b, 0);
      let t = shot.start;
      shot.chunks.forEach((c, i) => {
        const d = ((shot.end - shot.start) * weights[i]) / total;
        out.push({ shot: shot.id, key: c.key, text: c.t, cap: c.cap, en: c.en, hi: c.hi, emo: c.emo, say: c.say, sfx: c.sfx, pause: c.pause, start: +t.toFixed(2), end: +(t + d).toFixed(2) });
        t += d;
      });
    }
    return out;
  }

  const CAPTIONS = timeCaptions(SHOTS);
  const tts = typeof window !== "undefined" && window.TTS_TIMING;
  if (tts && tts.chunks.length === CAPTIONS.length) CAPTIONS.forEach((c, i) => Object.assign(c, tts.chunks[i]));
  if (typeof module !== "undefined") module.exports = { SHOTS, CAPTIONS };
  else window.CAPTIONS = CAPTIONS;
})();
// genhaha:b9906f21b23c
