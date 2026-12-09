// Script + subtitles, grouped by shot. One chunk = one subtitle line = one voice line.
//   t      subtitle text; [brackets] = accent words (amber)
//   key    unique id, used by B("a1") / B("a1", "word") in index.html
//   say    (optional) what the voice reads if it differs from t (numbers, English words read in Thai, …)
//   pose   (optional) presenter pose from this line on: neutral | point | open | think | wave   (PNG presenter: your own pose names)
//   act    (optional) one-off presenter move on this line: hop | jump | shake
//   pause  (optional) extra silence before the line, seconds (room for an action without words)
// `explainer.mjs voice` rewrites every start/end from the real voice; the numbers below are placeholders.
(function () {
  const SHOTS = [
    { id: "hook", start: 0, end: 1, chunks: [
      { t: "สายสำคัญเข้า ตอนมือถืออยู่[ก้นกระเป๋า] ทุกที!", key: "a1", pose: "think", act: "shake" },
      { t: "เลยย้ายมาไว้[บนข้อมือ]แทนเลย", key: "a2", pose: "point" },
    ]},
    { id: "reveal", start: 0, end: 1, chunks: [
      { t: "สมาร์ทวอทช์ [GOOJODOQ FB058]", say: "สมาร์ทวอทช์ กูโจด็อก รุ่น เอฟ-บี-ศูนย์-ห้า-แปด", key: "b1", pose: "open", act: "hop" },
    ]},
    { id: "call", start: 0, end: 1, chunks: [
      { t: "สายเข้า [กดรับจากข้อมือ] คุยผ่านบลูทูธได้เลย", key: "c1", pose: "point" },
    ]},
    { id: "chat", start: 0, end: 1, chunks: [
      { t: "แชทเด้งก็[เห็นทันที] ไม่ต้องควักมือถือ", say: "ข้อความแชทเด้ง ก็เห็นทันที ไม่ต้องควักมือถือ", key: "c2", pose: "open" },
    ]},
    { id: "screen", start: 0, end: 1, chunks: [
      { t: "จอใหญ่ [2.01 นิ้ว] ยกข้อมือปุ๊บ จอติดเอง", say: "จอใหญ่ สองจุดศูนย์หนึ่งนิ้ว ยกข้อมือปุ๊บ จอติดเอง", key: "d1", pose: "point" },
    ]},
    { id: "fit", start: 0, end: 1, chunks: [
      { t: "นับก้าว แคลอรี่ ระยะทาง [ให้ทุกวัน]", say: "นับก้าวเดิน แคลอรี่ ระยะทาง ให้ทุกวัน", key: "e1", pose: "open" },
      { t: "โหมดกีฬามี[กว่า 120 แบบ]", say: "มีโหมดกีฬา กว่าร้อยยี่สิบแบบ", key: "e2", act: "jump" },
    ]},
    { id: "sleep", start: 0, end: 1, chunks: [
      { t: "ตื่นมาก็[ดูการนอน]ของเมื่อคืนได้", key: "f1", pose: "point" },
    ]},
    { id: "faces", start: 0, end: 1, chunks: [
      { t: "หน้าปัดเปลี่ยนได้[เกิน 100 แบบ]", say: "หน้าปัดเปลี่ยนได้เกินร้อยแบบ", key: "g1", pose: "open" },
    ]},
    { id: "colors", start: 0, end: 1, chunks: [
      { t: "มี [4 สี] ให้เลือก ดำ เงิน ทอง โรสโกลด์", say: "มีสี่สี ให้เลือกนะ ดำ เงิน ทอง โรสโกลด์", key: "g2", pose: "point" },
    ]},
    { id: "batt", start: 0, end: 1, chunks: [
      { t: "แบต [700mAh] อยู่ได้ราว 8–15 วัน", say: "แบตเจ็ดร้อยมิลลิแอมป์ อยู่ได้ราวแปดถึงสิบห้าวัน", key: "h1", pose: "open" },
      { t: "แต่บอกตรงๆ [เปิดจอบ่อย] แบตก็หมดไวขึ้นนะ", say: "แต่บอกตรงๆ ถ้าเปิดหน้าจอบ่อยๆ แบตก็หมดไวขึ้นนะ", key: "h2", pose: "think" },
    ]},
    { id: "charge", start: 0, end: 1, chunks: [
      { t: "หมดก็แค่[แปะที่ชาร์จแม่เหล็ก]", say: "หมดก็แค่ แปะที่ชาร์จ แบบแม่เหล็ก", key: "h3", pose: "point" },
    ]},
    { id: "end", start: 0, end: 1, chunks: [
      { t: "ใครพลาดสายบ่อย [กดตะกร้า]ดูสีที่ชอบได้เลย", say: "ใครชอบพลาดสายบ่อยๆ กดตะกร้า ดูสีที่ชอบได้เลย", key: "i1", pose: "wave", act: "hop" },
    ]},
  ];

  function timeCaptions(shots) {
    const out = [];
    for (const shot of shots) {
      const weights = shot.chunks.map((c) => c.t.replace(/[\[\]\s]/g, "").length + 6);
      const total = weights.reduce((a, b) => a + b, 0);
      let t = shot.start;
      shot.chunks.forEach((c, i) => {
        const d = ((shot.end - shot.start) * weights[i]) / total;
        out.push({ shot: shot.id, key: c.key, text: c.t, say: c.say, pose: c.pose, act: c.act, pause: c.pause, start: +t.toFixed(2), end: +(t + d).toFixed(2) });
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
// genhaha:38a2f9e2d1b8
