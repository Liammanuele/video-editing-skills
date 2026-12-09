// pg-art.js — the pictogram library: 60 flat, faceless pictograms drawn in code (people, objects, transport, nature, tools, symbols).
// Contract: PG.PICTOS[name] = { g: group, d(ctx, o) } · the kit translates to the pictogram's centre and scales by its box height,
// so every drawing lives in a 1×1 box (x, y in −0.5…0.5, y down). o = { c: main colour, c2: secondary, bg: background (far limbs are mixed
// toward it), t: seconds since the shot started (for small loops: walk cycle, wheel spin, wave) }.
// Rules: round-capped bars and discs only, no faces, no outlines, no real brands/logos/emblems, no emoji. Names are generic.
(function (K) {
  "use strict";
  const { TAU, mix, clamp, lerp } = K;
  const disc = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const rr = (g, x, y, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const bar = (g, pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); };
  const poly = (g, pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); };
  const arcF = (g, x, y, r, a0, a1, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a0, a1); g.closePath(); g.fill(); };
  const sec = (o) => o.c2 || mix(o.c, o.bg || "#ffffff", 0.45);

  // ---- the figure: round-capped bars + disc head; far limbs mixed ~42 % toward the background ----
  // P = { lean, dy, head:[x,y], neck:[x,y], hip:[x,y], arms:[near, far], legs:[near, far], hat } · limbs = [[x,y],[x,y],[x,y]] (3 joints)
  function fig(g, o, P, scale = 1) {
    const near = o.c, far = mix(o.c, o.bg || "#ffffff", 0.42), s = scale, dy = P.dy || 0;
    const X = (p) => [p[0] * s, (p[1] + dy) * s];
    const wN = 0.075 * s, wF = 0.068 * s;
    if (P.hat === "cane") bar(g, [X([0.16, -0.02]), X([0.2, 0.44])], 0.035 * s, far);
    bar(g, P.arms[1].map(X), wF * 0.9, far); bar(g, P.legs[1].map(X), wF, far);
    bar(g, [X(P.hip), X(P.neck)], 0.13 * s, near);
    bar(g, P.legs[0].map(X), wN, near); bar(g, P.arms[0].map(X), wN * 0.9, near);
    const h = X(P.head); disc(g, h[0], h[1], (P.headR || 0.085) * s, near);
    if (P.hat === "hard") { g.fillStyle = sec(o); g.beginPath(); g.arc(h[0], h[1] - 0.01 * s, 0.1 * s, Math.PI, TAU); g.fill(); rr(g, h[0] - 0.13 * s, h[1] - 0.02 * s, 0.26 * s, 0.03 * s, 0.015 * s, sec(o)); }
    if (P.hat === "cap") { g.fillStyle = sec(o); g.beginPath(); g.arc(h[0], h[1] - 0.005 * s, 0.095 * s, Math.PI, TAU); g.fill(); rr(g, h[0] - 0.02 * s, h[1] - 0.03 * s, 0.17 * s, 0.03 * s, 0.015 * s, sec(o)); }
  }
  const SH = [0, -0.22], HIP = [0, 0.03], NECK = [0, -0.26], HEAD = [0, -0.36];
  const stand = () => ({ head: HEAD, neck: NECK, hip: HIP, arms: [[SH, [-0.07, -0.06], [-0.08, 0.1]], [SH, [0.07, -0.06], [0.08, 0.1]]], legs: [[HIP, [-0.05, 0.24], [-0.06, 0.44]], [HIP, [0.05, 0.24], [0.06, 0.44]]] });
  const walk = (t) => { const ph = (t || 0) * 1.6, s = Math.sin(ph * TAU), c = Math.cos(ph * TAU), lift = (v) => Math.max(0, v);
    return { dy: -0.012 * Math.abs(c), head: [0.03, -0.36], neck: [0.025, -0.26], hip: HIP,
      arms: [[[0.02, -0.22], [-0.05 - 0.1 * s, -0.08], [-0.02 - 0.16 * s, 0.06]], [[0.02, -0.22], [-0.05 + 0.1 * s, -0.08], [-0.02 + 0.16 * s, 0.06]]],
      legs: [[HIP, [0.1 * s, 0.24], [0.17 * s, 0.44 - 0.05 * lift(s)]], [HIP, [-0.1 * s, 0.24], [-0.17 * s, 0.44 - 0.05 * lift(-s)]]] }; };
  const run = (t) => { const ph = (t || 0) * 2.4, s = Math.sin(ph * TAU);
    return { dy: -0.03 * Math.abs(Math.cos(ph * TAU)), head: [0.12, -0.35], neck: [0.09, -0.25], hip: HIP,
      arms: [[[0.07, -0.21], [0.12 + 0.06 * s, -0.1], [0.24 + 0.04 * s, -0.2]], [[0.07, -0.21], [-0.1 - 0.06 * s, -0.1], [-0.03, -0.02]]],
      legs: [[HIP, [0.15 + 0.08 * s, 0.2], [0.27 + 0.05 * s, 0.3 + 0.08 * s]], [HIP, [-0.12 + 0.06 * s, 0.22], [-0.22, 0.44 - 0.06 * Math.max(0, s)]]] }; };
  const sit = () => ({ head: [0, -0.3], neck: [0, -0.2], hip: [0, 0.08], arms: [[[0, -0.16], [0.11, -0.04], [0.22, 0.0]], [[0, -0.16], [0.09, -0.02], [0.2, 0.02]]], legs: [[[0, 0.08], [0.2, 0.1], [0.2, 0.42]], [[0, 0.08], [0.17, 0.12], [0.17, 0.44]]] });

  const PICTOS = {
    // ---------- people (11) ----------
    person: { g: "people", d(g, o) { fig(g, o, stand()); } },
    walk: { g: "people", d(g, o) { fig(g, o, walk(o.t)); } },
    run: { g: "people", d(g, o) { fig(g, o, run(o.t)); } },
    sit: { g: "people", d(g, o) { const P = sit(); fig(g, o, P); bar(g, [[-0.14, 0.14], [0.08, 0.14]], 0.05, sec(o)); bar(g, [[-0.1, 0.14], [-0.1, 0.44]], 0.05, sec(o)); } },
    wave: { g: "people", d(g, o) { const P = stand(), w = Math.sin((o.t || 0) * 5) * 0.05; P.arms[0] = [SH, [0.12, -0.32], [0.08 + w, -0.47]]; fig(g, o, P); } },
    carry: { g: "people", d(g, o) { const P = stand(); P.arms = [[SH, [0.1, -0.14], [0.2, -0.04]], [SH, [0.09, -0.12], [0.19, -0.02]]]; fig(g, o, P); rr(g, 0.1, -0.2, 0.26, 0.22, 0.02, sec(o)); } },
    jump: { g: "people", d(g, o) { const k = Math.abs(Math.sin((o.t || 0) * 3)); const P = stand(); P.dy = -0.1 * k; P.arms = [[SH, [0.1, -0.36], [0.14, -0.5]], [SH, [-0.1, -0.36], [-0.14, -0.5]]]; P.legs = [[HIP, [0.08, 0.2], [-0.02, 0.3 + 0.1 * (1 - k)]], [HIP, [-0.06, 0.22], [-0.14, 0.3 + 0.12 * (1 - k)]]]; fig(g, o, P); } },
    cycle: { g: "people", d(g, o) { const a = (o.t || 0) * 5, far = mix(o.c, o.bg || "#fff", 0.42);
      bar(g, [[-0.26, 0.3], [-0.05, 0.3], [0.05, 0.02], [0.27, 0.3]], 0.03, far); bar(g, [[-0.05, 0.3], [-0.09, 0.0]], 0.03, far); bar(g, [[0.05, 0.02], [0.3, 0.02]], 0.03, far);
      [[-0.26, 0.3], [0.27, 0.3]].forEach((p) => { g.strokeStyle = o.c; g.lineWidth = 0.035; g.beginPath(); g.arc(p[0], p[1], 0.14, 0, TAU); g.stroke(); });
      const P = { head: [0.02, -0.34], neck: [0.0, -0.24], hip: [-0.1, 0.0], arms: [[[-0.03, -0.2], [0.14, -0.1], [0.3, 0.02]], [[-0.03, -0.2], [0.12, -0.08], [0.28, 0.03]]],
        legs: [[[-0.1, 0.0], [0.0 + 0.05 * Math.cos(a), 0.18], [-0.05 + 0.08 * Math.cos(a), 0.3 + 0.08 * Math.sin(a)]], [[-0.1, 0.0], [0.0 - 0.05 * Math.cos(a), 0.18], [-0.05 - 0.08 * Math.cos(a), 0.3 - 0.08 * Math.sin(a)]]] };
      fig(g, o, P); } },
    child: { g: "people", d(g, o) { const P = stand(); P.headR = 0.11; P.dy = 0.15; fig(g, o, P, 0.68); } },
    worker: { g: "people", d(g, o) { const P = stand(); P.hat = "hard"; P.arms[0] = [SH, [0.1, -0.1], [0.2, -0.02]]; fig(g, o, P); bar(g, [[0.2, -0.02], [0.2, 0.3]], 0.03, sec(o)); rr(g, 0.14, 0.3, 0.12, 0.05, 0.02, sec(o)); } },
    pair: { g: "people", d(g, o) { const far = mix(o.c, o.bg || "#fff", 0.6); g.save(); g.translate(0.12, 0.02); fig(g, { ...o, c: far }, stand(), 0.95); g.restore(); g.save(); g.translate(-0.12, 0); fig(g, o, stand()); g.restore(); } },
    elder: { g: "people", d(g, o) { const P = stand(); P.head = [0.05, -0.33]; P.neck = [0.04, -0.24]; P.hat = "cane"; P.arms[0] = [SH, [0.1, -0.08], [0.16, 0.0]]; fig(g, o, P); } },
    // ---------- objects (16) ----------
    bag: { g: "objects", d(g, o) { g.fillStyle = o.c; g.beginPath(); g.moveTo(-0.04, -0.4); g.lineTo(0.06, -0.4); g.lineTo(0.1, -0.3); g.quadraticCurveTo(0.42, -0.1, 0.36, 0.3); g.quadraticCurveTo(0.3, 0.44, 0, 0.44); g.quadraticCurveTo(-0.3, 0.44, -0.36, 0.3); g.quadraticCurveTo(-0.42, -0.1, -0.1, -0.3); g.closePath(); g.fill(); bar(g, [[-0.14, -0.36], [-0.04, -0.3]], 0.05, o.c); bar(g, [[0.16, -0.36], [0.06, -0.3]], 0.05, o.c); disc(g, 0.12, 0.1, 0.05, sec(o)); } },
    bin: { g: "objects", d(g, o) { rr(g, -0.26, -0.2, 0.52, 0.64, 0.04, o.c); rr(g, -0.32, -0.3, 0.64, 0.09, 0.045, o.c); rr(g, -0.1, -0.4, 0.2, 0.08, 0.04, o.c); [-0.12, 0, 0.12].forEach((x) => bar(g, [[x, -0.08], [x, 0.32]], 0.035, sec(o))); } },
    box: { g: "objects", d(g, o) { rr(g, -0.36, -0.22, 0.72, 0.6, 0.03, o.c); rr(g, -0.4, -0.34, 0.8, 0.16, 0.03, sec(o)); rr(g, -0.05, -0.34, 0.1, 0.72, 0.02, o.bg || "#fff"); } },
    bottle: { g: "objects", d(g, o) { rr(g, -0.07, -0.46, 0.14, 0.12, 0.03, sec(o)); g.fillStyle = o.c; g.beginPath(); g.moveTo(-0.07, -0.34); g.lineTo(0.07, -0.34); g.quadraticCurveTo(0.2, -0.2, 0.2, -0.05); g.lineTo(0.2, 0.4); g.quadraticCurveTo(0.2, 0.46, 0.14, 0.46); g.lineTo(-0.14, 0.46); g.quadraticCurveTo(-0.2, 0.46, -0.2, 0.4); g.lineTo(-0.2, -0.05); g.quadraticCurveTo(-0.2, -0.2, -0.07, -0.34); g.fill(); rr(g, -0.2, 0.05, 0.4, 0.16, 0.0, sec(o)); } },
    cup: { g: "objects", d(g, o) { g.fillStyle = o.c; g.beginPath(); g.moveTo(-0.28, -0.2); g.lineTo(0.22, -0.2); g.lineTo(0.16, 0.36); g.quadraticCurveTo(0.14, 0.42, 0.08, 0.42); g.lineTo(-0.14, 0.42); g.quadraticCurveTo(-0.2, 0.42, -0.22, 0.36); g.closePath(); g.fill(); g.strokeStyle = o.c; g.lineWidth = 0.06; g.beginPath(); g.arc(0.24, 0.06, 0.14, -Math.PI / 2, Math.PI / 2); g.stroke(); bar(g, [[-0.08, -0.4], [-0.04, -0.3]], 0.04, sec(o)); bar(g, [[0.06, -0.42], [0.1, -0.3]], 0.04, sec(o)); } },
    phone: { g: "objects", d(g, o) { rr(g, -0.2, -0.42, 0.4, 0.84, 0.07, o.c); rr(g, -0.15, -0.32, 0.3, 0.6, 0.02, sec(o)); disc(g, 0, 0.36, 0.03, sec(o)); } },
    book: { g: "objects", d(g, o) { rr(g, -0.34, -0.3, 0.68, 0.6, 0.03, o.c); rr(g, -0.3, -0.26, 0.6, 0.52, 0.02, sec(o)); rr(g, -0.03, -0.3, 0.06, 0.6, 0.0, o.c); [-0.14, -0.06, 0.02].forEach((y) => { bar(g, [[-0.24, y], [-0.09, y]], 0.025, o.c); bar(g, [[0.09, y], [0.24, y]], 0.025, o.c); }); } },
    house: { g: "objects", d(g, o) { poly(g, [[-0.46, -0.04], [0, -0.42], [0.46, -0.04]], o.c); rr(g, -0.34, -0.04, 0.68, 0.48, 0.02, o.c); rr(g, -0.08, 0.14, 0.16, 0.3, 0.02, sec(o)); rr(g, 0.1, 0.06, 0.14, 0.14, 0.02, sec(o)); } },
    building: { g: "objects", d(g, o) { rr(g, -0.28, -0.44, 0.56, 0.9, 0.02, o.c); for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) rr(g, -0.2 + i * 0.16, -0.36 + j * 0.15, 0.08, 0.09, 0.01, sec(o)); rr(g, -0.07, 0.3, 0.14, 0.16, 0.01, sec(o)); } },
    factory: { g: "objects", d(g, o) { rr(g, -0.46, 0.0, 0.92, 0.44, 0.02, o.c); poly(g, [[-0.46, 0.02], [-0.46, -0.2], [-0.2, -0.04], [-0.2, -0.2], [0.06, -0.04], [0.06, -0.2], [0.32, -0.04], [0.32, 0.02]], o.c); rr(g, -0.4, -0.44, 0.12, 0.3, 0.02, o.c); rr(g, 0.26, -0.3, 0.1, 0.3, 0.02, o.c); disc(g, -0.34, -0.5, 0.05, sec(o)); disc(g, -0.26, -0.56, 0.04, sec(o)); [-0.3, -0.1, 0.1, 0.3].forEach((x) => rr(g, x - 0.05, 0.12, 0.1, 0.12, 0.01, sec(o))); } },
    bed: { g: "objects", d(g, o) { rr(g, -0.44, -0.02, 0.88, 0.22, 0.04, o.c); rr(g, -0.44, -0.3, 0.1, 0.5, 0.03, o.c); rr(g, 0.34, -0.14, 0.1, 0.34, 0.03, o.c); rr(g, -0.42, 0.2, 0.08, 0.14, 0.02, o.c); rr(g, 0.34, 0.2, 0.08, 0.14, 0.02, o.c); rr(g, -0.3, -0.14, 0.2, 0.1, 0.04, sec(o)); } },
    chair: { g: "objects", d(g, o) { rr(g, -0.2, -0.44, 0.08, 0.5, 0.03, o.c); rr(g, -0.2, -0.44, 0.4, 0.07, 0.03, o.c); rr(g, -0.24, 0.0, 0.5, 0.08, 0.03, o.c); rr(g, -0.2, 0.06, 0.07, 0.38, 0.03, o.c); rr(g, 0.16, 0.06, 0.07, 0.38, 0.03, o.c); } },
    lamp: { g: "objects", d(g, o) { poly(g, [[-0.3, -0.06], [-0.12, -0.44], [0.12, -0.44], [0.3, -0.06]], o.c); rr(g, -0.04, -0.06, 0.08, 0.42, 0.02, o.c); rr(g, -0.22, 0.36, 0.44, 0.08, 0.04, o.c); disc(g, 0, 0.02, 0.07, sec(o)); } },
    coin: { g: "objects", d(g, o) { disc(g, 0, 0, 0.44, o.c); disc(g, 0, 0, 0.33, sec(o)); disc(g, 0, 0, 0.22, o.c); } },
    clock: { g: "objects", d(g, o) { disc(g, 0, 0, 0.44, o.c); disc(g, 0, 0, 0.37, sec(o)); const a = -Math.PI / 2 + (o.t || 0) * 0.9; bar(g, [[0, 0], [Math.cos(a) * 0.25, Math.sin(a) * 0.25]], 0.05, o.c); bar(g, [[0, 0], [Math.cos(a / 12 + 0.6) * 0.17, Math.sin(a / 12 + 0.6) * 0.17]], 0.05, o.c); disc(g, 0, 0, 0.04, o.c); } },
    letter: { g: "objects", d(g, o) { rr(g, -0.44, -0.3, 0.88, 0.6, 0.04, o.c); poly(g, [[-0.4, -0.26], [0.4, -0.26], [0, 0.06]], sec(o)); rr(g, 0.22, -0.22, 0.14, 0.16, 0.02, sec(o)); } },
    // ---------- transport (7) ----------
    truck: { g: "transport", d(g, o) { rr(g, -0.48, -0.26, 0.6, 0.42, 0.04, o.c); rr(g, 0.14, -0.14, 0.32, 0.3, [0.03, 0.1, 0.03, 0.03], o.c); rr(g, 0.2, -0.1, 0.18, 0.13, [0.02, 0.06, 0.02, 0.02], sec(o)); rr(g, -0.5, 0.16, 1.0, 0.08, 0.03, o.c); [-0.3, 0.06, 0.32].forEach((x) => { disc(g, x, 0.28, 0.1, o.c); disc(g, x, 0.28, 0.045, sec(o)); }); } },
    car: { g: "transport", d(g, o) { rr(g, -0.46, 0.0, 0.92, 0.22, 0.06, o.c); poly(g, [[-0.26, 0.02], [-0.14, -0.2], [0.18, -0.2], [0.32, 0.02]], o.c); rr(g, -0.1, -0.15, 0.22, 0.13, 0.02, sec(o)); [-0.26, 0.26].forEach((x) => { disc(g, x, 0.24, 0.1, o.c); disc(g, x, 0.24, 0.045, sec(o)); }); } },
    bus: { g: "transport", d(g, o) { rr(g, -0.48, -0.3, 0.96, 0.52, 0.06, o.c); [-0.38, -0.2, -0.02, 0.16].forEach((x) => rr(g, x, -0.22, 0.14, 0.16, 0.02, sec(o))); rr(g, 0.34, -0.22, 0.1, 0.3, 0.02, sec(o)); [-0.28, 0.28].forEach((x) => { disc(g, x, 0.26, 0.1, o.c); disc(g, x, 0.26, 0.045, sec(o)); }); } },
    train: { g: "transport", d(g, o) { rr(g, -0.48, -0.26, 0.6, 0.44, 0.05, o.c); rr(g, 0.14, -0.26, 0.34, 0.44, [0.05, 0.18, 0.05, 0.05], o.c); [-0.38, -0.2, -0.02].forEach((x) => rr(g, x, -0.18, 0.12, 0.14, 0.02, sec(o))); rr(g, 0.2, -0.18, 0.18, 0.14, [0.02, 0.08, 0.02, 0.02], sec(o)); rr(g, -0.5, 0.2, 1.0, 0.06, 0.03, o.c); [-0.32, -0.08, 0.3].forEach((x) => disc(g, x, 0.3, 0.07, o.c)); } },
    plane: { g: "transport", d(g, o) { rr(g, -0.46, -0.08, 0.9, 0.16, 0.08, o.c); poly(g, [[-0.42, -0.04], [-0.34, -0.3], [-0.18, -0.3], [-0.1, -0.04]], o.c); poly(g, [[-0.08, 0.02], [-0.26, 0.3], [-0.12, 0.3], [0.14, 0.02]], o.c); poly(g, [[-0.08, -0.02], [-0.22, -0.26], [-0.1, -0.26], [0.12, -0.02]], sec(o)); [-0.2, -0.08, 0.04, 0.16].forEach((x) => disc(g, x, -0.02, 0.025, sec(o))); } },
    boat: { g: "transport", d(g, o) { poly(g, [[-0.46, 0.1], [0.46, 0.1], [0.3, 0.34], [-0.3, 0.34]], o.c); rr(g, -0.02, -0.44, 0.04, 0.54, 0.02, o.c); poly(g, [[0.03, -0.42], [0.36, 0.06], [0.03, 0.06]], sec(o)); poly(g, [[-0.03, -0.3], [-0.3, 0.06], [-0.03, 0.06]], o.c); } },
    bike: { g: "transport", d(g, o) { [[-0.26, 0.2], [0.26, 0.2]].forEach((p) => { g.strokeStyle = o.c; g.lineWidth = 0.045; g.beginPath(); g.arc(p[0], p[1], 0.18, 0, TAU); g.stroke(); }); bar(g, [[-0.26, 0.2], [-0.04, 0.2], [0.06, -0.12], [0.26, 0.2]], 0.04, o.c); bar(g, [[-0.04, 0.2], [-0.1, -0.12], [0.06, -0.12]], 0.04, o.c); bar(g, [[-0.16, -0.14], [-0.04, -0.14]], 0.05, o.c); bar(g, [[0.2, -0.16], [0.26, 0.2]], 0.04, o.c); bar(g, [[0.12, -0.18], [0.3, -0.18]], 0.05, o.c); } },
    // ---------- nature (10) ----------
    tree: { g: "nature", d(g, o) { rr(g, -0.05, 0.1, 0.1, 0.36, 0.03, sec(o)); disc(g, 0, -0.16, 0.3, o.c); disc(g, -0.2, 0.02, 0.2, o.c); disc(g, 0.2, 0.02, 0.2, o.c); } },
    leaf: { g: "nature", d(g, o) { g.fillStyle = o.c; g.beginPath(); g.moveTo(-0.3, 0.34); g.quadraticCurveTo(-0.44, -0.2, 0.1, -0.4); g.quadraticCurveTo(0.44, -0.4, 0.34, -0.1); g.quadraticCurveTo(0.26, 0.3, -0.3, 0.34); g.fill(); bar(g, [[-0.3, 0.34], [0.14, -0.14]], 0.035, sec(o)); } },
    sun: { g: "nature", d(g, o) { disc(g, 0, 0, 0.22, o.c); for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + (o.t || 0) * 0.3; bar(g, [[Math.cos(a) * 0.3, Math.sin(a) * 0.3], [Math.cos(a) * 0.44, Math.sin(a) * 0.44]], 0.06, o.c); } } },
    cloud: { g: "nature", d(g, o) { disc(g, -0.16, 0.06, 0.2, o.c); disc(g, 0.08, -0.06, 0.26, o.c); disc(g, 0.26, 0.1, 0.17, o.c); rr(g, -0.3, 0.06, 0.72, 0.2, 0.1, o.c); } },
    rain: { g: "nature", d(g, o) { disc(g, -0.14, -0.2, 0.17, o.c); disc(g, 0.06, -0.3, 0.22, o.c); disc(g, 0.22, -0.16, 0.14, o.c); rr(g, -0.28, -0.2, 0.62, 0.18, 0.09, o.c); const p = ((o.t || 0) * 0.8) % 1; [-0.18, 0.0, 0.18].forEach((x, i) => { const y = 0.1 + ((p + i * 0.33) % 1) * 0.3; bar(g, [[x, y], [x - 0.04, y + 0.1]], 0.045, sec(o)); }); } },
    drop: { g: "nature", d(g, o) { g.fillStyle = o.c; g.beginPath(); g.moveTo(0, -0.44); g.quadraticCurveTo(0.34, -0.02, 0.3, 0.16); g.arc(0, 0.16, 0.3, 0, Math.PI); g.quadraticCurveTo(-0.34, -0.02, 0, -0.44); g.fill(); disc(g, -0.12, 0.18, 0.06, sec(o)); } },
    mountain: { g: "nature", d(g, o) { poly(g, [[-0.5, 0.4], [-0.16, -0.3], [0.1, 0.1], [0.24, -0.1], [0.5, 0.4]], o.c); poly(g, [[-0.16, -0.3], [-0.06, -0.1], [-0.26, -0.1]], sec(o)); poly(g, [[0.24, -0.1], [0.3, 0.02], [0.18, 0.02]], sec(o)); } },
    fish: { g: "nature", d(g, o) { g.fillStyle = o.c; g.beginPath(); g.ellipse(-0.04, 0, 0.3, 0.17, 0, 0, TAU); g.fill(); poly(g, [[0.2, 0], [0.42, -0.2], [0.42, 0.2]], o.c); disc(g, -0.2, -0.04, 0.035, sec(o)); poly(g, [[-0.06, -0.14], [0.06, -0.3], [0.12, -0.12]], sec(o)); } },
    bird: { g: "nature", d(g, o) { const f = Math.sin((o.t || 0) * 6) * 0.08; g.fillStyle = o.c; g.beginPath(); g.ellipse(0, 0.04, 0.24, 0.12, 0, 0, TAU); g.fill(); disc(g, 0.22, -0.06, 0.09, o.c); poly(g, [[0.3, -0.06], [0.42, -0.02], [0.3, 0.0]], sec(o)); poly(g, [[-0.08, 0.0], [0.12, -0.02], [0.02, -0.3 - f]], o.c); poly(g, [[-0.22, 0.04], [-0.44, -0.04], [-0.42, 0.12]], o.c); } },
    flower: { g: "nature", d(g, o) { rr(g, -0.03, 0.0, 0.06, 0.46, 0.03, sec(o)); for (let k = 0; k < 6; k++) { const a = k * TAU / 6; disc(g, Math.cos(a) * 0.17, -0.2 + Math.sin(a) * 0.17, 0.11, o.c); } disc(g, 0, -0.2, 0.09, sec(o)); } },
    // ---------- tools (6) ----------
    hammer: { g: "tools", d(g, o) { g.save(); g.rotate(-0.6); rr(g, -0.04, -0.2, 0.08, 0.64, 0.04, sec(o)); rr(g, -0.26, -0.36, 0.52, 0.2, 0.04, o.c); g.restore(); } },
    wrench: { g: "tools", d(g, o) { g.save(); g.rotate(0.7); rr(g, -0.05, -0.1, 0.1, 0.52, 0.05, o.c); disc(g, 0, -0.22, 0.17, o.c); g.fillStyle = o.bg || "#fff"; g.beginPath(); g.rect(-0.06, -0.44, 0.12, 0.2); g.fill(); g.restore(); } },
    gear: { g: "tools", d(g, o) { const a0 = (o.t || 0) * 0.8; for (let k = 0; k < 8; k++) { const a = a0 + k * TAU / 8; g.save(); g.translate(Math.cos(a) * 0.33, Math.sin(a) * 0.33); g.rotate(a); rr(g, -0.08, -0.07, 0.16, 0.14, 0.03, o.c); g.restore(); } disc(g, 0, 0, 0.3, o.c); disc(g, 0, 0, 0.12, sec(o)); } },
    shovel: { g: "tools", d(g, o) { g.save(); g.rotate(0.4); rr(g, -0.035, -0.46, 0.07, 0.56, 0.035, sec(o)); rr(g, -0.12, -0.5, 0.24, 0.06, 0.03, sec(o)); g.fillStyle = o.c; g.beginPath(); g.moveTo(-0.16, 0.08); g.lineTo(0.16, 0.08); g.lineTo(0.14, 0.36); g.quadraticCurveTo(0, 0.5, -0.14, 0.36); g.closePath(); g.fill(); g.restore(); } },
    scissors: { g: "tools", d(g, o) { g.strokeStyle = o.c; g.lineWidth = 0.06; [[-0.14, 0.26], [0.14, 0.26]].forEach((p) => { g.beginPath(); g.arc(p[0], p[1], 0.12, 0, TAU); g.stroke(); }); bar(g, [[-0.08, 0.16], [0.18, -0.44]], 0.07, o.c); bar(g, [[0.08, 0.16], [-0.18, -0.44]], 0.07, o.c); disc(g, 0, -0.02, 0.035, sec(o)); } },
    pencil: { g: "tools", d(g, o) { g.save(); g.rotate(-0.75); rr(g, -0.07, -0.44, 0.14, 0.64, 0.02, o.c); rr(g, -0.07, -0.44, 0.14, 0.1, 0.02, sec(o)); poly(g, [[-0.07, 0.2], [0.07, 0.2], [0, 0.4]], sec(o)); poly(g, [[-0.025, 0.33], [0.025, 0.33], [0, 0.4]], o.c); g.restore(); } },
    // ---------- symbols (10) ----------
    check: { g: "symbols", d(g, o) { bar(g, [[-0.3, 0.02], [-0.08, 0.26], [0.34, -0.26]], 0.12, o.c); } },
    cross: { g: "symbols", d(g, o) { bar(g, [[-0.26, -0.26], [0.26, 0.26]], 0.12, o.c); bar(g, [[0.26, -0.26], [-0.26, 0.26]], 0.12, o.c); } },
    arrow: { g: "symbols", d(g, o) { bar(g, [[-0.4, 0], [0.3, 0]], 0.11, o.c); bar(g, [[0.08, -0.24], [0.36, 0], [0.08, 0.24]], 0.11, o.c); } },
    star: { g: "symbols", d(g, o) { const pts = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 0.2 : 0.46; pts.push([Math.cos(a) * r, Math.sin(a) * r]); } poly(g, pts, o.c); } },
    heart: { g: "symbols", d(g, o) { const k = 1 + 0.04 * Math.sin((o.t || 0) * 4); g.save(); g.scale(k, k); g.fillStyle = o.c; g.beginPath(); g.moveTo(0, 0.4); g.bezierCurveTo(-0.6, 0.0, -0.3, -0.5, 0, -0.2); g.bezierCurveTo(0.3, -0.5, 0.6, 0.0, 0, 0.4); g.fill(); g.restore(); } },
    plus: { g: "symbols", d(g, o) { bar(g, [[-0.32, 0], [0.32, 0]], 0.14, o.c); bar(g, [[0, -0.32], [0, 0.32]], 0.14, o.c); } },
    question: { g: "symbols", d(g, o) { g.strokeStyle = o.c; g.lineWidth = 0.11; g.lineCap = "round"; g.beginPath(); g.arc(0, -0.16, 0.2, Math.PI * 1.05, Math.PI * 2.25); g.stroke(); bar(g, [[0.09, 0.0], [0, 0.1], [0, 0.2]], 0.11, o.c); disc(g, 0, 0.4, 0.07, o.c); } },
    recycle: { g: "symbols", d(g, o) { g.strokeStyle = o.c; g.lineWidth = 0.09; g.lineCap = "round"; for (let k = 0; k < 3; k++) { const a = k * TAU / 3 - Math.PI / 2; g.beginPath(); g.arc(0, 0, 0.32, a + 0.35, a + 1.6); g.stroke(); const e = a + 1.6; g.save(); g.translate(Math.cos(e) * 0.32, Math.sin(e) * 0.32); g.rotate(e + Math.PI / 2); poly(g, [[-0.11, -0.02], [0.11, -0.02], [0, 0.16]], o.c); g.restore(); } } },
    warning: { g: "symbols", d(g, o) { poly(g, [[0, -0.44], [0.48, 0.38], [-0.48, 0.38]], o.c); bar(g, [[0, -0.12], [0, 0.14]], 0.09, sec(o)); disc(g, 0, 0.27, 0.05, sec(o)); } },
    pin: { g: "symbols", d(g, o) { g.fillStyle = o.c; g.beginPath(); g.arc(0, -0.14, 0.26, Math.PI * 0.85, Math.PI * 2.15); g.lineTo(0, 0.44); g.closePath(); g.fill(); disc(g, 0, -0.14, 0.1, sec(o)); } },
  };

  // draw one pictogram: centre (x, y), box height u
  function picto(ctx, name, x, y, u, o) {
    const P = PICTOS[name]; if (!P) return false;
    ctx.save(); ctx.translate(x, y); ctx.scale(u, u); ctx.lineCap = "round"; ctx.lineJoin = "round"; P.d(ctx, o || {}); ctx.restore();
    return true;
  }
  K.PICTOS = PICTOS; K.picto = picto; K.GROUPS = ["people", "objects", "transport", "nature", "tools", "symbols"];
})(window.PG = window.PG || {});
// genhaha:b9906f21b23c
