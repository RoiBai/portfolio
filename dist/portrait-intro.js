/*
  The portrait's opening, once per visit (per tab):
  1. the photo card starts black, close in on Ruiyuan;
  2. a white line draws her;
  3. black-and-white Ruiyuan fades in inside the outline;
  4. the camera pulls back while the background spreads out from her;
  5. hovering turns the photo to colour (home-profile.js, held back until the intro ends);
  6. the line lets go of the photo, travels to the two dogs and draws a small Ruiyuan beside them.

  The strokes were traced from the photo and are stored in card units (1600 x 1200, the card's 4:3 box
  as home-profile.css crops ruiyuan-clean.webp). An inline script in universe.html adds .rb-intro
  to <html> before first paint when the intro should play, so the card starts black.
*/
const D = {"w":1600,"h":1200,"face":[806.2,641.0],"centre":[824.8,688.2],"height":456.0,"paths":[
  {"id":"hair","d":"M662.9 801.0C667.8 793.0 672.7 785.0 677.7 777.0C682.6 769.0 688.3 760.7 692.5 752.9C696.2 746.0 699.5 739.2 701.7 732.6C703.7 726.6 707.1 718.2 705.4 715.0C704.4 713.0 701.3 712.3 699.0 712.2C696.1 712.2 690.2 716.7 689.7 715.9C689.0 715.0 697.3 707.1 700.8 703.0C704.0 699.1 707.9 696.3 710.1 691.9C712.4 686.9 713.5 680.1 713.8 674.3C714.0 668.7 714.5 660.3 711.9 657.6C709.9 655.7 705.8 656.1 702.6 656.7C699.0 657.4 692.2 663.0 691.6 662.3C690.8 661.3 700.3 651.1 704.5 646.6C708.0 642.7 712.8 640.7 714.7 636.4C716.8 631.6 716.3 624.7 715.6 618.8C714.9 612.6 711.8 606.3 710.1 600.3C708.4 594.6 708.5 587.5 705.4 583.6C702.7 580.2 697.7 577.9 693.4 577.2C688.8 576.5 679.3 581.3 678.6 580.0C677.8 578.3 690.5 569.3 696.2 564.2C701.6 559.4 707.5 555.8 711.9 550.4C716.5 544.7 718.9 537.7 723.0 530.9C727.7 523.3 732.5 514.1 738.7 506.9C745.1 499.6 752.7 492.5 760.9 487.5C769.1 482.4 778.6 479.0 787.8 476.4C796.8 473.8 806.2 472.0 815.5 471.7C824.7 471.4 834.3 472.6 843.2 474.5C852.1 476.4 861.1 479.1 869.2 482.8C877.1 486.5 884.7 491.0 891.4 496.7C898.3 502.6 904.5 510.0 909.9 518.0C915.4 526.3 919.9 536.0 923.7 545.7C927.7 555.7 930.4 566.3 933.0 577.2C935.7 588.7 937.6 601.1 939.5 613.2C941.3 625.5 942.7 638.1 944.1 650.2C945.4 662.1 946.7 674.2 947.8 685.4C948.8 695.7 949.5 706.2 950.6 715.0C951.4 722.2 950.8 729.0 953.3 734.4C955.7 739.3 960.3 743.0 964.4 746.5C968.4 749.8 973.5 751.5 977.4 754.8C981.2 758.0 984.2 762.2 987.6 765.9"},
  {"id":"fringe","d":"M841.4 480.1C836.8 481.9 832.5 483.6 827.5 485.6C821.6 487.9 814.6 490.2 808.1 493.0C801.3 496.0 794.2 499.3 787.8 503.2C781.3 507.0 774.7 511.1 769.2 516.1C763.9 521.0 759.2 527.1 755.4 532.8C751.9 537.9 748.9 543.2 747.1 548.5C745.3 553.4 745.2 558.4 744.3 563.3"},
  {"id":"strand","d":"M845.1 498.6C848.5 504.1 852.1 509.3 855.3 515.2C858.6 521.5 862.1 528.2 864.5 535.6C867.2 543.5 868.2 552.8 870.1 561.5"},
  {"id":"glasses","d":"M900.6 611.4C899.1 607.1 898.0 602.9 896.0 598.5C893.6 593.4 890.9 586.7 886.7 582.7C882.6 578.8 876.6 576.4 871.0 574.4C865.2 572.3 858.7 571.2 852.5 570.7C846.4 570.2 839.3 570.6 834.0 571.6C829.8 572.4 826.6 575.2 822.9 575.3C819.2 575.5 815.5 574.1 811.8 572.6C807.5 570.8 803.3 567.6 798.9 565.1C794.1 562.6 789.6 559.7 784.1 557.8C777.7 555.5 770.1 554.1 762.8 553.1C755.0 552.1 742.9 548.9 738.7 552.2C735.4 554.8 735.8 561.8 736.0 567.0C736.1 572.8 737.7 580.2 740.6 585.5C743.3 590.6 747.8 595.5 752.6 598.5C757.4 601.3 763.5 602.7 769.2 603.1C775.2 603.4 782.2 602.3 787.8 600.3C792.9 598.4 798.1 595.2 801.6 592.0C804.6 589.2 805.7 583.1 808.1 582.7C810.1 582.4 813.0 585.1 814.6 587.4C816.5 590.2 815.7 595.7 817.4 599.4C819.0 603.1 821.3 606.8 824.8 609.6C828.9 612.9 835.3 615.4 841.4 617.0C848.1 618.7 856.4 619.3 863.6 618.8C870.6 618.3 878.4 616.9 884.0 614.2C888.5 611.9 892.6 608.5 895.1 604.9C897.2 601.9 897.5 598.1 898.8 594.8"},
  {"id":"nose","d":"M805.3 597.5C805.6 601.2 805.6 604.9 806.2 608.6C806.9 612.4 807.6 616.6 809.0 619.7C810.2 622.3 813.4 624.0 813.7 626.2C813.9 628.3 812.6 631.3 810.9 632.7C808.9 634.3 804.7 634.5 801.6 634.5C798.5 634.5 795.1 633.7 792.4 632.7C789.9 631.8 787.6 630.7 785.9 629.0C784.2 627.3 783.4 624.7 782.2 622.5"},
  {"id":"mouth","d":"M768.3 649.3C772.3 649.6 776.2 649.8 780.4 650.2C784.8 650.7 789.8 651.3 794.2 652.1C798.4 652.9 802.6 653.9 806.2 654.9C809.3 655.7 811.8 656.7 814.6 657.6"},
  {"id":"face","d":"M738.7 598.5C737.5 605.2 735.9 611.9 735.0 618.8C734.1 625.8 733.1 633.1 733.2 640.1C733.2 646.7 733.8 653.3 735.0 659.5C736.3 665.6 737.6 671.8 740.6 677.1C743.5 682.3 748.3 686.6 752.6 691.0C756.9 695.3 761.4 699.7 766.5 703.0C771.6 706.2 777.2 708.8 783.1 710.4C789.4 712.0 796.6 712.5 803.5 712.2C810.5 711.9 818.0 710.4 824.8 708.5C831.2 706.7 837.5 704.4 843.2 701.1C848.9 697.9 854.5 693.8 859.0 689.1C863.4 684.5 866.9 678.8 870.1 673.4C873.1 668.3 875.3 662.2 877.5 657.6C879.2 654.1 880.6 651.5 882.1 648.4"},
  {"id":"ear","d":"M890.4 619.7C893.8 618.8 897.5 616.2 900.6 617.0C903.7 617.7 907.1 621.1 908.9 624.4C911.0 628.0 911.7 633.6 911.7 638.2C911.7 642.9 910.7 647.9 908.9 652.1C907.2 656.2 904.4 660.3 901.5 663.2C899.0 665.7 895.7 668.6 893.2 668.8C891.2 668.9 888.2 667.3 887.7 666.0C887.2 664.8 888.5 661.7 889.5 661.4C890.6 661.0 893.8 662.9 894.1 664.1C894.4 665.4 892.3 667.2 891.4 668.8"},
  {"id":"neck-left","d":"M754.5 700.2C754.1 707.6 754.0 714.8 753.5 722.4C753.1 730.5 752.9 738.6 751.7 747.4C750.3 757.5 746.7 768.7 745.2 779.8C743.6 791.2 741.8 802.9 742.4 814.9C743.1 827.6 746.3 840.9 749.8 853.8C753.4 866.8 759.1 879.7 763.7 892.6"},
  {"id":"collar-left","d":"M751.7 755.7C747.1 759.4 742.3 762.4 737.8 766.8C732.7 771.8 727.3 778.1 723.0 784.4C718.7 790.7 714.9 797.9 711.9 804.7C709.1 811.2 707.6 817.7 705.4 824.2"},
  {"id":"collar","d":"M867.3 691.9C867.3 698.7 867.5 705.6 867.3 712.2C867.1 718.5 866.9 725.0 866.4 730.7C865.9 735.7 863.9 739.3 864.5 744.6C865.4 752.4 871.1 762.9 874.7 772.4C878.5 782.3 881.8 802.0 886.7 802.9C890.5 803.5 895.5 793.6 899.7 788.1C904.4 781.8 908.5 773.0 913.6 766.8C918.1 761.2 923.4 756.9 928.4 752.0"},
  {"id":"placket","d":"M823.8 752.9C818.0 763.7 811.6 774.0 806.2 785.3C800.7 797.1 796.0 809.4 791.5 822.3C786.7 835.9 782.6 850.8 778.5 864.9C774.6 878.5 771.1 892.0 767.4 905.6"}
]};

const KEY = 'rb-portrait-intro:v1';
const NS = 'http://www.w3.org/2000/svg';
const root = document.documentElement;
const card = document.querySelector('.profile-portrait');
const slot = document.querySelector('.intro-me');
const dogs = [...document.querySelectorAll('.home-introduction .intro-dog')];

/* ---------- helpers ---------- */
const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeIn = t => t * t;
const wait = ms => new Promise(r => setTimeout(r, ms));
const tween = (ms, fn, ease = easeInOut) => new Promise(done => {
  const t0 = performance.now();
  const step = now => {
    const k = Math.min(1, (now - t0) / ms);
    fn(ease(k), k);
    if (k < 1) requestAnimationFrame(step); else done();
  };
  requestAnimationFrame(step);
});
const svgEl = (tag, attrs, parent) => {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
};
const div = (cls, parent) => {
  const n = document.createElement('div');
  n.className = cls;
  if (parent) parent.appendChild(n);
  return n;
};
const setMask = (node, v) => { node.style.webkitMaskImage = v; node.style.maskImage = v; };
/* soft-edged circle; r may start negative so nothing shows at k = 0 */
const radial = (x, y, r, f) =>
  `radial-gradient(circle at ${x}px ${y}px, #000 ${Math.max(0, r)}px, transparent ${Math.max(0.01, r + f)}px)`;
const inView = n => {
  const b = n.getBoundingClientRect();
  return b.bottom > 0 && b.top < innerHeight && b.right > 0 && b.left < innerWidth;
};
function hide(paths) {
  paths.forEach(p => {
    p._L = p.getTotalLength();
    p.style.strokeDasharray = `${p._L} ${p._L}`;
    p.style.strokeDashoffset = p._L;
  });
}
/* draw strokes one after another, the pen lifting between them; time shared out by length */
async function draw(paths, total, gap) {
  const sum = paths.reduce((a, p) => a + p._L, 0);
  for (const p of paths) {
    await tween(Math.max(110, total * p._L / sum), k => (p.style.strokeDashoffset = p._L * (1 - k)));
    await wait(gap);
  }
}
function pagePoint(path, at) {
  const p = path.getPointAtLength(at), m = path.getScreenCTM();
  return [m.a * p.x + m.c * p.y + m.e + scrollX, m.b * p.x + m.d * p.y + m.f + scrollY];
}
function pageRect(n) {
  const r = n.getBoundingClientRect();
  return { left: r.left + scrollX, top: r.top + scrollY, right: r.right + scrollX, bottom: r.bottom + scrollY };
}
/* smooth curve through points (Catmull-Rom as cubic Béziers) */
function smooth(pts) {
  const P = [pts[0], ...pts, pts[pts.length - 1]], f = n => n.toFixed(1);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < P.length - 2; i++) {
    const [a, b, c, e] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d;
}
/* out of the bottom of the photo, through the column gap, along the quiet strip under
   the dogs' line of text, and up into the small head */
function route(S, E, c, s) {
  const below = s.bottom + 20;
  if (below > c.bottom + 60) {
    const gx = c.right + 22;
    return smooth([S, [S[0] + 10, c.bottom + 34], [gx, Math.min(below - 30, c.bottom + 150)],
      [gx + 40, below], [(gx + E[0]) / 2, below + 6], [E[0] - 60, below + 2], E]);
  }
  return smooth([S, [(S[0] + E[0]) / 2, Math.max(S[1], E[1]) + 80], E]);
}
function hop(nodes) {
  nodes.forEach((n, i) => n.animate([
    { transform: 'translateY(0) rotate(0)' },
    { transform: `translateY(-6px) rotate(${i % 2 ? 5 : -5}deg)`, offset: 0.35 },
    { transform: 'translateY(0) rotate(0)' },
  ], { duration: 560, delay: 120 + i * 130, easing: 'ease-out' }));
}
function finish() {
  if (!slot || !slot._drawn) setTimeout(() => { if (!slot || !slot.classList.contains('is-ready')) document.dispatchEvent(new CustomEvent('rb:head-drawn')); }, 0);
  root.classList.remove('rb-intro');
  card.classList.remove('rb-playing');
  try { sessionStorage.setItem(KEY, '1'); } catch {}
  document.dispatchEvent(new CustomEvent('rb:intro-done'));
}

/* ---------- the intro ---------- */
async function play() {
  const imgs = [...card.querySelectorAll(':scope > img')];
  const bwImg = card.querySelector('.portrait-bw');
  if (!imgs.length || !bwImg) return finish();
  await Promise.all(imgs.map(i => i.decode().catch(() => {})));
  if (!inView(card)) return finish();

  /* layers: camera stage > [background (the two existing photos), person cutout, line] */
  card.classList.add('rb-playing');
  const stage = div('rb-stage');
  const bg = div('rb-bg', stage);
  imgs.forEach(i => bg.appendChild(i));
  const person = div('rb-person', stage);
  const shape = div('rb-person-shape', person);
  const cut = bwImg.cloneNode();
  cut.alt = '';
  cut.removeAttribute('fetchpriority');
  shape.appendChild(cut);
  const lineSvg = svgEl('svg', { class: 'rb-lines', viewBox: `0 0 ${D.w} ${D.h}`, preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' }, stage);
  const paths = D.paths.map(p => svgEl('path', { d: p.d }, lineSvg));
  card.prepend(stage);

  const r = card.getBoundingClientRect();
  const k = r.width / D.w, W = r.width, H = r.height;
  paths.forEach(p => p.setAttribute('stroke-width', (1.5 / k).toFixed(2)));
  hide(paths);
  const headPaths = slot ? [...slot.querySelectorAll('path')] : [];
  hide(headPaths);
  if (slot) slot.classList.add('is-ready');

  const pc = [D.centre[0] * k, D.centre[1] * k];
  const far = (x, y) => Math.max(Math.hypot(x, y), Math.hypot(W - x, y), Math.hypot(x, H - y), Math.hypot(W - x, H - y));

  /* 1. black, the camera close in on her */
  const Z0 = Math.min(2.6, 0.84 * H / (D.height * k));
  const T0 = [-(pc[0] - W / 2) * Z0, -(pc[1] - H / 2) * Z0];
  const camera = t => {
    stage.style.transform = `translate(${T0[0] * (1 - t)}px, ${T0[1] * (1 - t)}px) scale(${Z0 + (1 - Z0) * t})`;
  };
  camera(0);
  await wait(600);

  /* 2. the line draws her */
  await draw(paths, 2300, 40);
  await wait(200);

  /* 3. black-and-white Ruiyuan fades in inside the outline */
  person.style.opacity = '0';
  person.classList.add('is-on');
  await tween(1500, t => (person.style.opacity = t), easeInOut);
  person.style.opacity = '';
  await wait(150);

  /* 4. pull back while the background spreads out from her */
  const rb = far(...pc);
  setMask(bg, radial(...pc, -1, 1));
  bg.classList.add('is-on');
  await Promise.all([
    tween(1900, camera),
    tween(1800, t => setMask(bg, radial(...pc, (rb + 110) * t - 110, 110))),
  ]);
  setMask(bg, 'none');
  stage.style.transform = '';
  person.remove();
  finish();
  await wait(500);

  /* 6. the line lets go of the photo and travels to the dogs */
  const last = paths[paths.length - 1];
  paths.slice(0, -1).forEach(p => p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, fill: 'forwards' }));
  const drawHead = async () => {
    if (!headPaths.length || slot._drawn) return;
    slot._drawn = true;
    await draw(headPaths, 1300, 25);
    document.dispatchEvent(new CustomEvent('rb:head-drawn'));
    hop([...dogs, slot]);
  };
  if (!slot || !inView(slot)) {
    await last.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, fill: 'forwards' }).finished;
    lineSvg.remove();
    if (slot) {
      // phones: the dogs are further down, so the small head draws itself when they scroll into view
      const io = new IntersectionObserver(es => {
        if (es.some(e => e.isIntersecting)) { io.disconnect(); drawHead(); }
      }, { threshold: 0.9 });
      io.observe(slot);
    }
    return;
  }
  const S = pagePoint(last, last._L), E = pagePoint(headPaths[0], 0);
  const doc = document.documentElement;
  const ov = svgEl('svg', { class: 'rb-travel', width: doc.scrollWidth, height: doc.scrollHeight, 'aria-hidden': 'true', focusable: 'false' });
  document.body.appendChild(ov);
  const trail = svgEl('path', { d: route(S, E, pageRect(card), pageRect(slot)), 'stroke-width': 1.5 }, ov);
  const L = trail.getTotalLength(), Lc = Math.min(190, L * 0.3);
  trail.style.strokeDasharray = `${Lc} ${L + Lc}`;
  trail.style.strokeDashoffset = Lc;
  // the last stroke runs off its end and becomes the travelling line
  await tween(420, t => (last.style.strokeDashoffset = -last._L * t), easeIn);
  lineSvg.remove();
  let landed = false;
  await tween(1700, t => {
    const front = t * (L + Lc);
    trail.style.strokeDashoffset = Lc - front;
    if (!landed && front >= L) { landed = true; drawHead(); }
  });
  ov.remove();
}

if (card) {
  window.__rbIntro = true;
  if (root.classList.contains('rb-intro')) play().catch(finish);
}
