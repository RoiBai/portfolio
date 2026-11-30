/*
  The scroll line. It grows out of the small line-drawn Ruiyuan beside the dogs and follows the
  scroll: to the corner of Recent News, where it becomes a party popper and fires line confetti;
  then GlanceMap (a VR headset), Color in Context (a palette whose paint wells appear), Icon Color
  Design (glasses hanging on the line, with a small AR panel), Games (a controller whose d-pad and
  buttons appear), and finally a loop around Research. Everything is drawn in white line.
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
/* the last line of a paragraph */
function lastLine(el) {
  if (!el) return null;
  const rg = document.createRange();
  rg.selectNodeContents(el);
  const rs = [...rg.getClientRects()].filter((r) => r.width > 0);
  if (!rs.length) return null;
  const top = Math.max(...rs.map((r) => r.top));
  const line = rs.filter((r) => r.top > top - 4);
  return mk(Math.min(...line.map((r) => r.left)) + scrollX, top + scrollY, Math.max(...line.map((r) => r.right)) + scrollX, Math.max(...line.map((r) => r.bottom)) + scrollY);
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
  /* tip bottom-right, mouth up-left towards the news; enters at the upper rim, leaves from the tip */
  popper: {
    w: 100, h: 100, mouth: [36, 34], aim: [-0.69, -0.72],
    pts: [[52, 19], [43.3, 19.1], [30.5, 28.2], [20.9, 40.7], [20, 49], [28.7, 48.9], [41.5, 39.8], [51.2, 27.3], [52.6, 17.6],
      [68, 51.4], [84, 84], [84, 84], [52, 66.6], [20, 49], [20, 49], [61, 37], [52, 66.6], [72.4, 60.5], [71.2, 77], [84, 84],
      [78, 93], [68, 100]],
  },
  /* VR headset: in on the left strap, round the shell (nose cut-out at the bottom), up and over the
     head strap, out on the right strap; a highlight appears on the visor once it's whole */
  vr: {
    w: 120, h: 64,
    pts: [[-10, 36], [2, 36], [12, 37], [13, 46], [18, 53], [28, 56], [46, 56], [52, 54], [56, 48], [60, 45], [64, 48],
      [68, 54], [74, 56], [92, 56], [102, 53], [107, 46], [108, 36], [107, 26], [102, 19], [92, 16], [28, 16], [18, 19],
      [13, 26], [12, 33], [8, 28], [6, 18], [14, 7], [34, 1], [60, -1], [86, 1], [106, 7], [114, 18], [112, 28], [118, 35],
      [130, 36]],
    shine: ['M22 30Q24 23 34 22'],
  },
  /* artist's palette with a thumb hole; enters on the right, leaves down through the notch */
  palette: {
    w: 100, h: 80,
    pts: [[106, 39], [98, 39], [95, 24], [82, 10], [60, 3], [36, 4], [16, 13], [4, 30], [3, 48], [12, 64], [30, 75],
      [52, 78], [63, 74], [66, 64], [73, 58], [83, 61], [93, 56], [98, 45], [97, 40], [88, 43],
      ...ell(76, 44, 6.5, 6.5, 0, 360, 10), [80, 52], [74, 62], [70, 72], [67, 84], [64, 96]],
    wells: [[24, 30, 6.4], [44, 16, 6], [67, 17, 6], [19, 51, 6], [40, 62, 6.2]],
  },
  /* glasses hanging on the line: in at the bridge, round the left lens, over the bridge, round the
     right lens, out down between the lenses; a small AR panel appears once they're whole */
  ar: {
    w: 120, h: 50,
    pts: [[60, -10], [60, 2], [57, 8], [52, 12], [40, 10], [24, 10], [12, 11], [8, 16], [8, 27], [13, 36], [24, 40],
      [38, 40], [46, 37], [50, 30], [51, 21], [52, 13], [56, 9], [60, 8], [64, 9], [68, 13], [80, 10], [96, 10], [108, 11],
      [112, 16], [112, 27], [107, 36], [96, 40], [82, 40], [74, 37], [70, 30], [69, 21], [68, 14], [63, 20], [60, 30],
      [60, 46], [60, 60]],
    hud: ['M94 -24H120Q124 -24 124 -20V-8Q124 -4 120 -4H94Q90 -4 90 -8V-20Q90 -24 94 -24Z', 'M95 -17H111', 'M95 -11H117',
      'M101 6L97 -1', 'M108 6L112 -1', 'M82 -16V-22M79 -19H85'],
  },
  /* game controller: one rounded outline, in at the left shoulder and round clockwise, out to the left;
     the d-pad and buttons appear once it's whole */
  controller: {
    w: 120, h: 72,
    pts: [[30, -4], [24, 6], [20, 11], [42, 10], [60, 11], [78, 10], [100, 11], [110, 15], [116, 25], [120, 40], [121, 53],
      [117, 63], [108, 68], [99, 64], [92, 55], [84, 49], [60, 47], [36, 49], [28, 55], [21, 64], [12, 68], [3, 63],
      [-1, 53], [0, 40], [4, 25], [10, 15], [20, 11], [24, 11], [14, 8], [2, 6], [-14, 5]],
    dpad: ['M24 31H40', 'M32 23V39'],
    buttons: [[88, 24], [95, 31], [88, 38], [81, 31]],
    small: ['M53 28H57', 'M63 28H67'],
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
    newsLast: lastLine(q('#news li:last-child p')),
    side: box(q('.profile-sidebar')) || box(q('.profile-portrait')),
    selTitle: textBox(q('.selected-projects-header h2')), selHeader: box(q('.selected-projects-header')),
    rows: box(q('.glance-row')),
    glanceTitle: textBox(q('.glance-row h2')), glanceDesc: textBox(q('.glance-row .row-description')), glancePills: box(q('.glance-row .pills')), glanceImg: box(q('.glance-row .row-art img')),
    color: box(q('.color-row')), colorTitle: textBox(q('.color-row h2')), colorDesc: textBox(q('.color-row .row-description')), colorPills: box(q('.color-row .pills')), colorImg: box(q('.color-row .row-art img')),
    icon: box(q('.icon-row')), iconTitle: textBox(q('.icon-row h2')), iconDesc: textBox(q('.icon-row .row-description')), iconPills: box(q('.icon-row .pills')), iconArt: box(q('.icon-row .row-art')),
    games: box(q('#games')), gamesTitle: textBox(q('#games-title')), gamesChoices: box(q('#games .project-choices')),
    research: box(q('#research')), researchTitle: textBox(q('#research-title')),
  };
  for (const k in m) if (m[k] === null && k !== 'newsLast') return null;
  return m;
}

function build(m) {
  const laneL = Math.max(16, m.glanceTitle.l - 44);
  const laneR = Math.min(m.W - 16, m.rows.r + 36);
  const pieces = [];      // [{pts, stop?}]
  const stops = [];
  const add = (pts, stop) => pieces.push({ pts: stop ? pts : wander(pts), stop });

  /* objects */
  const popW = 52;
  /* the popper sits at the bottom-right corner of the news block, clear of its last line of text */
  let popY = m.news.b + 4;
  if (m.newsLast && m.newsLast.r > m.news.r - popW - 40 && m.newsLast.b > m.news.b - 24) popY = m.news.b + 26;
  const popper = place(ICONS.popper, m.news.r - popW / 2 - 4, popY, popW);
  const vr = place(ICONS.vr, m.glanceTitle.r + 44 + 52, m.glanceTitle.cy + 4, 104);
  const palW = 84;
  const palette = m.rows.r - m.colorImg.r >= 124
    ? place(ICONS.palette, (m.colorImg.r + m.rows.r) / 2, m.colorImg.cy, palW)
    : place(ICONS.palette, m.colorTitle.r + 34 + palW / 2, m.colorTitle.cy, palW);
  const arW = 92;
  const arBeside = m.iconArt.l - m.iconTitle.r >= arW + 44;
  const ar = arBeside
    ? place(ICONS.ar, (m.iconTitle.r + m.iconArt.l) / 2 - 6, m.iconTitle.t + 40, arW)
    : place(ICONS.ar, m.iconArt.l + 24 + arW / 2, (m.icon.t + m.iconArt.t) / 2 + 6, arW);
  const ctrl = place(ICONS.controller, m.gamesTitle.r + 44 + 46, m.gamesTitle.cy + 4, 92);

  /* 0. out of the small head, over to the right side, down beside the news, into the popper's rim */
  const h0 = [m.head.cx, m.head.b - 3];
  const gapA = (Math.max(m.intro.b, m.head.b) + m.newsTitle.t) / 2;
  const pIn = popper.pts[0];
  const lead0 = [[h0[0], h0[1]], [h0[0] + 4, h0[1] + 8]];
  if (h0[0] < laneR - 160) lead0.push([h0[0] + 26, gapA], [(h0[0] + laneR) / 2, gapA + 3], [laneR - 40, gapA]);
  else lead0.push([h0[0] + 26, h0[1] + 22], [laneR - 30, gapA + 10]);
  lead0.push([laneR, gapA + 44], [laneR + 2, pIn[1] - 50], [laneR - 10, pIn[1] - 16], [pIn[0] + 14, pIn[1] - 4]);
  add(lead0);
  add(popper.pts, { name: 'popper', obj: popper, y: popper.cy });

  /* 1. left along the gap under the news, down past Selected Projects' heading, left above
        GlanceMap, round into the headset's left strap */
  const pOut = popper.pts[popper.pts.length - 1];
  const gapB = (m.news.b + m.selHeader.t) / 2;
  const gapC = (m.selTitle.b + m.glanceImg.t) / 2;
  const downX = Math.min(m.selTitle.r + 56, pOut[0] - 80);
  const vIn = vr.pts[0];
  add([[pOut[0] - 16, Math.max(pOut[1] + 6, gapB)], [(pOut[0] + downX) / 2, Math.max(pOut[1] + 10, gapB + 4)], [downX + 40, gapB + 6],
    [downX, gapB + 46], [downX + 2, gapC - 40], [downX - 40, gapC], [(downX + vr.cx) / 2, gapC + 3], [vr.cx + 20, gapC + 2],
    [vIn[0] - 18, vIn[1] - 22], [vIn[0] - 12, vIn[1]]]);
  add(vr.pts, { name: 'vr', obj: vr, y: vr.cy });

  /* 2. down the channel between GlanceMap's words and picture, right along the gap, and down into
        the palette's right edge */
  const vOut = vr.pts[vr.pts.length - 1];
  const ch1 = (Math.max(m.glanceDesc.r, m.glancePills.r) + m.glanceImg.l) / 2;
  const gapD = (Math.max(m.glanceImg.b, m.glancePills.b) + Math.min(m.colorImg.t, m.colorTitle.t)) / 2;
  const palIn = palette.pts[0];
  const palX = Math.min(laneR, palIn[0] + 26);
  add([[Math.min(ch1 - 18, vOut[0] + 26), vOut[1] + 6], [ch1, vOut[1] + 40], [ch1 + 2, (vOut[1] + gapD) / 2], [ch1, gapD - 34],
    [ch1 + 40, gapD], [(ch1 + palX) / 2, gapD + 4], [palX - 36, gapD + 2], [palX, gapD + 34],
    [palX + 1, palIn[1] - 30], [palIn[0] + 8, palIn[1] - 3]]);
  add(palette.pts, { name: 'palette', obj: palette, y: palette.cy });

  /* 3. down from the palette and straight left along the gap, then down onto the glasses' bridge */
  const palOut = palette.pts[palette.pts.length - 1];
  const gapE = (Math.max(m.colorImg.b, m.colorPills.b) + Math.min(m.iconArt.t, m.iconTitle.t)) / 2;
  const aIn = ar.pts[0];
  const overIcon = arBeside ? Math.min(m.iconTitle.t - 24, aIn[1] - 6) : aIn[1] - 8;
  const runY = Math.min(gapE, overIcon);
  add([[palOut[0] - 2, palOut[1] + 10], [palOut[0] - 24, runY], [(palOut[0] + aIn[0]) / 2, runY + 4], [aIn[0] + 40, runY + 2],
    [aIn[0] + 6, Math.max(runY + 22, aIn[1] - 14)], [aIn[0], aIn[1] - 4]]);
  add(ar.pts, { name: 'ar', obj: ar, y: ar.cy });

  /* 4. down from between the lenses (beside the comic), left in the gap above Games, onto the
        controller's left shoulder */
  const aOut = ar.pts[ar.pts.length - 1];
  const ch2 = arBeside ? Math.max(aOut[0] + 14, (Math.max(m.iconDesc.r, m.iconPills.r) + m.iconArt.l) / 2) : m.iconArt.l - 22;
  const gapF = (Math.max(m.iconArt.b, m.iconPills.b) + m.gamesTitle.t) / 2;
  const cIn = ctrl.pts[0];
  add([[aOut[0] + (ch2 - aOut[0]) / 2, aOut[1] + 14], [ch2, aOut[1] + 40], [ch2 + 2, (aOut[1] + gapF) / 2], [ch2, gapF - 30],
    [ch2 - 40, gapF], [(ch2 + cIn[0]) / 2, gapF + 3], [cIn[0] + 44, gapF + 2], [cIn[0] + 8, cIn[1] - 10]]);
  add(ctrl.pts, { name: 'controller', obj: ctrl, y: ctrl.cy });

  /* 5. left over the Games title, down the left side past the games, along the gap above
        Research, and a loop around it */
  const cOut = ctrl.pts[ctrl.pts.length - 1];
  const rt = m.researchTitle;
  const gapG = (m.gamesChoices.b + rt.t) / 2;
  const overGames = Math.min(cOut[1] - 6, m.gamesTitle.t - 14);
  add([[cOut[0] - 14, cOut[1] - 4], [(cOut[0] + laneL) / 2, overGames], [laneL + 36, overGames + 2], [laneL, m.gamesTitle.b + 16],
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
  return { all, stops, popper, vr, palette, ar, ctrl, laneL, laneR };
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

  /* small line details that appear once an object is whole: paint wells, the AR panel, the
     controller's d-pad and buttons. Each sits in a wrapper that does the pop; the shape inside
     carries the object's transform */
  deco.textContent = '';
  const pal = r.palette, ar = r.ar, ct = r.ctrl, vh = r.vr;
  const g = (cls) => { const n = document.createElementNS(NS, 'g'); n.setAttribute('class', cls); deco.appendChild(n); return n; };
  const item = (parent, obj, tag, attrs, i, step) => {
    const w = document.createElementNS(NS, 'g');
    w.style.transitionDelay = `${i * step}ms`;
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    n.setAttribute('transform', `translate(${obj.ox.toFixed(1)} ${obj.oy.toFixed(1)}) scale(${obj.s.toFixed(4)})`);
    n.setAttribute('stroke-width', (1.3 / obj.s).toFixed(2));
    w.appendChild(n);
    parent.appendChild(w);
  };
  const shine = g('rb-deco rb-shine');
  ICONS.vr.shine.forEach((d, i) => item(shine, vh, 'path', { d }, i, 60));
  const paint = g('rb-deco rb-paint');
  ICONS.palette.wells.forEach(([x, y, rr], i) => item(paint, pal, 'circle', { cx: x, cy: y, r: rr }, i, 70));
  const hud = g('rb-deco rb-hud');
  ICONS.ar.hud.forEach((d, i) => item(hud, ar, 'path', { d }, i, 70));
  const pad = g('rb-deco rb-pad');
  let n = 0;
  ICONS.controller.dpad.forEach((d) => item(pad, ct, 'path', { d }, n++, 50));
  ICONS.controller.buttons.forEach(([x, y]) => item(pad, ct, 'circle', { cx: x, cy: y, r: 3 }, n++, 50));
  ICONS.controller.small.forEach((d) => item(pad, ct, 'path', { d }, n++, 50));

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
  state = { L, stops, K, maxScroll, H: m.H, popper: r.popper, shine, paint, hud, pad, fired: false };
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
  state.shine.classList.toggle('is-on', whole('vr'));
  state.paint.classList.toggle('is-on', whole('palette'));
  state.hud.classList.toggle('is-on', whole('ar'));
  state.pad.classList.toggle('is-on', whole('controller'));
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
  state.shine.classList.add('is-on'); state.paint.classList.add('is-on'); state.hud.classList.add('is-on'); state.pad.classList.add('is-on');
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
