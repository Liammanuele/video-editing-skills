// pg-kit.js — pictogram-motion player: reads PG_SCENE (data only) and paints one 1080×1920 canvas as a PURE FUNCTION of time.
//   PG.boot(tl, SCENE)  validate (pg-validate.js) → red error card, or expand + build. Used by index.html (local) and page.html (MCP).
//   PG.build(tl, S)     S = expanded scene (shots array in <section data-shot> order).
// One shot = one card: grid pattern in one hue (rows jump a quarter cell per beat) → sun-disc stage → pictograms (scene type) → title/sub →
// HUD (index, tick bar, tag chip) → source line → subtitle band. The cut into a shot is a grid transition (rows / cols / push / iris / quarter / cut);
// pictograms arrive with the shot's motion (pop / bands / slide / rise / cascade / cut). Layout zones keep text inside y 250–1520.
(function (K) {
  "use strict";
  const { W, H, TAU, CELL, clamp, lerp, eo, eio, cub, back, mix, lum, CREAM, INK, PALETTES, TH, FONT_TITLE, FONT_THAI, FONT_MONO, fitText, wrapFit, pattern, disc, rrect, ring, bar, picto, PICTOS } = K;
  const STAGE = { x: 540, y: 1000, r: 330, top: 670, bottom: 1330 }, HUD_Y = 290, TITLE_Y = 372, SRC_Y = 1352, CAP = { top: 1385, h: 100 };
  const TD = 0.34, SWEEP_T = 3.0;
  const TYPE_LABEL = { title: "TITLE", count: "COUNT", compare: "COMPARE", flow: "ROUTE", grid: "GRID", timeline: "TIMELINE", beforeafter: "BEFORE / AFTER", number: "NUMBER", wall: "WALL" };

  function lookups() {
    const C = window.CAPTIONS || [], TT = window.TTS_TIMING || {};
    return { CAP: C, TT };
  }

  function build(tl, S) {
    const stage = document.getElementById("stage");
    const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c; };
    const cv = mk(); cv.id = "pg-canvas"; stage.appendChild(cv);
    const out = cv.getContext("2d"), FG = mk(), fg = FG.getContext("2d"), BA = mk(), ga = BA.getContext("2d"), BB = mk(), gb = BB.getContext("2d");
    const vars = (() => { try { return window.__hyperframes?.getVariables?.() || {}; } catch { return {}; } })();
    const M = lookups(), PAL = PALETTES[S.palette] || PALETTES.festival, PALID = PALETTES[S.palette] ? S.palette : "festival";
    const BPM = Number(S.bpm) || 96, BEAT = 60 / BPM, SEED = S.seed ?? 100;

    // ---- shot spans from <section data-shot> (tts.mjs / the platform retime them); a shot ends where the next starts ----
    const secs = {};
    document.querySelectorAll("section[data-shot]").forEach((s) => { const t0 = parseFloat(s.dataset.start); secs[s.dataset.shot] = [t0, t0 + parseFloat(s.dataset.duration)]; });
    let T0 = 0;
    const SH = S.shots.map((sh, i) => { const r = secs[sh.id], o = { ...sh, i, t0: r ? r[0] : T0, t1: r ? r[1] : T0 + (sh.dur ?? 4) }; T0 = o.t1; return o; });
    SH.forEach((sh, i) => { if (SH[i + 1]) sh.t1 = SH[i + 1].t0; sh.dur = Math.max(0.5, sh.t1 - sh.t0); });
    const TOTAL = parseFloat(document.getElementById("root").dataset.duration) || T0;
    if (SH.length) { const last = SH[SH.length - 1]; last.t1 = Math.max(last.t1, TOTAL); last.dur = last.t1 - last.t0; }
    const HUE_NAMES = PAL.hues.map((h) => h.n);
    SH.forEach((sh, i) => {
      const h = sh.hue == null ? i % 5 : typeof sh.hue === "number" ? ((sh.hue % 5) + 5) % 5 : Math.max(0, HUE_NAMES.indexOf(sh.hue));
      sh.hueIdx = h; sh.T = PAL.hues[h].t; sh.light = lum(sh.T[2]) > 0.5;
      // type is always cream: the pattern under type runs darkened (low contrast); a light hue only changes the disc tone (pictograms stay ink on it)
      sh.fg = CREAM; sh.discC = sh.light || lum(sh.T[2]) < 0.1 ? sh.T[3] : sh.T[2]; sh.pictoC = lum(sh.discC) < 0.16 ? CREAM : INK; sh.motionK = sh.motion || S.motion || "pop"; sh.transK = i === 0 ? "cut" : sh.transition || S.transition || "rows";
      sh.type = sh.type || "title";
    });
    const col = (sh, c, def) => ({ ink: INK, cream: CREAM, dark: sh.T[0], deep: sh.T[1], base: sh.T[2], light: sh.T[3], pale: sh.T[4], accent: sh.T[0] }[c] || def);

    // ---- motion placement for item i of n: progress k, offsets, scale, alpha ----
    function place(sh, lt, i, n) {
      const m = sh.motionK;
      if (m === "cut" || m === "bands") return { k: 1, dx: 0, dy: 0, sc: 1, a: 1 };
      const stag = m === "cascade" ? Math.min(0.2, 1.4 / Math.max(1, n)) : Math.min(0.06, 0.5 / Math.max(1, n));
      const d = 0.12 + i * stag, k = clamp((lt - d) / (m === "cascade" ? 0.35 : 0.45));
      if (m === "pop") return { k, dx: 0, dy: 0, sc: back(k), a: clamp(k * 4) };
      if (m === "cascade") return { k, dx: 0, dy: (1 - eo(k)) * 40, sc: 0.6 + 0.4 * eo(k), a: eo(k) };
      if (m === "slide") return { k, dx: (1 - eo(k)) * (i % 2 ? 1 : -1) * 700, dy: 0, sc: 1, a: 1 };
      return { k, dx: 0, dy: (1 - eo(k)) * 260, sc: 1, a: eo(k) }; // rise
    }
    // one pictogram through the motion into the figure buffer; opts.c = colour name
    function pic(sh, lt, name, x, y, u, i, n, opts = {}) {
      const p = place(sh, lt, i, n); if (p.a <= 0.01) return;
      fg.save(); fg.globalAlpha = p.a; fg.translate(p.dx, p.dy);
      picto(fg, name, x, y, u * p.sc, { c: col(sh, opts.c, sh.pictoC), c2: opts.c2 ? col(sh, opts.c2) : undefined, bg: sh.discC, t: lt + i * 0.37 });
      fg.restore();
    }
    const text = (ctx, s, x, y, font, color, align = "left", alpha = 1) => { ctx.save(); ctx.globalAlpha = alpha; ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillText(s, x, y); ctx.restore(); };
    const labelFont = (s) => (TH.test(s) ? FONT_THAI : FONT_TITLE);
    const fmt = (v) => Number.isInteger(v) ? String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ",") : String(Math.round(v * 10) / 10);
    const countUp = (v, lt, d = 0.9) => { const k = eo((lt - 0.2) / d); return Number.isInteger(v) ? Math.round(v * k) : Math.round(v * k * 10) / 10; };
    const gridFit = (n, boxW, boxH, maxU, aspect = 1.08) => { let cols = Math.max(1, Math.ceil(Math.sqrt(n * (boxW / boxH) * aspect))); cols = Math.min(n, cols); const rows = Math.ceil(n / cols); const cell = Math.min(boxW / cols, boxH / rows, maxU); return { cols, rows, cell }; };
    const wrapLabel = (ctx, s, maxW, size, min, lines, x, y, color, align = "center") => { const r = wrapFit(ctx, String(s), labelFont(s), maxW, size, min, lines) || { size: min, lines: [String(s)] }; const lh = r.size * (TH.test(s) ? 1.28 : 1.1); r.lines.forEach((l, j) => text(ctx, l, x, y + j * lh, labelFont(l)(r.size), color, align)); return r.lines.length * lh; };

    // ---------- scene types (draw pictograms into fg, text into ctx) ----------
    const SCENES = {
      title(ctx, sh, lt) { if (sh.picto) pic(sh, lt, sh.picto, STAGE.x, STAGE.y, Math.min(440, sh.size || 440), 0, 1, { c: sh.c }); },
      count(ctx, sh, lt) {
        const n = Math.max(1, Math.min(60, Math.round(sh.n ?? sh.count ?? 10))), G = gridFit(n, 860, 500, 190);
        const x0 = 540 - (G.cols - 1) * G.cell / 2, y0 = 980 - (G.rows - 1) * G.cell / 2;
        for (let i = 0; i < n; i++) pic(sh, lt, sh.picto || "person", x0 + (i % G.cols) * G.cell, y0 + Math.floor(i / G.cols) * G.cell, G.cell * 0.8, i, n, { c: sh.c });
        const shown = sh.value != null ? sh.value : n, s = fmt(countUp(shown, lt)) + (sh.unit ? " " + sh.unit : ""), k = eo((lt - 0.15) / 0.4);
        ctx.save(); ctx.font = FONT_THAI(44); const tw = ctx.measureText(s).width + 56; rrect(ctx, 540 - tw / 2, 1262 + (1 - k) * 30, tw, 66, 33, sh.fg); ctx.globalAlpha = k;
        text(ctx, s, 540, 1295 + (1 - k) * 30, FONT_THAI(44), sh.T[0], "center"); ctx.restore();
      },
      compare(ctx, sh, lt) {
        const items = (sh.items || []).slice(0, 4), n = items.length, max = Math.max(...items.map((it) => Number(it.value) || 0), 1e-9), colW = 900 / n;
        items.forEach((it, i) => {
          const cx = 90 + colW * (i + 0.5), rows = Math.max(1, Math.round((Number(it.value) || 0) / max * 5)), u = Math.min(104, colW * 0.6), base = 1180;
          for (let r = 0; r < rows; r++) pic(sh, lt, it.picto || sh.picto || "person", cx, base - u / 2 - r * (u * 0.98), u * 0.92, i * 5 + r, n * 5, { c: it.c || sh.c });
          const v = fmt(countUp(Number(it.value) || 0, lt)) + (it.unit || sh.unit ? " " + (it.unit || sh.unit) : "");
          text(ctx, v, cx, 1232, labelFont(v)(Math.min(56, colW * 0.24)), sh.fg, "center", eo((lt - 0.3) / 0.5));
          wrapLabel(ctx, it.label || "", colW - 24, 34, 24, 2, cx, 1286, sh.fg);
        });
        bar(ctx, [[110, 1190], [970, 1190]], 6, sh.fg);
      },
      flow(ctx, sh, lt) {
        const nodes = (sh.nodes || []).slice(0, 5), n = nodes.length, x0 = 150, x1 = 930, dx = n > 1 ? (x1 - x0) / (n - 1) : 0, ny = 1010, u = Math.min(170, dx * 0.62 || 170);
        const prog = clamp((lt - 0.4) / Math.max(0.8, sh.dur - 1.2)) * (n - 1);
        for (let i = 0; i < n - 1; i++) {
          const xa = x0 + i * dx + u * 0.42, xb = x0 + (i + 1) * dx - u * 0.42, done = clamp(prog - i);
          ctx.save(); ctx.strokeStyle = sh.fg; ctx.lineCap = "round"; ctx.lineWidth = 10; ctx.globalAlpha = 0.28; ctx.setLineDash([4, 26]); ctx.lineDashOffset = -lt * 80; ctx.beginPath(); ctx.moveTo(xa, ny); ctx.lineTo(xb, ny); ctx.stroke();
          ctx.setLineDash([]); ctx.globalAlpha = 1; if (done > 0) { ctx.beginPath(); ctx.moveTo(xa, ny); ctx.lineTo(lerp(xa, xb, done), ny); ctx.stroke(); } ctx.restore();
        }
        nodes.forEach((nd, i) => {
          const cx = x0 + i * dx, here = Math.abs(prog - i) < 0.5 || (i === n - 1 && prog >= n - 1.5);
          if (here) disc(ctx, cx, ny, u * 0.62, sh.light ? sh.T[2] : sh.T[3]);
          pic(sh, lt, nd.picto || "box", cx, ny, u * 0.78, i, n, { c: nd.c || sh.c });
          wrapLabel(ctx, nd.label || "", dx ? dx - 10 : 400, 32, 24, 2, cx, ny + u * 0.62 + 36, sh.fg);
        });
        if (sh.token && n > 1) { const tx = x0 + prog * dx, ty = ny - u * 0.62 - 50 - 8 * Math.sin(lt * 7); pic(sh, lt, sh.token, tx, ty, 86, 0, 1, { c: sh.tokenC || "cream" }); }
      },
      grid(ctx, sh, lt) {
        const total = Math.max(1, Math.min(100, Math.round(sh.total || 10))), cols = total <= 12 ? Math.min(total, 5) : 10, rows = Math.ceil(total / cols);
        const cell = Math.min(880 / cols, 540 / rows, 170), x0 = 540 - (cols - 1) * cell / 2, y0 = 960 - (rows - 1) * cell / 2;
        const groups = (sh.groups || []).slice(0, 5), GC = ["ink", "cream", "dark", "pale", "light"], owner = [];
        let acc = 0; groups.forEach((gp, gi) => { const m = Math.max(0, Math.round(gp.n || 0)); for (let j = 0; j < m && acc < total; j++) owner[acc++] = gi; });
        const restC = groups.length ? (sh.restC || "pale") : (sh.c || "ink");
        for (let i = 0; i < total; i++) { const gi = owner[i]; const c = gi == null ? restC : (groups[gi].c || GC[gi % GC.length]); pic(sh, lt, (gi != null && groups[gi].picto) || sh.picto || "person", x0 + (i % cols) * cell, y0 + Math.floor(i / cols) * cell, cell * 0.78, i, total, { c }); }
        if (groups.length) {
          const ly = Math.min(1300, y0 + (rows - 1) * cell + cell * 0.5 + 56), k = eo((lt - 0.5) / 0.5); ctx.save(); ctx.globalAlpha = k;
          let lx = 80; const parts = groups.map((gp, gi) => ({ c: col(sh, gp.c || GC[gi % GC.length], INK), s: `${fmt(gp.n)} ${gp.label || ""}`.trim() }));
          if (sh.restLabel) parts.push({ c: col(sh, restC, sh.T[4]), s: `${total - acc} ${sh.restLabel}` });
          ctx.font = FONT_THAI(34); const widths = parts.map((p) => ctx.measureText(p.s).width + 58), tot = widths.reduce((a, b) => a + b, 0) + (parts.length - 1) * 26;
          lx = Math.max(60, 540 - tot / 2);
          parts.forEach((p, i) => { disc(ctx, lx + 14, Math.min(ly, 1300), 14, p.c); text(ctx, p.s, lx + 40, Math.min(ly, 1300), FONT_THAI(34), sh.fg); lx += widths[i] + 26; });
          ctx.restore();
        }
      },
      timeline(ctx, sh, lt) {
        const steps = (sh.steps || []).slice(0, 6), n = steps.length, x0 = 130, x1 = 950, dx = n > 1 ? (x1 - x0) / (n - 1) : 0, ly = 1080, u = Math.min(150, dx * 0.7 || 150);
        const prog = clamp((lt - 0.3) / Math.max(0.8, sh.dur - 1.0)) * (n - 1);
        ctx.save(); ctx.lineCap = "round"; ctx.strokeStyle = sh.fg; ctx.lineWidth = 8; ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.moveTo(x0, ly); ctx.lineTo(x1, ly); ctx.stroke();
        ctx.globalAlpha = 1; ctx.beginPath(); ctx.moveTo(x0, ly); ctx.lineTo(x0 + prog * dx, ly); ctx.stroke(); ctx.restore();
        steps.forEach((st, i) => {
          const cx = x0 + i * dx, reached = prog >= i - 0.02, now = Math.abs(prog - i) < 0.5 || (i === n - 1 && prog > n - 1.5);
          disc(ctx, cx, ly, now ? 22 : 14, sh.fg); if (!reached) disc(ctx, cx, ly, 8, sh.T[1]);
          if (now) disc(ctx, cx, ly - 60 - u * 0.5, u * 0.62, sh.light ? sh.T[2] : sh.T[3]);
          pic(sh, lt, st.picto || "pin", cx, ly - 60 - u * 0.5, u * 0.8, i, n, { c: st.c || sh.c });
          if (st.time) { const ts = String(st.time); text(ctx, ts, cx, ly + 44, TH.test(ts) ? FONT_THAI(26, 600) : FONT_MONO(24), sh.fg, "center", 0.85); }
          wrapLabel(ctx, st.label || "", dx ? dx - 8 : 400, 30, 22, 2, cx, ly + (st.time ? 90 : 56), sh.fg);
        });
      },
      beforeafter(ctx, sh, lt) {
        const sides = [sh.before || {}, sh.after || {}], names = [sh.before?.title || "ก่อน", sh.after?.title || "หลัง"];
        sides.forEach((sd, s) => {
          const cx = s ? 810 : 270, k = s ? eo((lt - 0.5) / 0.5) : 1, n = Math.max(1, Math.min(16, Math.round(sd.n ?? 1))), G = gridFit(n, 380, 400, 150);
          ctx.save(); ctx.globalAlpha = k;
          ctx.font = FONT_THAI(34); const tw = ctx.measureText(names[s]).width + 48; rrect(ctx, cx - tw / 2, 700, tw, 58, 29, sh.fg); text(ctx, names[s], cx, 729, FONT_THAI(34), sh.T[0], "center");
          ctx.restore();
          const x0 = cx - (G.cols - 1) * G.cell / 2, y0 = 1010 - (G.rows - 1) * G.cell / 2;
          for (let i = 0; i < n; i++) pic(sh, lt, sd.picto || sh.picto || "person", x0 + (i % G.cols) * G.cell, y0 + Math.floor(i / G.cols) * G.cell, G.cell * 0.78, i + s * 20, n + 20, { c: sd.c || sh.c });
          if (sd.label || sd.value != null) { const v = sd.value != null ? fmt(countUp(sd.value, lt)) + (sd.unit ? " " + sd.unit : "") : ""; text(ctx, v, cx, 1252, labelFont(v)(52), sh.fg, "center", k); wrapLabel(ctx, sd.label || "", 420, 32, 24, 1, cx, 1302, sh.fg); }
        });
        rrect(ctx, 534, 690, 12, 640, 6, sh.fg);
      },
      number(ctx, sh, lt) {
        const v = fmt(countUp(Number(sh.value) || 0, lt, 1.1)), hasP = !!sh.picto, cx = hasP ? 380 : 540, maxW = hasP ? 600 : 940;
        ctx.save(); const vs = fitText(ctx, v, FONT_TITLE, maxW, 280, 120); text(ctx, v, cx, 980, FONT_TITLE(vs), sh.fg, "center");
        if (sh.unit) text(ctx, sh.unit, cx, 980 + vs * 0.62, FONT_THAI(Math.min(64, vs * 0.26)), sh.fg, "center", 0.9); ctx.restore();
        if (hasP) pic(sh, lt, sh.picto, 820, 990, 300, 0, 1, { c: sh.c });
        if (sh.label) wrapLabel(ctx, sh.label, 900, 40, 28, 2, 540, 1262, sh.fg);
      },
      wall(ctx, sh, lt) {
        const list = (sh.pictos || []).slice(0, 16), n = list.length || 1, G = gridFit(n, 860, 560, 220);
        const x0 = 540 - (G.cols - 1) * G.cell / 2, y0 = 1000 - (G.rows - 1) * G.cell / 2, turn = clamp((lt - sh.dur * 0.62) / 0.5);
        list.forEach((nm, i) => { const c = turn > i / n ? (sh.c2 || "cream") : (sh.c || "ink"); pic(sh, lt, nm, x0 + (i % G.cols) * G.cell, y0 + Math.floor(i / G.cols) * G.cell, G.cell * 0.72, i, n, { c }); });
      },
    };

    // ---------- card chrome ----------
    function drawType(ctx, sh, lt) {
      if (!sh.title) return;
      const isTH = TH.test(sh.title), font = isTH ? (s) => FONT_THAI(s, 700) : FONT_TITLE;
      try { ctx.letterSpacing = isTH ? "-1px" : "-5px"; } catch (e) {}
      // one line first (shrinking to 96 px), then two lines: Thai word segmentation can split compounds, so a single line is preferred
      const r = wrapFit(ctx, sh.title, font, 956, isTH ? 132 : 200, 96, 1) || wrapFit(ctx, sh.title, font, 956, isTH ? 132 : 200, 72, 2) || { size: 72, lines: [sh.title] };
      const lh = r.size * (isTH ? 1.26 : 0.98), e1 = eo(lt / 0.32);
      let y = TITLE_Y + r.size * 0.55;
      ctx.save(); ctx.beginPath(); ctx.rect(0, TITLE_Y - r.size * 0.3, W, lh * r.lines.length + r.size * 0.4); ctx.clip();
      r.lines.forEach((l, j) => text(ctx, l, 62, y + j * lh + (1 - e1) * (r.size * 1.2), font(r.size), sh.fg)); ctx.restore(); // drawn with the same tracking it was measured with
      try { ctx.letterSpacing = "0px"; } catch (e) {}
      y += lh * (r.lines.length - 1) + r.size * 0.78;
      if (sh.sub) { const ss = fitText(ctx, sh.sub, labelFont(sh.sub), 956, 54, 34), e2 = eo((lt - 0.07) / 0.3); ctx.save(); ctx.beginPath(); ctx.rect(0, y - ss * 0.8, W, ss * 1.9); ctx.clip(); text(ctx, sh.sub, 64, y + ss * 0.3 + (1 - e2) * ss * 1.3, labelFont(sh.sub)(ss), sh.fg, "left", 0.92); ctx.restore(); }
    }
    function drawHUD(ctx, sh, lt) {
      if (S.hud === false) return;
      const n = SH.length, k = sh.i;
      ctx.save(); try { ctx.letterSpacing = "4px"; } catch (e) {}
      text(ctx, String(k + 1).padStart(2, "0") + " / " + String(n).padStart(2, "0"), 62, HUD_Y, FONT_MONO(28), sh.fg);
      for (let i = 0; i < n; i++) { ctx.globalAlpha = i === k ? 1 : i < k ? 0.5 : 0.22; const h = i === k ? 34 : 20; ctx.fillStyle = sh.fg; ctx.fillRect(62 + i * Math.min(22, 300 / n), HUD_Y + 40 - h / 2, Math.min(11, 150 / n), h); }
      ctx.globalAlpha = 1;
      const tag = String(sh.tag || TYPE_LABEL[sh.type] || "").toUpperCase(); if (tag) { ctx.font = FONT_MONO(24); const tw = ctx.measureText(tag).width + 44; rrect(ctx, W - 62 - tw, HUD_Y - 27, tw, 54, 27, sh.fg); text(ctx, tag, W - 62 - tw + 22, HUD_Y + 1, FONT_MONO(24), sh.T[0]); }
      ctx.restore();
      if (sh.source) text(ctx, "ที่มา: " + sh.source, 62, SRC_Y, FONT_THAI(26, 600), sh.fg, "left", 0.8);
    }
    function sweep(ctx, lt, light) {
      ctx.save(); ctx.beginPath(); ctx.arc(STAGE.x, STAGE.y, STAGE.r, 0, TAU); ctx.clip();
      const x = lerp(-300, 1300, clamp(lt / SWEEP_T)), g = ctx.createLinearGradient(x - 160, 650, x + 160, 1350), c = light ? "255,255,255" : "255,248,230";
      g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(0.5, `rgba(${c},0.14)`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(0, 600, W, 800); ctx.restore();
    }

    // ---------- subtitles: phrases of each line (lines.<key>.cap or auto-split), hi words in the pale tone, on a solid band ----------
    const PH = [];
    M.CAP.forEach((c, i) => {
      const plain = String(c.text || "").replace(/[\[\]]/g, ""), arr = [...plain], chars = (M.TT.chars || [])[i];
      const timeAt = (idx) => (chars && chars.length === arr.length ? chars[Math.min(idx, arr.length - 1)] : c.start + (idx / Math.max(1, arr.length)) * Math.max(0.3, c.end - c.start - 0.25));
      let list = c.cap;
      if (!list) { list = []; let cur = ""; for (const w of plain.split(/\s+/)) { if (!w) continue; if ([...cur].length + [...w].length > (S.caption?.max || 28) && cur) { list.push(cur); cur = w; } else cur = cur ? cur + " " + w : w; } if (cur) list.push(cur); }
      const ens = Array.isArray(c.en) ? c.en : null; let cursor = 0;
      list.forEach((item, j) => {
        const [show, spoken] = Array.isArray(item) ? item : [item, item];
        let idx = plain.indexOf(spoken, [...plain].slice(0, cursor).join("").length); if (idx < 0) idx = plain.indexOf(String(spoken).split(/\s+/)[0]);
        const ci = idx >= 0 ? [...plain.slice(0, idx)].length : cursor;
        PH.push({ th: show, en: ens ? ens[j] ?? "" : j === 0 ? c.en || "" : "", s: Math.max(c.start, timeAt(ci) - 0.05), e: c.end, line: i, hi: c.hi || [] });
        if (idx >= 0) cursor = ci + [...spoken].length;
      });
    });
    PH.sort((a, b) => a.s - b.s); PH.forEach((p, i) => { const n = PH[i + 1]; if (n && (n.line === p.line || n.s - p.e < 0.6)) p.e = n.s; });
    function drawCaption(ctx, T, sh) {
      if (vars.subtitles === false || S.caption?.show === false || sh.subs === false) return;
      const p = PH.find((q) => T >= q.s && T < q.e); if (!p) return;
      const k = clamp((T - p.s) / 0.12), parts = []; let rest = p.th;
      while (rest) { let best = -1, bw = ""; for (const w of p.hi) { const q = w ? rest.indexOf(w) : -1; if (q >= 0 && (best < 0 || q < best)) { best = q; bw = w; } } if (best < 0) { parts.push([rest, false]); break; } if (best > 0) parts.push([rest.slice(0, best), false]); parts.push([bw, true]); rest = rest.slice(best + bw.length); }
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      rrect(ctx, 0, CAP.top, W, CAP.h, 0, sh.T[0]); ctx.globalAlpha = 0.35 + 0.65 * k; ctx.textBaseline = "middle"; ctx.textAlign = "left";
      let size = S.caption?.size || 48; ctx.font = FONT_THAI(size); let tw = parts.reduce((s, [q]) => s + ctx.measureText(q).width, 0); if (tw > 960) { size *= 960 / tw; ctx.font = FONT_THAI(size); tw = 960; }
      let x = 540 - tw / 2; const y = CAP.top + (p.en ? 40 : CAP.h / 2) + (1 - k) * 4;
      for (const [q, h] of parts) { ctx.fillStyle = h ? sh.T[4] : CREAM; ctx.fillText(q, x, y); x += ctx.measureText(q).width; }
      if (p.en && S.caption?.en !== false) { let es = 24; ctx.font = FONT_MONO(es); const ew = ctx.measureText(p.en).width; if (ew > 940) { es *= 940 / ew; ctx.font = FONT_MONO(es); } ctx.textAlign = "center"; ctx.fillStyle = CREAM; ctx.globalAlpha *= 0.8; ctx.fillText(p.en, 540, CAP.top + 78); }
      ctx.restore();
    }

    // ---------- one card ----------
    function drawCard(ctx, sh, lt) {
      const T = sh.T, PAT = pattern(PALID, sh.hueIdx, SEED);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = T[1]; ctx.fillRect(0, 0, W, H);
      const n = Math.floor(lt / BEAT), f = lt / BEAT - n, step = (n + eo(f / 0.22)) * CELL / 4, drift = sh.type === "flow" || sh.type === "timeline";
      for (let r = 0; r < 8; r++) { const dir = r % 2 ? -1 : 1, off = drift ? dir * lt * (120 + 60 * (r % 3)) : dir * step, o = ((off % W) + W) % W; ctx.drawImage(PAT[r], o - W, r * CELL); ctx.drawImage(PAT[r], o, r * CELL); }
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mix(T[0], T[1], 0.4)); g.addColorStop(1, T[0]);
      ctx.globalAlpha = sh.type === "title" ? 0.42 : 0.6; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
      disc(ctx, STAGE.x, STAGE.y, STAGE.r, sh.discC);
      fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, W, H);
      (SCENES[sh.type] || SCENES.title)(ctx, sh, lt);
      sweep(ctx, lt, sh.light);
      const asm = sh.motionK === "bands" ? clamp(lt / 0.45) : 1;
      if (asm >= 1) ctx.drawImage(FG, 0, 0);
      else { const bh = 44; for (let y = 600; y < 1380; y += bh) { const i = (y - 600) / bh, e = eo(clamp(asm - i * 0.006)), dir = i % 2 ? -1 : 1; ctx.drawImage(FG, 0, y, W, bh, dir * (1 - e) * 640, y, W, bh); } }
      drawType(ctx, sh, lt); drawHUD(ctx, sh, lt);
    }

    // ---------- grid transitions into a shot ----------
    function frame(ctx, T) {
      T = clamp(T, 0, TOTAL - 1e-4);
      let i = SH.findIndex((s) => T >= s.t0 && T < s.t1); if (i < 0) i = T < (SH[0]?.t0 ?? 0) ? 0 : SH.length - 1;
      const sh = SH[i], lt = T - sh.t0;
      if (i > 0 && lt < TD && sh.transK !== "cut") {
        const prev = SH[i - 1]; drawCard(ga, prev, prev.dur + lt); drawCard(gb, sh, lt);
        const p = lt / TD, kind = sh.transK;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        if (kind === "push") { const e = eio(p); ctx.drawImage(BA, -W * e, 0); ctx.drawImage(BB, W * (1 - e), 0); }
        else if (kind === "rows") { ctx.drawImage(BA, 0, 0); const bh = 160; for (let r = 0; r < 12; r++) { const e = eio(clamp((p - r * 0.02) / 0.72)), dir = r % 2 ? -1 : 1; ctx.drawImage(BB, 0, r * bh, W, bh, dir * W * (1 - e), r * bh, W, bh); } }
        else if (kind === "cols") { ctx.drawImage(BA, 0, 0); const cw = 180; for (let c = 0; c < 6; c++) { const e = eio(clamp((p - c * 0.03) / 0.7)); ctx.drawImage(BB, c * cw, 0, cw, H, c * cw, -H * (1 - e), cw, H); } }
        else if (kind === "iris") { ctx.drawImage(BA, 0, 0); ctx.save(); ctx.beginPath(); ctx.arc(STAGE.x, STAGE.y, eio(p) * 1250, 0, TAU); ctx.clip(); ctx.drawImage(BB, 0, 0); ctx.restore(); }
        else { ctx.drawImage(BA, 0, 0); ctx.save(); ctx.beginPath(); const r = eio(p) * 1100; [[0, 0], [W, 0], [0, H], [W, H]].forEach(([x, y]) => { ctx.moveTo(x, y); ctx.arc(x, y, r, 0, TAU); }); ctx.clip(); ctx.drawImage(BB, 0, 0); ctx.restore(); } // quarter-discs from the corners
      } else drawCard(ctx, sh, lt);
      drawCaption(ctx, T, sh);
    }

    // HyperFrames seeks the timeline ~1,300 times per snapshot: redraw ONCE per batch of seeks (microtask after the synchronous seek loop)
    const clock = { _t: 0, _q: false, get t() { return this._t; }, set t(v) { this._t = v; if (!this._q) { this._q = true; queueMicrotask(() => { this._q = false; frame(out, this._t); }); } } };
    tl.fromTo(clock, { t: 0 }, { t: TOTAL, duration: TOTAL, ease: "none", immediateRender: false }, 0);
    frame(out, 0);
    if (document.fonts && document.fonts.load) Promise.all(['800 40px "Inter Tight"', '700 40px "JB Mono"', "700 40px 'IBM Plex Sans Thai'", "600 40px 'IBM Plex Sans Thai'"].map((f) => document.fonts.load(f, "ทดสอบ ABC 123"))).then(() => frame(out, clock._t)).catch(() => {});
    window.PG_DEBUG = { SH, PH, TOTAL, frame: (T) => frame(out, T) };
    return { SH, TOTAL };
  }

  // validate → red card, or build. `jsError`: a syntax error caught while the SCENE script ran (MCP page).
  function boot(tl, SCENE, jsError) {
    const total = +document.querySelector("#root").dataset.duration;
    const esc = (x) => String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    try {
      if (!SCENE || typeof SCENE !== "object") throw Object.assign(new Error("no SCENE"), { problems: ["scenes_js must be exactly one statement: const SCENE = { palette: \"festival\", lines: {}, shots: { <shotId>: { type: \"title\", title: \"…\", picto: \"person\" } } };" + (jsError ? " JavaScript error: " + jsError : "")] });
      const caps = window.CAPTIONS || [], shotIds = [...document.querySelectorAll("section[data-shot]")].map((s) => s.dataset.shot);
      const all = window.PGV.validate(SCENE, caps, shotIds), errs = all.filter((p) => p.level === "error");
      all.filter((p) => p.level === "warn").forEach((p) => console.warn(`[pictogram-motion] ${p.path}: ${p.msg} (${p.fix || ""})`));
      if (errs.length) throw Object.assign(new Error("invalid SCENE"), { problems: errs });
      return build(tl, window.PGV.expand(SCENE, shotIds, caps));
    } catch (e) {
      const list = e.problems || ["engine error: " + (e && e.message ? e.message : e)];
      const shown = list.slice(0, 4).map((p) => (typeof p === "string" ? `<p>${esc(p.slice(0, 520))}</p>` : `<p>${esc(p.path)}: ${esc(p.msg)}<i>fix: ${esc(String(p.fix || "").slice(0, 400))}</i></p>`)).join("");
      const d = document.createElement("div"); d.id = "pgerr";
      d.innerHTML = `<b>SCENE data error (${list.length}) - fix set_scenes</b>${shown}${list.length > 4 ? `<p>… and ${list.length - 4} more</p>` : ""}`;
      (document.querySelector("#chrome") || document.querySelector("#root")).appendChild(d);
      tl.to({}, { duration: total }, 0);
      console.error("pictogram-motion: " + list.map((p) => (typeof p === "string" ? p : `${p.path}: ${p.msg} (fix: ${p.fix})`)).join("\n"));
      return null;
    }
  }
  K.build = build; K.boot = boot; K.SCENE_TYPES = Object.keys({ title: 1, count: 1, compare: 1, flow: 1, grid: 1, timeline: 1, beforeafter: 1, number: 1, wall: 1 }); K.STAGE = STAGE;
})(window.PG = window.PG || {});
// genhaha:b9906f21b23c
