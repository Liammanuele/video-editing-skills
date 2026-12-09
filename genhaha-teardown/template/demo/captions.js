// Script by shot. One chunk = one spoken line; scene.js refers to a line by its key ("b1+0.4" = 0.4 s after line b1 starts).
// t = the subtitle text (≤ 2 lines), say = the SPOKEN text when it differs, sfx = sound cue(s) "name@seconds" (`teardown sfx --list`). start/end are estimates; `teardown voice` overwrites them.
// Facts (checked online 2026-11-22, Wikipedia "Mechanical watch"): the mainspring stores the energy that powers the watch; the gear
// train transmits its force to the balance wheel and counts the swings to move the hands; the escapement releases the wheels a small
// amount with each swing of the balance wheel; common rates are 18,000–36,000 beats per hour (28,800 bph = 8 beats a second).
// The watch on screen is an ILLUSTRATIVE model (15 parts, no brand, not to scale) — a real movement has many more parts.
(function () {
  const SHOTS = [
    { id: "s1", start: 0.3, end: 3.8, chunks: [
      { t: "นาฬิกาจักรกล ไม่มีแบตเตอรี่สักก้อน", key: "a1", sfx: "whoosh@0.1" },
      { t: "แล้วมันเดินได้ยังไง", key: "a2" } ] },
    { id: "s2", start: 4.1, end: 7.6, chunks: [
      { t: "ลองแยกออกเป็นชั้นๆ ดู", key: "b1", sfx: "whoosh@0.1" },
      { t: "ข้างในเรียงซ้อนกันแปดชั้น", key: "b2", sfx: "tick@0.4" } ] },
    { id: "s3", start: 7.9, end: 11.6, chunks: [
      { t: "หัวใจคือสปริงลาน ขดอยู่ในกระปุก", key: "c1", sfx: "swish@0" },
      { t: "เก็บพลังงานไว้ตอนเราไขลาน", key: "c2", sfx: "clock_tick@0.1" } ] },
    { id: "s4", start: 11.9, end: 15.4, chunks: [
      { t: "แรงจากสปริง ส่งต่อผ่านชุดเฟือง", key: "d1", sfx: "clock_tick@0.3" },
      { t: "เฟืองชุดนี้แหละ ที่พาเข็มหมุน", key: "d2" } ] },
    { id: "s5", start: 15.7, end: 20.0, chunks: [
      { t: "เอสเคปเมนต์ปล่อยเฟืองทีละนิด", key: "e1", sfx: "clock_tick@0.1" },
      { t: "หลายรุ่นเต้นแปดจังหวะต่อวินาที", key: "e2" } ] },
    { id: "s6", start: 20.3, end: 23.2, chunks: [
      { t: "โมเดลนี้ย่อเหลือแค่สิบห้าชิ้น", key: "f1", sfx: "pop@0.1" },
      { t: "วางเรียงให้นับได้ทีละชิ้น", key: "f2" } ] },
    { id: "s7", start: 23.5, end: 25.8, chunks: [
      { t: "ประกอบกลับ ทุกชั้นลงล็อกพอดี", key: "g1", sfx: "tuk@0.9" },
      { t: "ทั้งหมดนี้ เดินด้วยแรงสปริงล้วนๆ", key: "h1", sfx: "chime@1.2" } ] },
  ];

  function timeCaptions(shots) {
      const out = [];
      for (const shot of shots) {
        const weights = shot.chunks.map((c) => (c.say || c.t).replace(/[\[\]\s]/g, "").length + 6);
        const total = weights.reduce((a, b) => a + b, 0);
        let t = shot.start;
        shot.chunks.forEach((c, i) => {
          const d = ((shot.end - shot.start) * weights[i]) / total;
          out.push({ shot: shot.id, key: c.key, text: c.t, cap: c.cap, say: c.say, emo: c.emo, sfx: c.sfx, pause: c.pause, start: +t.toFixed(2), end: +(t + d).toFixed(2) });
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
// genhaha:af4ccaa76026
