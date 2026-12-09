// Script by shot. One chunk = one spoken line (SPOKEN Thai, numbers as Thai words, ~14 characters per second). scene.js refers to a line by its key: "b1+0.4" = 0.4 s after line b1 starts.
// t = the subtitle (≤ 2 lines); say = the spoken text when it differs; sfx = sound cue(s) "name@seconds" (`teardown sfx --list`).
// start/end below are estimates; `teardown voice` replaces them with the real voice timing.
// Facts in this skeleton: an electric kettle heats water with a resistive heating element; a thermostat (often a bimetallic disc hit by steam) switches it off when the water boils.
(function () {
  const SHOTS = [
    { id: "s1", start: 0.3, end: 4.4, chunks: [
      { t: "กาต้มน้ำไฟฟ้า กดปุ่มเดียวก็ต้มน้ำได้", key: "a1", sfx: "whoosh@0.1" },
      { t: "ข้างในมีอะไรบ้าง", key: "a2" } ] },
    { id: "s2", start: 4.7, end: 10.0, chunks: [
      { t: "แยกออกเป็นชั้นๆ ดู", key: "b1", sfx: "whoosh@0.1" },
      { t: "ขดลวดทำให้ร้อน ตัวตัดไฟคอยเฝ้า", key: "b2", sfx: "tick@0.3" } ] },
    { id: "s3", start: 10.3, end: 16.0, chunks: [
      { t: "น้ำเดือด ไอน้ำดันให้ตัวตัดไฟดีด", key: "c1" },
      { t: "ไฟจึงตัดเอง ไม่ต้องยืนเฝ้า", key: "c2", sfx: "chime@0.9" } ] },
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
