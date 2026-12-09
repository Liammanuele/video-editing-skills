// toon.js — "พี่การ์ตูนอธิบาย" infographic kit: one stroke icon set, toon boards with a title tab, a code-drawn front-facing
// watch mock whose screen is an SVG (viewBox 240×296 = the real 240×296 px panel), watch faces, call UI, callouts, sport icons.
// Pure functions of time (no Math.random / Date.now). Coordinates are BOARD pixels (board = 1020 × 760, inside the stage).
(function () {
  window.Toon = function (tl, K) {
    const $ = (s) => (typeof s === "string" ? document.querySelector(s) : s);
    let uid = 0;
    // ---------- one icon set: 24-box, round stroke ----------
    const P = {
      phone: '<path d="M6.5 3.5h3l1.6 4.2-2 1.3a10.5 10.5 0 0 0 5.9 5.9l1.3-2 4.2 1.6v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z"/>',
      missed: '<path d="M6.5 3.5h3l1.6 4.2-2 1.3a10.5 10.5 0 0 0 5.9 5.9l1.3-2 4.2 1.6v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z"/><path d="M15 3.5l5 5M20 3.5l-5 5"/>',
      chat: '<path d="M4 5.5h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H10l-5 4v-4H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1z"/><path d="M8 10h8M8 13h5"/>',
      bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
      bt: '<path d="M7 7.5l10 9-5 4.5V3l5 4.5-10 9"/>',
      steps: '<path d="M8 3.5c2 0 3 2.5 2.6 5.5-.3 2-1 3-2.6 3S5.6 11 5.4 9C5 6 6 3.5 8 3.5z"/><path d="M6 14.5h4.5c0 2.5-.8 4-2.3 4S6 17 6 14.5z"/><path d="M16 7.5c2 0 3 2.5 2.6 5.5-.3 2-1 3-2.6 3s-2.4-1-2.6-3c-.4-3 .6-5.5 2.6-5.5z"/><path d="M14 18.5h4.5c0 2-.8 3-2.3 3s-2.2-1-2.2-3z"/>',
      flame: '<path d="M12 3c.5 3.5 6 5.5 6 11a6 6 0 0 1-12 0c0-2.8 1.6-4.3 2.4-6 1.2 1 1.6 2.4 1.6 3.4C11.5 9 12.5 6.5 12 3z"/>',
      pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
      moon: '<path d="M19.5 14.5A8 8 0 1 1 9.5 4.5a6.5 6.5 0 0 0 10 10z"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
      batt: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10.5v3"/><path d="M11.5 8.8l-2.5 3.6h3.5l-2.5 3.6"/>',
      magnet: '<path d="M6 3.5h4V12a2 2 0 0 0 4 0V3.5h4V12a6 6 0 0 1-12 0z"/><path d="M6 7.5h4M14 7.5h4"/>',
      cart: '<path d="M3 4h2l2.4 11h10.2l2-8H6.2"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>',
      watch: '<rect x="6" y="6" width="12" height="12" rx="3"/><path d="M8.5 6l1-3h5l1 3M8.5 18l1 3h5l1-3"/><path d="M12 9.5V12l1.8 1.2"/>',
      palette: '<path d="M12 3a9 9 0 0 0 0 18c1.2 0 1.6-.8 1.6-1.6 0-1.4-1.2-1.6-1.2-2.8 0-1 .8-1.6 1.8-1.6H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7.2" r="1.2"/>',
      grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
      warn: '<path d="M12 3.5L2.5 20h19z"/><path d="M12 10v4.5M12 17.3v.2"/>',
      check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
      x: '<path d="M6 6l12 12M18 6L6 18"/>',
      raise: '<path d="M5 19a9 9 0 0 1 11.5-11"/><path d="M13 4.5L17 8l-3.2 3.4"/>',
      bag: '<path d="M4.5 8h15l-1.3 12.5H5.8z"/><path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8"/>',
      ruler: '<rect x="2.5" y="8" width="19" height="8" rx="1.5"/><path d="M6 8v3M9.5 8v4.5M13 8v3M16.5 8v4.5"/>',
      // sports (pictograms)
      run: '<circle cx="15" cy="4.5" r="2"/><path d="M13.5 7.5l-3 5.5 3.5 2.5-1 5.5"/><path d="M10.5 13l-1.5 3.5-4 .5"/><path d="M7.5 9.5l3.5-2.5 2.5 3 3.5.5"/>',
      walk: '<circle cx="12.5" cy="4.5" r="2"/><path d="M12 7.5l-1 6.5-2.5 7"/><path d="M11 14l3 2.5.5 4.5"/><path d="M8.5 12l2.5-4.5 3 2.5 2 .5"/>',
      bike: '<circle cx="5.5" cy="17" r="3.5"/><circle cx="18.5" cy="17" r="3.5"/><path d="M5.5 17l4-7h5l4 7M9.5 10l3 7H5.5"/><circle cx="15" cy="4.5" r="1.8"/><path d="M13.5 7.5l1 2.5"/>',
      hike: '<circle cx="11.5" cy="4.5" r="2"/><path d="M11 7.5l-1 6.5-2.5 7"/><path d="M10 14l3 2.5.5 4.5"/><path d="M7.5 12l2.5-4.5 3 2.5 2 .5"/><path d="M17.5 9v12"/>',
      yoga: '<circle cx="12" cy="4.5" r="2"/><path d="M12 7.5v7"/><path d="M4.5 10l7.5 1.5 7.5-1.5"/><path d="M12 14.5l-3.5 6.5M12 14.5l3.5 6.5"/>',
      football: '<circle cx="9" cy="4.5" r="2"/><path d="M9 7.5v6l-3 7"/><path d="M9 13.5l4.5 2"/><path d="M5 10l4-2 4 1.5"/><circle cx="17.5" cy="18" r="3"/>',
      basket: '<circle cx="8" cy="8" r="2"/><path d="M8 11v5l-2.5 5M8 16l2.5 5"/><path d="M8 12l4-4M8 12l-3.5-2.5"/><circle cx="17" cy="5.5" r="3"/><path d="M14 5.5h6M17 2.5v6"/>',
      badminton: '<ellipse cx="15.5" cy="7.5" rx="4" ry="4.8" transform="rotate(40 15.5 7.5)"/><path d="M12.8 10.5L5 19.5"/><path d="M5 4l2.2 3M3.5 6.8l3.5.4"/>',
      tennis: '<ellipse cx="10" cy="9" rx="5.5" ry="6.5" transform="rotate(-35 10 9)"/><path d="M13.5 13.5L19.5 20"/><circle cx="19" cy="5" r="2"/>',
      dumbbell: '<path d="M3 12h18"/><path d="M5.5 8v8M8.5 6.5v11M15.5 6.5v11M18.5 8v8"/>',
      rope: '<circle cx="12" cy="5" r="2"/><path d="M12 8v6l-2.5 6M12 14l2.5 6M12 9.5l-4 3M12 9.5l4 3"/><path d="M8 12.5c-5 3.5-3 10 4 10s9-6.5 4-10"/>',
      dance: '<circle cx="12" cy="4.5" r="2"/><path d="M12 7.5l-1 6 3 3-1 4.5M11 13.5l-4 4"/><path d="M12 9l5-4M11.5 9.5L6.5 8"/>',
      golf: '<path d="M8 21V3l9 3.5-9 3.5"/><path d="M3.5 21h12"/>',
      boxing: '<path d="M7 12V7.5a4.5 4.5 0 0 1 4.5-4.5h2A4.5 4.5 0 0 1 18 7.5V13a4 4 0 0 1-4 4H9.5v4H7z"/><path d="M11 9.5h4.5"/>',
      pingpong: '<circle cx="9.5" cy="9.5" r="6"/><path d="M13.8 13.8l5.7 5.7"/><circle cx="19.5" cy="4.5" r="1.6"/>',
      kettle: '<path d="M8.5 9.5V8a3.5 3.5 0 0 1 7 0v1.5"/><path d="M6 15a6 6 0 1 0 12 0c0-2.5-1.5-4.5-3-5.5H9C7.5 10.5 6 12.5 6 15z"/>',
      climb:'<circle cx="9" cy="5" r="2"/><path d="M9 8l1 6-3 7M10 14l4 2 1 5M9 9l5-3 2-3M9 10l-4 1.5"/><path d="M20 2v20"/>',
      stretch: '<circle cx="6.5" cy="8" r="2"/><path d="M8 10l5 3 6.5-1.5M13 13l-2.5 8M13 13l4 8"/>',
      ski: '<circle cx="15" cy="4" r="2"/><path d="M14 7l-4 5 3 3-2 5"/><path d="M3 18l18 3.5"/><path d="M10 12l-3.5-1.5"/>',
    };
    const icon = (name, size = 48, color = "currentColor", sw = 2.2) =>
      `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${P[name]}</svg>`;

    // ---------- board: the big toon card that fills the stage, with an optional title tab ----------
    const board = (parent, { tab = "", ic = "", c = "#f4b434", id = "" } = {}) => {
      const b = K.add(parent, `<div class="board"${id ? ` id="${id}"` : ""} style="--c:${c}"></div>`);
      if (tab) {
        const t = K.add(b, `<div class="tab">${ic ? `<i>${icon(ic, 46, "#0b1020", 2.6)}</i>` : ""}<span>${tab}</span></div>`);
        tl.fromTo(t, { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.35, ease: "back.out(1.8)" }, parseFloat(b.closest("section").dataset.start) + 0.12);
      }
      return b;
    };

    // ---------- watch faces (SVG inside the 240×296 screen) ----------
    const T = (x, y, s, txt, fill = "#fff", w = 800, a = "middle") => `<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" fill="${fill}" text-anchor="${a}" font-family="Kanit">${txt}</text>`;
    const hand = (deg, len, wdt, col) => `<line x1="120" y1="148" x2="${(120 + len * Math.sin((deg * Math.PI) / 180)).toFixed(1)}" y2="${(148 - len * Math.cos((deg * Math.PI) / 180)).toFixed(1)}" stroke="${col}" stroke-width="${wdt}" stroke-linecap="round"/>`;
    const face = (k) => {
      const g = "g" + ++uid;
      if (k === "analog") {
        let s = `<rect width="240" height="296" fill="#0e1220"/><circle cx="120" cy="148" r="108" fill="#161b2e"/>`;
        for (let i = 0; i < 60; i++) { const a = (i * 6 * Math.PI) / 180, r1 = i % 5 ? 100 : 90; s += `<line x1="${(120 + r1 * Math.sin(a)).toFixed(1)}" y1="${(148 - r1 * Math.cos(a)).toFixed(1)}" x2="${(120 + 106 * Math.sin(a)).toFixed(1)}" y2="${(148 - 106 * Math.cos(a)).toFixed(1)}" stroke="${i % 5 ? "#5a6490" : "#f4f1ea"}" stroke-width="${i % 5 ? 2 : 5}"/>`; }
        s += T(120, 80, 30, "12") + T(186, 158, 30, "3") + T(120, 234, 30, "6") + T(54, 158, 30, "9");
        return s + hand(304, 52, 9, "#f4f1ea") + hand(48, 78, 6, "#f4f1ea") + hand(200, 86, 3, "#ff5a3c") + `<circle cx="120" cy="148" r="8" fill="#ff5a3c"/>`;
      }
      if (k === "digital") return `<rect width="240" height="296" fill="#050608"/>` + T(120, 132, 104, "10", "#f4b434") + T(120, 236, 104, "08") + T(120, 278, 26, "MON 13", "#7aa2ff", 700);
      if (k === "stripes") { const cs = ["#f6a6b8", "#a8c8f0", "#f8e3b0", "#f6a6b8", "#a8c8f0", "#f8e3b0"]; return cs.map((c, i) => `<rect y="${i * 50}" width="240" height="50" fill="${c}"/>`).join("") + hand(304, 56, 10, "#fff") + hand(48, 84, 7, "#fff") + `<circle cx="120" cy="148" r="9" fill="#fff"/>`; }
      if (k === "rings") return `<rect width="240" height="296" fill="#000"/>` + [[96, "#ff5a6e", 0.78], [72, "#7df07a", 0.6], [48, "#5ad1ff", 0.88]].map(([r, c, f]) => `<circle cx="120" cy="140" r="${r}" fill="none" stroke="${c}" stroke-opacity=".25" stroke-width="18"/><circle cx="120" cy="140" r="${r}" fill="none" stroke="${c}" stroke-width="18" stroke-linecap="round" stroke-dasharray="${(2 * Math.PI * r * f).toFixed(1)} 999" transform="rotate(-90 120 140)"/>`).join("") + T(120, 274, 30, "09:25");
      if (k === "sunset") return `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a59"/><stop offset=".55" stop-color="#c94fa0"/><stop offset="1" stop-color="#3b2a7a"/></linearGradient></defs><rect width="240" height="296" fill="url(#${g})"/><circle cx="120" cy="215" r="46" fill="#ffd36b" opacity=".9"/>` + T(120, 128, 78, "09:25") + T(120, 168, 26, "FRI 13", "#fff", 700);
      if (k === "mono") return `<rect width="240" height="296" fill="#f4f1ea"/>` + T(120, 140, 110, "10", "#151a33") + T(120, 255, 110, "08", "#ff5a3c");
      return `<rect width="240" height="296" fill="#000"/>`;
    };
    const svgScreen = (inner) => `<svg viewBox="0 0 240 296" preserveAspectRatio="xMidYMid slice">${inner}</svg>`;

    // ---------- front-facing watch mock (case w × 1.2w, strap stubs, crown) ----------
    const watch = (parent, { x, y, w, inner = face("analog"), id = "" }) => {
      const e = K.add(parent, `<div class="wm"${id ? ` id="${id}"` : ""} style="left:${x}px;top:${y}px;width:${w}px;height:${(w * 1.2).toFixed(0)}px">
        <div class="wm-strap t"></div><div class="wm-strap b"></div>
        <div class="wm-case"><div class="wm-crown"></div><div class="wm-scr">${svgScreen(inner)}</div></div></div>`);
      return { e, scr: e.querySelector(".wm-scr"), svg: e.querySelector(".wm-scr svg"),
        // board coords of a point given in screen units (240×296)
        pt: (sx, sy) => [x + w * 0.075 + (sx * w * 0.85) / 240, y + w * 1.2 * 0.065 + (sy * w * 1.2 * 0.87) / 296] };
    };
    const ic24 = (name, x, y, s, col = "#fff", sw = 2.4) => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${P[name]}</svg>`;

    // ---------- incoming-call UI (two states in one screen) ----------
    const callFace = (p, who = "แม่") => `<rect width="240" height="296" fill="#0c1424"/>
      <g id="${p}-in">
        <circle id="${p}-r2" cx="120" cy="92" r="58" fill="none" stroke="#5ee07a" stroke-width="4"/>
        <circle id="${p}-r1" cx="120" cy="92" r="58" fill="none" stroke="#5ee07a" stroke-width="4"/>
        <circle cx="120" cy="92" r="56" fill="#c9d6ff"/>${T(120, 112, 54, who[0], "#3a4fa0")}
        ${T(120, 186, 44, who)}${T(120, 218, 24, "สายเข้า…", "#9aa6cc", 700)}
        <circle cx="62" cy="258" r="30" fill="#ff4d5e"/>${ic24("phone", 44, 240, 36, "#fff").replace("<path", '<path transform="rotate(135 12 12)"')}
        <circle id="${p}-ok" cx="178" cy="258" r="30" fill="#2ecc71"/>${ic24("phone", 160, 240, 36, "#fff")}
      </g>
      <g id="${p}-on" opacity="0">
        <circle cx="120" cy="76" r="44" fill="#c9d6ff"/>${T(120, 94, 42, who[0], "#3a4fa0")}
        ${T(120, 160, 40, who)}<text id="${p}-tm" x="120" y="198" font-size="32" font-weight="800" fill="#5ee07a" text-anchor="middle" font-family="Kanit">00:00</text>
        ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect class="${p}-wv" x="${57 + i * 19}" y="212" width="11" height="34" rx="5" fill="#5ee07a"/>`).join("")}
        <circle cx="120" cy="268" r="22" fill="#ff4d5e"/>${ic24("phone", 106, 254, 28, "#fff").replace("<path", '<path transform="rotate(135 12 12)"')}
      </g>`;

    // ---------- callout: dot on a real part, line drawn out, label box ----------
    const callout = (box, svg, { px, py, lx, ly, ex, ey, text, at }) => {
      const len = Math.hypot(ex - px, ey - py);
      const NS = "http://www.w3.org/2000/svg";
      const ln = document.createElementNS(NS, "line");
      [["x1", px], ["y1", py], ["x2", ex], ["y2", ey], ["stroke", "#f4b434"], ["stroke-width", 6], ["stroke-linecap", "round"], ["stroke-dasharray", len], ["stroke-dashoffset", len]].forEach(([k, v]) => ln.setAttribute(k, v));
      const dot = document.createElementNS(NS, "circle");
      [["cx", px], ["cy", py], ["r", 13], ["fill", "#f4b434"], ["stroke", "#070b18"], ["stroke-width", 5]].forEach(([k, v]) => dot.setAttribute(k, v));
      svg.appendChild(ln); svg.appendChild(dot);
      tl.fromTo(dot, { opacity: 0 }, { opacity: 1, duration: 0.15 }, at);
      tl.fromTo(dot, { attr: { r: 30 } }, { attr: { r: 13 }, duration: 0.3, ease: "back.out(2)" }, at);
      tl.fromTo(ln, { attr: { "stroke-dashoffset": len } }, { attr: { "stroke-dashoffset": 0 }, duration: 0.3, ease: "power2.out" }, at + 0.08);
      const lb = K.add(box, `<div class="callout" style="left:${lx}px;top:${ly}px">${text}</div>`);
      tl.fromTo(lb, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.2)" }, at + 0.25);
      return lb;
    };

    return { P, icon, ic24, board, face, svgScreen, watch, callFace, callout, T };
  };
})();
