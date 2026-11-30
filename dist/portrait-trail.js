/*
  The scroll line. It grows out of the small line-drawn Ruiyuan beside the dogs and follows the
  scroll: down to Recent News, where it becomes a party popper and fires line confetti; on to GlanceMap
  (VR headset), Color in Context (a palette whose paint wells appear), Icon Color Design (AR glasses
  whose lenses catch a glint), Games (a controller whose buttons appear) and finally circles Research.
  Everything is drawn in white line.
  Only one object is on screen at a time: the tail of the line eats the last object while the head
  draws the next, so each one seems to turn into the next. Scrolling back up runs it in reverse.
  The route is measured from the page and threads through the side gaps and the space between rows.
  Wide layouts only; skipped with reduced motion.
*/
const root = document.documentElement;
const slot = document.querySelector('.intro-me');
const NS = 'http://www.w3.org/2000/svg';
const DEBUG = /[?&]trail-debug\b/.test(location.search);
const MIN_WIDTH = 1080;
const FOCUS = 0.62;   // the line's head sits this far down the viewport
const HOLD = 240;     // px of scrolling during which each object stays whole
const LEAD = 34;      // px of line kept before an object while it is held

/* ---------- geometry helpers ---------- */
const q = (s) => document.querySelector(s);
function box(el) {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (!r.width && !r.height) return null;
  return mk(r.left + scrollX, r.top + scrollY, r.right + scrollX, r.bottom + scrollY);
}
/* the extent of an element's text, not its (often wider) box */
function textBox(el) {
  if (!el) return null;
  const rg = document.createRange();
  rg.selectNodeContents(el);
  const rs = [...rg.getClientRects()].filter((r) => r.width > 0);
  if (!rs.length) return box(el);
  return mk(Math.min(...rs.map((r) => r.left)) + scrollX, Math.min(...rs.map((r) => r.top)) + scrollY,
    Math.max(...rs.map((r) => r.right)) + scrollX, Math.max(...rs.map((r) => r.bottom)) + scrollY);
}
function mk(l, t, r, b) {
  return { l, t, r, b, w: r - l, h: b - t, cx: (l + r) / 2, cy: (t + b) / 2 };
}
const ell = (cx, cy, rx, ry, a0, a1, n) => {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return pts;
};

/* ---------- the objects, as single strokes in their own units ---------- */
const ICONS = {
  /* tip bottom-left, mouth top-right; enters at the rim, leaves from the tip */
  popper: {
    w: 100, h: 100, mouth: [64, 34], aim: [0.69, -0.72],
    pts: [[80, 49], [79, 41], [69.5, 28], [57, 19], [48, 19], [49, 27], [58.5, 40], [71, 49], [80.5, 50.5],
      [64, 58], [48, 66.5], [30, 76], [16, 84], [16, 84], [24, 68], [32, 51.4], [40, 35], [48, 19], [48, 19],
      [62, 59], [32, 51.4], [39, 71.5], [22.4, 71], [16, 84], [10, 92], [4, 98]],
  },
  /* VR headset: strap in on the left, body with nose notch, two lenses, strap out on the right */
  vr: {
    w: 120, h: 64,
    pts: [[-8, 30], [4, 30], [15, 30], [16, 38], [18, 48], [24, 54], [32, 55], [50, 55], [55, 52], [60, 44], [65, 52],
      [70, 55], [88, 55], [96, 54], [102, 48], [104, 38], [104, 20], [102, 11], [95, 6], [25, 6], [18, 11], [16, 19],
      [18, 27], ...ell(40, 30, 12, 9, 180, 540, 12), ...ell(40, 30, 12, 9, 180, 360, 6).slice(1), [60, 31],
      ...ell(80, 30, 12, 9, 180, 540, 12), ...ell(80, 30, 12, 9, 180, 360, 6).slice(1), [104, 30], [116, 30], [128, 30]],
  },
  /* artist's palette with a thumb hole; enters on the right, leaves down through the notch */
  palette: {
    w: 100, h: 80,
    pts: [[106, 39], [98, 39], [95, 24], [82, 10], [60, 3], [36, 4], [16, 13], [4, 30], [3, 48], [12, 64], [30, 75],
      [52, 78], [63, 74], [66, 64], [73, 58], [83, 61], [93, 56], [98, 45], [97, 40], [88, 43],
      ...ell(76, 44, 6.5, 6.5, 0, 360, 10), [80, 52], [74, 62], [70, 72], [67, 84], [64, 96]],
    wells: [[24, 30, 6.4], [44, 16, 6], [67, 17, 6], [19, 51, 6], [40, 62, 6.2]],
  },
  /* AR glasses: thick top bar (drawn twice, as the frame is), bridge, temples */
  ar: {
    w: 120, h: 44,
    pts: [[-10, 12], [2, 12], [10, 11], [30, 10], [50, 11], [52, 16], [52, 30], [47, 38], [17, 38], [10, 32], [10, 16],
      [14, 10], [32, 9], [50, 10], [56, 6], [60, 5], [64, 6], [70, 10], [90, 10], [110, 11], [112, 16], [112, 30],
      [107, 38], [77, 38], [70, 32], [70, 16], [74, 10], [92, 9], [110, 10], [118, 12], [130, 12]],
    glints: [[[19, 31], [27, 18]], [[26, 34], [31, 26]], [[79, 31], [87, 18]], [[86, 34], [91, 26]]],
  },
  /* game controller: enters at the right shoulder, buttons, d-pad, leaves past the left shoulder */
  controller: {
    w: 120, h: 72,
    pts: [[104, -6], [98, 6], [92, 12], [28, 12], [14, 18], [5, 36], [2, 54], [9, 65], [22, 64], [34, 50], [86, 50],
      [98, 64], [111, 65], [118, 54], [115, 36], [106, 18], [93, 12.5], [90, 18], ...ell(88, 31, 8, 8, -70, 290, 12),
      [70, 32], [44, 31], [40, 31], [24, 31], [32, 31], [32, 23], [32, 39], [32, 31], [22, 24], [10, 19], [-4, 15], [-18, 13]],
    buttons: [[88, 25], [94, 31], [88, 37], [82, 31]],
  },
};

/* long straight runs get small, alternating sideways nudges, so they read as drawn by hand */
function wander(pts) {
  const out = [pts[0]];
  let n = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
    const d = Math.hypot(bx - ax, by - ay);
    const parts = Math.floor(d / 120);
    for (let j = 1; j <= parts; j++) {
      const u = j / (parts + 1), side = (n++ % 2 ? 1 : -1) * 3.2;
      out.push([ax + (bx - ax) * u - ((by - ay) / d) * side, ay + (by - ay) * u + ((bx - ax) / d) * side]);
    }
    out.push(pts[i]);
  }
  return out;
}

/* place an object: width in px, centred on (cx, cy) */
function place(icon, cx, cy, width) {
  const s = width / icon.w;
  const ox = cx - (icon.w * s) / 2, oy = cy - (icon.h * s) / 2;
  const P = ([x, y]) => [ox + x * s, oy + y * s];
  return { s, ox, oy, P, pts: icon.pts.map(P), cx, cy, w: icon.w * s, h: icon.h * s };
}

/* ---------- route ---------- */
function measure() {
  const m = {
    W: innerWidth, H: innerHeight, docW: root.scrollWidth, docH: root.scrollHeight,
    head: box(slot), intro: textBox(q('.home-introduction p:last-of-type')),
    newsTitle: textBox(q('#news-title')), newsList: box(q('#news ol')), news: box(q('#news')),
    side: box(q('.profile-sidebar')) || box(q('.profile-portrait')),
    selTitle: textBox(q('.selected-projects-header h2')), selHeader: box(q('.selected-projects-header')),
    rows: box(q('.glance-row')),
    glanceTitle: textBox(q('.glance-row h2')), glanceDesc: textBox(q('.glance-row .row-description')), glancePills: box(q('.glance-row .pills')), glanceImg: box(q('.glance-row .row-art img')),
    color: box(q('.color-row')), colorTitle: textBox(q('.color-row h2')), colorDesc: textBox(q('.color-row .row-description')), colorPills: box(q('.color-row .pills')), colorImg: box(q('.color-row .row-art img')),
    icon: box(q('.icon-row')), iconTitle: textBox(q('.icon-row h2')), iconDesc: textBox(q('.icon-row .row-description')), iconPills: box(q('.icon-row .pills')), iconArt: box(q('.icon-row .row-art')),
    games: box(q('#games')), gamesTitle: textBox(q('#games-title')), gamesChoices: box(q('#games .project-choices')),
    research: box(q('#research')), researchTitle: textBox(q('#research-title')),
  };
  for (const k in m) if (m[k] === null) return null;
  return m;
}

function build(m) {
  const laneL = Math.max(16, m.glanceTitle.l - 44);
  const laneR = Math.min(m.W - 16, m.rows.r + 36);
  const pieces = [];      // [{pts, stop?}]
  const stops = [];
  const add = (pts, stop) => pieces.push({ pts: stop ? pts : wander(pts), stop });

  /* objects */
  const popper = place(ICONS.popper, m.newsTitle.r + 12 + 26, m.newsTitle.cy - 6, 52);
  const vr = place(ICONS.vr, m.glanceTitle.r + 44 + 46, m.glanceTitle.cy + 2, 92);
  const palW = 84;
  const palette = m.rows.r - m.colorImg.r >= 124
    ? place(ICONS.palette, (m.colorImg.r + m.rows.r) / 2, m.colorImg.cy, palW)
    : place(ICONS.palette, m.colorTitle.r + 34 + palW / 2, m.colorTitle.cy, palW);
  const arW = 90;
  const arBeside = m.iconArt.l - m.iconTitle.r >= arW + 46;
  const ar = arBeside
    ? place(ICONS.ar, (m.iconTitle.r + m.iconArt.l) / 2, m.iconTitle.t + 34, arW)
    : place(ICONS.ar, m.iconArt.l + 20 + arW / 2, (m.icon.t + m.iconArt.t) / 2, arW);
  const ctrl = place(ICONS.controller, m.gamesTitle.r + 40 + 44, m.gamesTitle.cy + 4, 88);

  /* 0. out of the small head, through the strip above Recent News, into the popper */
  const h0 = [m.head.cx, m.head.b - 3];
  const gapA = (Math.max(m.intro.b, m.head.b) + m.newsTitle.t) / 2;
  const pIn = popper.pts[0];
  const lead0 = [[h0[0], h0[1]], [h0[0] - 4, h0[1] + 8], [h0[0] - 22, gapA]];
  if (h0[0] - 60 > pIn[0] + 40) lead0.push([(h0[0] + pIn[0]) / 2, gapA + 2]);
  lead0.push([pIn[0] + 30, gapA + 3], [pIn[0] + 8, pIn[1] - 6]);
  add(lead0);
  add(popper.pts, { name: 'popper', obj: popper, y: popper.cy });

  /* 1. down the gutter beside the news, across above Selected Projects, down the right side,
        back across above GlanceMap, round into the headset's left strap */
  const pOut = popper.pts[popper.pts.length - 1];
  const gx = (m.side.r + m.news.l) / 2;
  const gapB = (m.news.b + m.selHeader.t) / 2;
  const gapC = (m.selTitle.b + m.glanceImg.t) / 2;
  const vIn = vr.pts[0];
  add([[pOut[0] - 14, pOut[1] + 6], [gx + 4, m.newsTitle.b + 18], [gx, m.newsList.t + 60], [gx - 2, m.news.b - 10],
    [gx + 40, gapB], [(gx + laneR) / 2, gapB + 4], [laneR - 40, gapB], [laneR, gapB + 44], [laneR + 2, gapC - 40],
    [laneR - 40, gapC], [(laneR + vr.cx) / 2, gapC + 3], [vr.cx + 20, gapC + 2], [vIn[0] - 18, vIn[1] - 22], [vIn[0] - 12, vIn[1]]]);
  add(vr.pts, { name: 'vr', obj: vr, y: vr.cy });

  /* 2. down the channel between GlanceMap's words and picture, across the gap to the right side,
        down, and into the palette from the right */
  const vOut = vr.pts[vr.pts.length - 1];
  const ch1 = (Math.max(m.glanceDesc.r, m.glancePills.r) + m.glanceImg.l) / 2;
  const gapD = (Math.max(m.glanceImg.b, m.glancePills.b) + Math.min(m.colorImg.t, m.colorTitle.t)) / 2;
  const palIn = palette.pts[0];
  add([[Math.min(ch1 - 18, vOut[0] + 26), vOut[1] + 6], [ch1, vOut[1] + 40], [ch1 + 2, (vOut[1] + gapD) / 2], [ch1, gapD - 34],
    [ch1 + 40, gapD], [(ch1 + laneR) / 2, gapD + 4], [laneR - 40, gapD], [laneR, gapD + 40],
    [laneR + 2, palIn[1] - 40], [laneR - 16, palIn[1] - 6], [palIn[0] + 10, palIn[1]]]);
  add(palette.pts, { name: 'palette', obj: palette, y: palette.cy });

  /* 3. down and across the gap to the left side, then right again above the Icon Color title
        and into the glasses' left temple */
  const palOut = palette.pts[palette.pts.length - 1];
  const gapE = (Math.max(m.colorImg.b, m.colorPills.b) + Math.min(m.iconArt.t, m.iconTitle.t)) / 2;
  const aIn = ar.pts[0];
  const overIcon = arBeside ? Math.min(m.iconTitle.t - 22, (gapE + m.iconTitle.t) / 2 + 8) : aIn[1];
  add([[palOut[0] - 2, palOut[1] + 10], [palOut[0] - 24, gapE], [(palOut[0] + laneL) / 2, gapE + 4], [laneL + 40, gapE],
    [laneL, gapE + 36], [laneL + 30, overIcon], [(laneL + aIn[0]) / 2, overIcon + 3], [aIn[0] - 40, overIcon + 2],
    [aIn[0] - 14, aIn[1] - 4]]);
  add(ar.pts, { name: 'ar', obj: ar, y: ar.cy });

  /* 4. down beside the comic, back left in the gap above Games, into the controller's shoulder */
  const aOut = ar.pts[ar.pts.length - 1];
  const ch2 = arBeside ? Math.max(aOut[0] + 12, (Math.max(m.iconDesc.r, m.iconPills.r) + m.iconArt.l) / 2) : m.iconArt.l - 22;
  const gapF = (Math.max(m.iconArt.b, m.iconPills.b) + m.gamesTitle.t) / 2;
  const cIn = ctrl.pts[0];
  add([[aOut[0] + 10, aOut[1] + 6], [ch2, aOut[1] + 40], [ch2 + 2, (aOut[1] + gapF) / 2], [ch2, gapF - 30],
    [ch2 - 40, gapF], [(ch2 + cIn[0]) / 2, gapF + 4], [cIn[0] + 40, gapF + 2], [cIn[0] + 4, cIn[1] - 10]]);
  add(ctrl.pts, { name: 'controller', obj: ctrl, y: ctrl.cy });

  /* 5. left over the Games title, down the left side past the games, along the gap above
        Research, and a loop around it */
  const cOut = ctrl.pts[ctrl.pts.length - 1];
  const rt = m.researchTitle;
  const gapG = (m.gamesChoices.b + rt.t) / 2;
  const overGames = Math.min(cOut[1] - 20, m.gamesTitle.t - 14);
  add([[cOut[0] - 14, cOut[1] - 8], [(cOut[0] + laneL) / 2, overGames], [laneL + 36, overGames + 2], [laneL, m.gamesTitle.b + 16],
    [laneL - 2, m.gamesChoices.t + 40], [laneL - 2, m.gamesChoices.b - 30], [laneL + 30, gapG], [rt.cx, gapG - 2], [rt.r + 26, rt.t - 4]]);
  const rx = rt.w / 2 + 22, ry = rt.h / 2 + 9;
  const loop = ell(rt.cx + 2, rt.cy + 1, rx, ry, -10, -385, 26).map(([x, y], i) => [x + Math.sin(i * 1.7) * 1.6, y]);
  add(loop, { name: 'research', obj: { cx: rt.cx, cy: rt.cy }, y: rt.cy });

  /* join everything into one smooth line */
  const all = [];
  for (const pc of pieces) {
    const from = all.length;
    all.push(...pc.pts);
    if (pc.stop) stops.push({ ...pc.stop, i0: from, i1: all.length - 1 });
  }
  return { all, stops, popper, palette, ar, ctrl, laneL, laneR };
}

/* Catmull-Rom through the points, returned as cubic segments */
function cubics(pts) {
  const P = [pts[0], ...pts, pts[pts.length - 1]];
  const out = [];
  for (let i = 1; i < P.length - 2; i++) {
    const [a, b, c, d] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    out.push([b, [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6], c]);
  }
  return out;
}
function cubicLen(s) {
  let L = 0, px = s[0][0], py = s[0][1];
  for (let i = 1; i <= 24; i++) {
    const t = i / 24, u = 1 - t;
    const x = u * u * u * s[0][0] + 3 * u * u * t * s[1][0] + 3 * u * t * t * s[2][0] + t * t * t * s[3][0];
    const y = u * u * u * s[0][1] + 3 * u * u * t * s[1][1] + 3 * u * t * t * s[2][1] + t * t * t * s[3][1];
    L += Math.hypot(x - px, y - py); px = x; py = y;
  }
  return L;
}

/* ---------- the overlay ---------- */
let svg, path, deco, confettiLayer, state = null, raf = 0;

function ensureLayer() {
  if (svg) return;
  svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'rb-trail');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  deco = document.createElementNS(NS, 'g');
  path = document.createElementNS(NS, 'path');
  path.setAttribute('class', 'rb-trail-line');
  path.style.strokeDasharray = '0 1000000';
  svg.append(deco, path);
  document.body.appendChild(svg);
  confettiLayer = document.createElement('div');
  confettiLayer.className = 'rb-confetti';
  confettiLayer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(confettiLayer);
}

function layout() {
  if (svg) svg.setAttribute('height', 0);   // so the old overlay doesn't hold the page open while measuring
  const m = measure();
  if (!m || m.W < MIN_WIDTH) { teardown(); return; }
  ensureLayer();
  const r = build(m);
  const segs = cubics(r.all);
  // cumulative length at each point index
  const cum = [0];
  for (const s of segs) cum.push(cum[cum.length - 1] + cubicLen(s));
  const f = (n) => n.toFixed(1);
  let d = `M${f(r.all[0][0])} ${f(r.all[0][1])}`;
  for (const s of segs) d += `C${f(s[1][0])} ${f(s[1][1])} ${f(s[2][0])} ${f(s[2][1])} ${f(s[3][0])} ${f(s[3][1])}`;
  svg.setAttribute('width', m.docW);
  svg.setAttribute('height', m.docH);
  path.setAttribute('d', d);
  const L = path.getTotalLength();
  const k = L / cum[cum.length - 1];
  const stops = r.stops.map((s) => ({ ...s, a: cum[s.i0] * k, b: cum[s.i1] * k }));

  /* small line details that appear once an object is whole: paint wells, lens glints, buttons */
  deco.textContent = '';
  const pal = r.palette, ar = r.ar, ct = r.ctrl;
  const g = (cls) => { const n = document.createElementNS(NS, 'g'); n.setAttribute('class', cls); deco.appendChild(n); return n; };
  const ring = (parent, [cx, cy], rr, i, step) => {
    const n = document.createElementNS(NS, 'circle');
    n.setAttribute('cx', cx); n.setAttribute('cy', cy); n.setAttribute('r', rr);
    n.style.transitionDelay = `${i * step}ms`;
    parent.appendChild(n);
  };
  const paint = g('rb-deco rb-paint');
  ICONS.palette.wells.forEach(([x, y, rr], i) => ring(paint, pal.P([x, y]), rr * pal.s, i, 70));
  const tint = g('rb-deco rb-glint');
  ICONS.ar.glints.forEach(([a, b], i) => {
    const n = document.createElementNS(NS, 'path');
    const [ax, ay] = ar.P(a), [bx, by] = ar.P(b);
    n.setAttribute('d', `M${ax.toFixed(1)} ${ay.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}`);
    n.style.transitionDelay = `${i * 80}ms`;
    tint.appendChild(n);
  });
  const lights = g('rb-deco rb-buttons');
  ICONS.controller.buttons.forEach(([x, y], i) => ring(lights, ct.P([x, y]), 2.7 * ct.s, i, 60));

  /* keyframes: scroll focus → [tail, head] along the line */
  const startF = m.head.b;
  const K = [{ f: startF, t: 0, h: 0 }];
  stops.forEach((s, i) => {
    const arrive = Math.max(s.y + 70, (K[K.length - 1].f) + (i ? 150 : 110));
    const t = i === 0 ? 0 : Math.max(0, s.a - LEAD);
    K.push({ f: arrive, t, h: s.b });
    if (i < stops.length - 1) K.push({ f: arrive + HOLD, t, h: s.b });
  });
  const maxScroll = Math.max(0, m.docH - m.H);
  state = { L, stops, K, maxScroll, H: m.H, popper: r.popper, paint, tint, lights, fired: false };
  if (DEBUG) { path.style.strokeDasharray = 'none'; path.style.strokeDashoffset = 0; debugMarks(r); return; }
  update();
}

/* scroll position → focus; near the bottom it speeds up so the last object is reachable */
function focusAt(y) {
  const { K, maxScroll, H } = state;
  const natural = y + H * FOCUS;
  const last = K[K.length - 1].f + 8;
  const s1 = Math.max(0, maxScroll - H * 0.55);
  if (last <= maxScroll + H * FOCUS || y <= s1) return natural;
  const f1 = s1 + H * FOCUS;
  return f1 + ((y - s1) / Math.max(1, maxScroll - s1)) * (last - f1);
}

function update() {
  raf = 0;
  if (!state) return;
  const { K, L, stops } = state;
  const f = focusAt(scrollY);
  let t = 0, h = 0;
  if (f >= K[K.length - 1].f) { t = K[K.length - 1].t; h = K[K.length - 1].h; }
  else if (f > K[0].f) {
    for (let i = 1; i < K.length; i++) {
      if (f <= K[i].f) {
        const a = K[i - 1], b = K[i], u = (f - a.f) / Math.max(1, b.f - a.f);
        t = a.t + (b.t - a.t) * u;
        h = a.h + (b.h - a.h) * u;
        break;
      }
    }
  }
  h = Math.min(L, Math.max(0, h));
  t = Math.min(h, Math.max(0, t));
  path.style.strokeDasharray = `${Math.max(0.01, h - t)} ${L + 10}`;
  path.style.strokeDashoffset = -t;

  /* what is whole right now */
  const whole = (name) => {
    const s = stops.find((x) => x.name === name);
    return s && h >= s.b - 1 && t <= s.a + 1;
  };
  const pop = whole('popper');
  if (pop && !state.fired) { state.fired = true; confetti(state.popper); }
  if (!pop && h < stops[0].b - 12) state.fired = false;
  state.paint.classList.toggle('is-on', whole('palette'));
  state.tint.classList.toggle('is-on', whole('ar'));  // glints
  state.lights.classList.toggle('is-on', whole('controller'));
}

/* line confetti: short dashes, little rings and curly streamers, all white */
const SQUIGGLE = '<svg viewBox="0 0 16 8" width="16" height="8"><path d="M1 4C3 0 5 0 6 4S10 8 11 4 14 0 15 4"/></svg>';
function confetti(p) {
  const [mx, my] = p.P(ICONS.popper.mouth);
  const [ax, ay] = ICONS.popper.aim;
  const base = Math.atan2(ay, ax);
  for (let i = 0; i < 30; i++) {
    const n = document.createElement('span');
    const kind = ['is-dash', 'is-ring', 'is-squiggle'][i % 3];
    n.className = `rb-bit ${kind}`;
    if (kind === 'is-squiggle') n.innerHTML = SQUIGGLE;
    n.style.left = `${mx}px`;
    n.style.top = `${my}px`;
    confettiLayer.appendChild(n);
    const ang = base + (Math.random() - 0.5) * 1.3;
    const v = 120 + Math.random() * 150;
    const dx = Math.cos(ang) * v, dy = Math.sin(ang) * v;
    const spin = (Math.random() - 0.5) * 900;
    const dur = 1100 + Math.random() * 700;
    n.animate([
      { transform: 'translate(-50%,-50%) translate(0,0) rotate(0deg) scale(.6)', opacity: 1 },
      { transform: `translate(-50%,-50%) translate(${dx * 0.75}px, ${dy * 0.75}px) rotate(${spin * 0.6}deg) scale(1)`, opacity: 1, offset: 0.45 },
      { transform: `translate(-50%,-50%) translate(${dx}px, ${dy + 90}px) rotate(${spin}deg) scale(.9)`, opacity: 0 },
    ], { duration: dur, easing: 'cubic-bezier(.15,.7,.35,1)', fill: 'forwards' }).finished.then(() => n.remove());
  }
}

function debugMarks(r) {
  for (const s of state.stops) {
    const c = document.createElementNS(NS, 'circle');
    const p = path.getPointAtLength(s.a);
    c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', 4); c.setAttribute('fill', '#f0f');
    deco.appendChild(c);
  }
  state.paint.classList.add('is-on'); state.tint.classList.add('is-on'); state.lights.classList.add('is-on');
  for (const x of [r.laneL, r.laneR]) {
    const l = document.createElementNS(NS, 'line');
    l.setAttribute('x1', x); l.setAttribute('x2', x); l.setAttribute('y1', 0); l.setAttribute('y2', root.scrollHeight);
    l.setAttribute('stroke', 'rgba(255,0,255,.25)');
    deco.appendChild(l);
  }
}

function teardown() {
  state = null;
  if (svg) { svg.remove(); confettiLayer.remove(); svg = path = deco = confettiLayer = null; }
}

/* ---------- start ---------- */
let started = false;
function start() {
  if (started) return;
  started = true;
  layout();
  addEventListener('scroll', () => { if (state && !raf && !DEBUG) raf = requestAnimationFrame(update); }, { passive: true });
  let timer = 0;
  const relayout = () => { clearTimeout(timer); timer = setTimeout(layout, 150); };
  addEventListener('resize', relayout);
  new ResizeObserver(relayout).observe(document.body);
  addEventListener('load', relayout);
  document.fonts?.ready.then(relayout);
}

if (slot && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // the line grows out of the small head, so wait until the head has been drawn
  if (root.classList.contains('rb-intro')) document.addEventListener('rb:head-drawn', start, { once: true });
  else start();
}
