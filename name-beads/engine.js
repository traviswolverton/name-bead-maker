// Name beads: brush lettering, bead solids and the 3MF writer. No page code here, so it also runs in Node (see test.js).
// Needs ClipperLib, earcut, fflate, DATA, FONTS and PRINTERS to be loaded first. Lengths are millimetres unless a comment says otherwise.
const Beads = (() => {
  const THICK = 12, INLAY = 0.6, CHAMFER = 0.6, NOZZLE = 0.42, SLANT = 0.2;

  // ---- lettering ----------------------------------------------------------
  // Each letter is a list of brush strokes on a 100-high grid, y down. "l" is straight, "c" is a curve through the
  // points. A number after the points is the stroke width (default 19).
  const stem = ['l', [13, -2, 11, 102]];
  const O = ['c', [46, 8, 24, 14, 10, 44, 13, 78, 30, 93, 50, 82, 61, 50, 55, 18, 36, 6]];
  const P = ['c', [2, 9, 34, 6, 57, 22, 48, 46, 16, 57]];
  const C = ['c', [64, 26, 52, 9, 32, 11, 13, 40, 12, 74, 28, 93, 48, 90, 64, 74]];
  const GLYPHS = {
    A: [['l', [3, 102, 34, 0]], ['l', [38, -2, 60, 102]], ['l', [10, 69, 62, 65], 14]],
    B: [stem, ['c', [2, 9, 34, 6, 55, 20, 44, 40, 16, 48]], ['c', [16, 47, 46, 50, 62, 70, 46, 90, 2, 94]]],
    C: [C],
    D: [stem, ['c', [2, 9, 34, 9, 60, 36, 56, 70, 34, 90, 0, 94]]],
    E: [stem, ['l', [3, 9, 62, 5]], ['l', [10, 50, 55, 47], 17], ['l', [3, 93, 62, 89]]],
    F: [stem, ['l', [3, 9, 64, 5]], ['l', [10, 52, 55, 49], 17]],
    G: [['c', [64, 24, 52, 9, 32, 11, 13, 40, 12, 74, 27, 92, 46, 86, 58, 66]], ['l', [34, 57, 68, 53], 16], ['l', [59, 54, 56, 106], 17]],
    H: [stem, ['l', [59, -3, 57, 102]], ['l', [8, 53, 62, 48], 17]],
    I: [['l', [30, -3, 28, 103], 21]],
    J: [['c', [50, -3, 50, 40, 48, 72, 34, 92, 16, 90, 3, 72]]],
    K: [stem, ['l', [64, -3, 17, 58]], ['l', [27, 42, 64, 104]]],
    L: [stem, ['l', [3, 93, 60, 89]]],
    M: [['l', [5, 102, 14, -2], 17], ['l', [15, 0, 40, 70], 17], ['l', [40, 70, 68, -2], 17], ['l', [69, -3, 74, 102], 17]],
    N: [['l', [9, 103, 12, 0]], ['l', [14, 0, 54, 98]], ['l', [57, 101, 61, -8], 17]],
    O: [O],
    P: [stem, P],
    Q: [O, ['l', [36, 66, 66, 108], 16]],
    R: [stem, P, ['l', [27, 52, 64, 105]]],
    S: [['c', [64, 18, 48, 7, 26, 11, 15, 27, 27, 43, 48, 56, 57, 74, 44, 91, 22, 95, 1, 84]]],
    T: [['l', [-3, 10, 68, 5]], ['l', [34, 6, 32, 104]]],
    U: [['c', [11, -3, 10, 40, 14, 78, 30, 93, 48, 82, 57, 46, 59, -4]]],
    V: [['l', [5, -3, 32, 100]], ['l', [32, 100, 64, -5]]],
    W: [['l', [2, -3, 18, 100], 17], ['l', [19, 100, 41, 26], 16], ['l', [41, 26, 56, 100], 16], ['l', [57, 100, 82, -5], 17]],
    X: [['l', [5, -3, 61, 103]], ['l', [64, -4, 3, 103]]],
    Y: [['l', [4, -3, 33, 54]], ['l', [65, -5, 31, 58]], ['l', [32, 48, 30, 104]]],
    Z: [['l', [4, 10, 62, 6]], ['l', [58, 6, 9, 92]], ['l', [3, 94, 65, 89]]],
    0: [O],
    1: [['l', [8, 24, 36, 4], 16], ['l', [36, -3, 34, 103], 20]],
    2: [['c', [5, 24, 20, 8, 42, 8, 55, 24, 47, 46, 28, 68, 8, 92]], ['l', [2, 94, 64, 89]]],
    3: [['c', [5, 14, 26, 6, 50, 12, 52, 34, 24, 47]], ['c', [24, 47, 54, 54, 58, 78, 36, 95, 2, 88]]],
    4: [['l', [42, -3, 6, 66], 17], ['l', [1, 69, 68, 64], 17], ['l', [49, 32, 46, 104]]],
    5: [['l', [14, 9, 62, 5]], ['l', [16, 4, 12, 48], 17], ['c', [8, 47, 36, 42, 58, 60, 50, 86, 24, 96, 1, 86]]],
    6: [['c', [56, 4, 30, 20, 12, 52, 14, 82, 34, 94, 55, 78, 48, 54, 28, 52, 13, 66]]],
    7: [['l', [2, 10, 64, 6]], ['l', [60, 5, 22, 104]]],
    8: [['c', [36, 48, 14, 34, 18, 12, 38, 6, 56, 18, 48, 38, 24, 52, 10, 72, 24, 94, 48, 92, 58, 72, 44, 54, 28, 44], 17]],
    9: [['c', [55, 34, 42, 48, 20, 46, 11, 26, 26, 7, 48, 10, 57, 34, 50, 68, 30, 104]]],
    '!': [['l', [33, -10, 30, 56], 22], ['l', [28, 88, 27, 102], 21]],
    '-': [['l', [4, 54, 64, 48], 20]],
  };
  // The marquee style: even, sharp-cornered strokes on the same grid, 23 wide. "p" is straight lines with sharp corners.
  // A 1 at the end gives the stroke a spiked foot.
  const post = ['l', [12, 0, 12, 100]], ring = ['c', [42, 11.5, 30, 11.5, 16, 26, 11, 50, 16, 74, 30, 88.5, 42, 88.5, 56, 74, 61, 50, 56, 26, 42, 11.5, 30, 11.5]];
  const bowl = ['c', [8, 11.5, 34, 12, 50, 31, 36, 51, 8, 54]];
  const MARQUEE = {
    A: [['p', [4, 100, 35, 4, 66, 100], 1], ['l', [18, 75, 52, 75]]],
    B: [post, ['c', [8, 11.5, 36, 12, 52, 28, 38, 45, 8, 48]], ['c', [8, 48, 40, 50, 59, 69, 42, 88, 8, 88.5]]],
    C: [['c', [60, 27, 47, 12, 30, 13, 14, 34, 12, 64, 26, 87, 46, 88, 62, 72]]],
    D: [post, ['c', [8, 11.5, 32, 13, 54, 36, 54, 66, 34, 87, 8, 88.5]]],
    E: [post, ['l', [8, 11.5, 58, 11.5]], ['l', [8, 50, 50, 50]], ['l', [8, 88.5, 60, 88.5]]],
    F: [post, ['l', [8, 11.5, 58, 11.5]], ['l', [8, 52, 50, 52]]],
    G: [['c', [60, 27, 47, 12, 30, 13, 14, 34, 12, 64, 26, 87, 46, 87, 58, 72]], ['p', [38, 58, 59, 58, 59, 98]]],
    H: [post, ['l', [60, 0, 60, 100], 1], ['l', [12, 50, 60, 50]]],
    I: [['l', [30, 0, 30, 100]]],
    J: [['c', [46, 0, 46, 40, 44, 72, 28, 88, 12, 80, 4, 64]]],
    K: [post, ['l', [60, -2, 16, 56]], ['l', [26, 42, 62, 98], 1]],
    L: [post, ['l', [8, 88.5, 58, 88.5]]],
    M: [['p', [8, 100, 14, 0, 40, 64, 66, 0, 72, 100], 1]],
    N: [['p', [60, 0, 60, 100, 12, 0, 12, 100]]],
    O: [ring],
    P: [post, bowl],
    Q: [ring, ['l', [40, 62, 62, 98], 1]],
    R: [post, bowl, ['l', [26, 50, 60, 98], 1]],
    S: [['c', [60, 24, 48, 12, 28, 12, 14, 27, 24, 43, 46, 56, 56, 73, 42, 88, 22, 88, 8, 75]]],
    T: [['l', [0, 11.5, 64, 11.5]], ['l', [32, 8, 32, 98], 1]],
    U: [['c', [12, 0, 12, 40, 16, 74, 34, 88.5, 52, 74, 57, 40, 57, 0]]],
    V: [['p', [6, 0, 34, 94, 62, 0]]],
    W: [['p', [4, 0, 20, 94, 41, 30, 62, 94, 78, 0]]],
    X: [['l', [62, 0, 6, 100]], ['l', [6, 0, 60, 98], 1]],
    Y: [['p', [4, 0, 33, 52, 62, 0]], ['l', [33, 46, 33, 98], 1]],
    Z: [['p', [6, 11.5, 56, 11.5, 8, 88.5, 62, 88.5]]],
    0: [ring],
    1: [['l', [34, 0, 34, 98], 1], ['l', [8, 25, 34, 9]]],
    2: [['c', [8, 28, 20, 13, 40, 12, 54, 27, 46, 48, 28, 68, 12, 86]], ['l', [4, 88.5, 60, 88.5]]],
    3: [['c', [8, 16, 28, 11.5, 50, 16, 50, 36, 24, 47]], ['c', [24, 47, 52, 54, 54, 76, 36, 88.5, 6, 84]]],
    4: [['p', [40, 0, 8, 66, 66, 66]], ['l', [48, 36, 48, 98], 1]],
    5: [['p', [58, 11.5, 16, 11.5, 14, 50]], ['c', [12, 46, 36, 42, 56, 60, 48, 84, 26, 89, 6, 80]]],
    6: [['c', [56, 6, 30, 22, 13, 52, 16, 80, 34, 89, 54, 76, 50, 56, 32, 50, 16, 62]]],
    7: [['p', [4, 11.5, 56, 11.5, 26, 98], 1]],
    8: [['c', [40, 11.5, 30, 11.5, 18, 24, 20, 38, 36, 47, 51, 38, 53, 24, 42, 11.5, 30, 11.5]], ['c', [42, 47, 30, 47, 13, 62, 16, 80, 34, 88.5, 52, 80, 57, 64, 44, 48, 30, 47]]],
    9: [['c', [10, 94, 36, 78, 53, 48, 50, 20, 32, 11, 12, 24, 16, 44, 34, 50, 50, 38]]],
    '!': [['l', [30, -4, 30, 44], 1], ['l', [30, 81, 30, 104]]],
    '-': [['l', [6, 50, 62, 50]]],
  };
  const STYLES = [['safari', 'Safari'], ['rockstar', 'Rockstar'], ...Object.entries(FONTS).map(([id, f]) => [id, f.label])];
  const HEART = '♥', PAW = '🐾', KISS = '💋';

  const S = 1000;                                        // Clipper works in whole microns
  const { Clipper, ClipperOffset, ClipType: CT, PolyType: PT, PolyFillType: PF, PolyTree, JoinType: JT, EndType: ET } = ClipperLib;
  const toInt = (p) => p.map(([x, y]) => ({ X: Math.round(x * S), Y: Math.round(y * S) }));

  function clip(type, a, b = [], tree = false) {
    const c = new Clipper();
    c.StrictlySimple = true;
    c.AddPaths(a, PT.ptSubject, true);
    if (b.length) c.AddPaths(b, PT.ptClip, true);
    const out = tree ? new PolyTree() : [];
    c.Execute(type, out, PF.pftNonZero, PF.pftNonZero);
    return out;
  }
  const union = (a, b) => clip(CT.ctUnion, a, b);
  const minus = (a, b) => clip(CT.ctDifference, a, b);
  function grow(paths, mm) {
    const o = new ClipperOffset(2, 0.01 * S), out = [];
    o.AddPaths(paths, JT.jtRound, ET.etClosedPolygon);
    o.Execute(out, mm * S);
    return out;
  }
  const open = (p, w) => grow(grow(p, -w / 2), w / 2);    // drop parts thinner than w
  const close = (p, w) => grow(grow(p, w / 2), -w / 2);   // fill gaps thinner than w
  const tidy = (p) => Clipper.CleanPolygons(p, 0.012 * S).filter((r) => r.length > 2);

  function random(seed) {                                 // same letter, same bristles, every time
    let a = seed * 2654435761 >>> 0;
    return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }

  function centreline(kind, f) {
    const p = [];
    for (let i = 0; i < f.length; i += 2) p.push([f[i], f[i + 1]]);
    if (kind === 'p') return p.flatMap((q, i) => i ? centreline('l', [...p[i - 1], ...q]).slice(1) : [q]);
    if (kind === 'l') {
      const [[x, y], [u, v]] = p, n = 14;
      return Array.from({ length: n + 1 }, (_, i) => [x + (u - x) * i / n, y + (v - y) * i / n]);
    }
    const q = [p[0].map((v, k) => 2 * v - p[1][k]), ...p, p.at(-1).map((v, k) => 2 * v - p.at(-2)[k])], out = [];
    for (let i = 1; i < q.length - 2; i++) for (let j = 0; j < 9; j++) {
      const t = j / 9;
      out.push([0, 1].map((k) => 0.5 * (2 * q[i][k] + (q[i + 1][k] - q[i - 1][k]) * t + (2 * q[i - 1][k] - 5 * q[i][k] + 4 * q[i + 1][k] - q[i + 2][k]) * t * t + (3 * q[i][k] - q[i - 1][k] - 3 * q[i + 1][k] + q[i + 2][k]) * t ** 3)));
    }
    return [...out, p.at(-1)];
  }

  // One brush stroke: a ribbon with torn bristles at both ends and a few nicks along the edges.
  function brush([kind, f, width = 19], rnd) {
    const w = width * 1.16;
    const c = centreline(kind, f), n = c.length, L = [], R = [];
    const dir = c.map((_, i) => {
      const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
    });
    c.forEach(([x, y], i) => {
      const [dx, dy] = dir[i], t = i / (n - 1), h = w / 2 * (0.94 + 0.12 * Math.sin(t * 5 + f[0]));
      const a = h + (rnd() < 0.3 ? rnd() * 2 : 0), b = h + (rnd() < 0.3 ? rnd() * 2 : 0);
      L.push([x + dy * a, y - dx * a]); R.push([x - dy * b, y + dx * b]);
    });
    const torn = (from, to, [dx, dy], reach) => {           // bristle tips between two corners, pointing along (dx, dy)
      const k = 4, out = [];
      for (let i = 0; i < k; i++) {
        const tip = reach * (0.25 + 0.75 * rnd()), at = (i + 0.35 + 0.3 * rnd()) / k, dip = -3.5 * rnd();
        out.push([from[0] + (to[0] - from[0]) * at + dx * tip, from[1] + (to[1] - from[1]) * at + dy * tip]);
        if (i < k - 1) { const m = (i + 1) / k; out.push([from[0] + (to[0] - from[0]) * m + dx * dip, from[1] + (to[1] - from[1]) * m + dy * dip]); }
      }
      return out;
    };
    const e = dir[n - 1], s = dir[0].map((v) => -v);
    return [...L, ...torn(L[n - 1], R[n - 1], e, 17), ...R.reverse(), ...torn(R[n - 1], L[0], s, 11)];
  }

  // One marquee stroke as closed outlines: an even band, and a triangle for the spike.
  function band([kind, f, spike]) {
    const c = centreline(kind, f), n = c.length, w = 11.5, o = new ClipperOffset(2.5, 0.01 * S), out = [];
    o.AddPath(toInt(c), JT.jtMiter, ET.etOpenButt);
    o.Execute(out, w * S);
    const all = out.map((r) => r.map((q) => [q.X / S, q.Y / S]));
    if (spike) {
      const [x, y] = c[n - 1], [u, v] = c[n - 2], d = Math.hypot(x - u, y - v), dx = (x - u) / d, dy = (y - v) / d;
      const at = (along, side) => [x + dx * along + dy * side, y + dy * along - dx * side];
      const foot = [at(-2, w), at(24, w), at(0, -w), at(-2, -w)];
      all.push(Clipper.Orientation(toInt(foot)) === Clipper.Orientation(out[0]) ? foot : foot.reverse());
    }
    return all;
  }
  // Light bulbs evenly along the strokes, skipping any that would touch another.
  function bulbs(strokes) {
    const out = [];
    for (const [kind, f] of strokes) {
      const c = centreline(kind, f), at = [0];
      for (let i = 1; i < c.length; i++) at.push(at[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
      const long = at.at(-1), n = Math.max(1, Math.round((long - 12) / 18));
      for (let j = 0; j <= n; j++) {
        const s = 6 + (long - 12) * j / n, i = Math.max(1, at.findIndex((v) => v >= s)), t = (s - at[i - 1]) / (at[i] - at[i - 1]);
        const p = [0, 1].map((k) => c[i - 1][k] + (c[i][k] - c[i - 1][k]) * t);
        if (out.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > 14)) out.push(p);
      }
    }
    return out;
  }

  const ellipse = (x, y, a, b, turn = 0) => Array.from({ length: 40 }, (_, i) => {
    const t = i * Math.PI / 20, u = a * Math.cos(t), v = b * Math.sin(t);
    return [x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn)];
  });

  const cache = new Map();
  // Outline of a character as Clipper paths, centred on 0,0, y up, about 1 unit = 1 mm at 100 high. In the marquee style
  // the result also has .bulbs, the middles of its lights.
  function glyph(ch, font = 'safari') {
    const symbol = ch === HEART || ch === PAW || ch === KISS, key = symbol ? ch : font + ch;
    if (cache.has(key)) return cache.get(key);
    let paths, lights = [];
    if (ch === HEART) {
      paths = [Array.from({ length: 80 }, (_, i) => { const t = i * Math.PI / 40; return [3 * 16 * Math.sin(t) ** 3, -3 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; })];
    } else if (ch === PAW) {
      paths = [ellipse(0, 24, 27, 21), ellipse(-14, 34, 14, 13), ellipse(14, 34, 14, 13), ellipse(-37, -4, 10, 15, -0.35), ellipse(-14, -26, 11, 17, -0.1), ellipse(14, -26, 11, 17, 0.1), ellipse(37, -4, 10, 15, 0.35)];
    } else if (ch === KISS) {
      paths = DATA.kiss.map((r) => Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i] / 100, -r[2 * i + 1] / 100]));
    } else if (FONTS[font]) {
      paths = FONTS[font].glyphs[ch].map((r) => Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i], r[2 * i + 1]]));
    } else if (font === 'rockstar') {
      paths = MARQUEE[ch].flatMap(band);
      lights = bulbs(MARQUEE[ch]);
    } else {
      const rnd = random(ch.charCodeAt(0) * 7 + 3);
      paths = GLYPHS[ch].map((s) => brush(s, rnd).map(([x, y]) => [x - y * SLANT, y]));
    }
    let p = paths.map((r) => toInt(r.map(([x, y]) => [x, -y])));
    if (symbol && ch !== KISS || font === 'safari') p = p.map((r) => Clipper.Orientation(r) ? r : r.reverse());   // brush strokes add up; elsewhere holes stay holes
    p = union(p);
    const b = Clipper.GetBounds(p), cx = (b.left + b.right) / 2, cy = (b.top + b.bottom) / 2;
    p = p.map((r) => r.map((q) => ({ X: q.X - cx, Y: q.Y - cy })));
    p.bulbs = lights.map(([x, y]) => [x - cx / S, -y - cy / S]);
    cache.set(key, p);
    return p;
  }

  const known = (ch) => ch in GLYPHS || ch === HEART || ch === PAW || ch === KISS;
  // What was typed, as beads: upper case, accents dropped, anything that cannot be drawn left out.
  const parse = (text) => Array.from(text.normalize('NFD').toUpperCase().replace(/[\u0300-\u036f\ufe0f]/g, '').replace(/[❤♡]/gu, HEART)).filter(known);

  const circle = (r, n = 128) => toInt(Array.from({ length: n }, (_, i) => [r * Math.cos(i * 2 * Math.PI / n), r * Math.sin(i * 2 * Math.PI / n)]));

  // A year or a range such as 2026-2027, stacked in two lines with a short dash between. Same centring as glyph().
  function yearGlyph(text, font) {
    const key = `year ${font} ${text}`;
    if (cache.has(key)) return cache.get(key);
    const lines = text.split('-'), all = [];
    lines.forEach((line, i) => {
      let x = 0;
      const row = [];
      for (const ch of line) {
        const g = glyph(ch, font), b = Clipper.GetBounds(g);
        row.push(...g.map((q) => q.map((p) => ({ X: p.X - b.left + x, Y: p.Y }))));
        x += b.right - b.left + 9 * S;
      }
      const y = lines.length > 1 ? (i ? -72 : 72) * S : 0;
      all.push(...row.map((q) => q.map((p) => ({ X: Math.round(p.X - (x - 9 * S) / 2), Y: p.Y + y }))));
    });
    if (lines.length > 1) all.push(toInt([[-26, -6], [26, -6], [28, 6], [-24, 6]]));
    const p = union(all);
    cache.set(key, p);
    return p;
  }
  const parseYear = (t) => { const m = String(t).trim().replace(/[\u2013\u2014/ ]+/g, '-').match(/^(\d{1,4})(?:-+(\d{1,4}))?$/); return m ? m.slice(1).filter(Boolean).join('-') : ''; };

  // ---- bead shapes --------------------------------------------------------
  // Every shape is as wide as the bead size and has one unbroken stretch along the cord hole. mid is where the letter goes.
  const SHAPES = [['round', 'Round'], ['star', 'Star'], ['heart', 'Heart'], ['hexagon', 'Hexagon'], ['square', 'Square'], ['flower', 'Flower']];
  const outlines = new Map();
  function outline(shape, size) {
    const key = shape + size;
    if (outlines.has(key)) return outlines.get(key);
    const R = size / 2, turn = (n, r, from = Math.PI / 2) => Array.from({ length: n }, (_, i) => [r(i) * Math.cos(from + i * 2 * Math.PI / n), r(i) * Math.sin(from + i * 2 * Math.PI / n)]);
    const soft = (p, r) => grow(grow(grow([toInt(p)], -r), 2 * r), -r);        // round the corners, inside and out
    let p, mid = 0;
    if (shape === 'star') p = soft(turn(10, (i) => i % 2 ? R * 0.76 : R * 1.3), size * 0.125);
    else if (shape === 'heart') { p = soft(Array.from({ length: 120 }, (_, i) => { const t = i * Math.PI / 60; return [R * Math.sin(t) ** 3, R / 16 * (13.5 * Math.cos(t) - 4.2 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; }), size * 0.13); mid = size * -0.02; }
    else if (shape === 'hexagon') p = soft(turn(6, () => R * 1.04, 0), size * 0.06);
    else if (shape === 'square') p = soft([[-R, -R], [R, -R], [R, R], [-R, R]].map((q) => q.map((v) => v * 0.94)), size * 0.13);
    else if (shape === 'flower') p = close(union([circle(R * 0.72), ...turn(6, () => R * 0.62).map(([x, y]) => circle(R * 0.38, 64).map((q) => ({ X: q.X + Math.round(x * S), Y: q.Y + Math.round(y * S) })))]), size * 0.08);
    else p = [circle(R)];
    if (shape !== 'round') {                                // as wide as asked, and centred
      const b = Clipper.GetBounds(p), k = shape === 'square' ? 1 : size * S / (b.right - b.left), cy = (b.top + b.bottom) / 2;
      p = tidy(p.map((r) => r.map((q) => ({ X: Math.round((q.X - (b.left + b.right) / 2) * k), Y: Math.round((q.Y - cy) * k) }))));
      mid = (mid - cy / S) * k;
    }
    const out = { p, mid, far: (r) => {                      // how far up and down the shape reaches within r of the cord
      const b = Clipper.GetBounds(clip(CT.ctIntersection, p, [toInt([[-r, -99], [r, -99], [r, 99], [-r, 99]])]));
      return { up: b.bottom / S, down: -b.top / S };
    } };
    outlines.set(key, out);
    return out;
  }

  // The three flat colour areas of a bead face. ch is one character, or {year: '2026-2027'}.
  function face(ch, size, font, shape = 'round') {
    const g = ch.year ? yearGlyph(ch.year, font) : glyph(ch, font), rim = ch.year ? 0.65 : Math.max(0.8, size * 0.027), room = size / 2 - CHAMFER - rim - 1;
    let far = 0, tall = 0;
    for (const r of g) for (const q of r) { far = Math.max(far, Math.hypot(q.X, q.Y)); tall = Math.max(tall, Math.abs(q.Y)); }
    if (font && font !== 'safari') tall = Math.max(tall, 46 * S);   // a short dash must not be blown up to the size of a letter
    let k = Math.min(room / far, room * 0.86 / tall), y0 = 0, edge = [circle(size / 2 - CHAMFER)];
    if (shape !== 'round') {                                // as big as fits inside the shape, found by halving
      const { p, mid } = outline(shape, size), inside = grow(p, -(rim + 1));
      let lo = 0, hi = Math.min(size * 0.47 / far, size * 0.4 / tall);
      for (let i = 0; i < 9; i++) {
        const t = (lo + hi) / 2, out = minus(g.map((r) => r.map((q) => ({ X: Math.round(q.X * t * S), Y: Math.round(q.Y * t * S + mid * S) }))), inside);
        if (out.length) hi = t; else lo = t;
      }
      k = lo; y0 = mid * S; edge = p;
    }
    const scaled = g.map((r) => r.map((q) => ({ X: Math.round(q.X * k * S), Y: Math.round(q.Y * k * S + y0) })));
    const whole = tidy(open(scaled, NOZZLE)), both = tidy(close(grow(whole, rim), 0.6));
    const r = 5 * k * S, lit = (g.bulbs || []).map(([x, y]) => circle(r, 24).map((q) => ({ X: Math.round(q.X + x * k * S * S), Y: Math.round(q.Y + y * k * S * S + y0) })));
    const letter = lit.length && r > 0.6 ? minus(whole, lit) : whole;   // bulbs take the outline colour
    return { letter, outline: minus(both, letter), ground: minus(edge, both), edge };
  }

  // ---- solids -------------------------------------------------------------
  // A solid is {v: [x, y, z, ...], t: [i, j, k, ...]}. A part may hold several closed solids that touch.
  const empty = () => ({ v: [], t: [] });
  function add(to, m, dx = 0, dy = 0, dz = 0) {
    const o = to.v.length / 3;
    for (let i = 0; i < m.v.length; i += 3) to.v.push(m.v[i] + dx, m.v[i + 1] + dy, m.v[i + 2] + dz);
    for (const i of m.t) to.t.push(i + o);
    return to;
  }

  // earcut sometimes misses a triangle where many edges line up. The right number is known, so turn the shape and retry.
  function triangles(flat, holes) {
    const want = 3 * (flat.length / 2 + 2 * holes.length - 2);
    let best = [];
    for (const a of [0, 0.3, 0.7, 1.1, 1.9, 2.3, 2.7, 0.13]) {
      const c = Math.cos(a), s = Math.sin(a), t = earcut(flat.map((v, i) => i % 2 ? flat[i - 1] * s + v * c : v * c - flat[i + 1] * s), holes);
      if (t.length === want) return t;
      if (t.length > best.length) best = t;
    }
    return best;
  }

  function extrude(paths, z0, z1, mirror = false) {
    const out = empty(), tree = clip(CT.ctUnion, mirror ? paths.map((r) => r.map((q) => ({ X: -q.X, Y: q.Y })).reverse()) : paths, [], true);
    for (const e of ClipperLib.JS.PolyTreeToExPolygons(tree)) {
      const rings = [e.outer, ...e.holes].filter((r) => r.length > 2), flat = [], holes = [];
      rings.forEach((r, i) => { if (Clipper.Orientation(r) !== (i === 0)) r.reverse(); if (i) holes.push(flat.length / 2); for (const q of r) flat.push(q.X / S, q.Y / S); });
      const n = flat.length / 2, m = empty(), tri = triangles(flat, holes);
      for (const z of [z0, z1]) for (let i = 0; i < n; i++) m.v.push(flat[2 * i], flat[2 * i + 1], z);
      for (let i = 0; i < tri.length; i += 3) {
        let [a, b, c] = [tri[i], tri[i + 1], tri[i + 2]];
        const area = (flat[2 * b] - flat[2 * a]) * (flat[2 * c + 1] - flat[2 * a + 1]) - (flat[2 * c] - flat[2 * a]) * (flat[2 * b + 1] - flat[2 * a + 1]);
        if (area < 0) [b, c] = [c, b];
        m.t.push(a, c, b, a + n, b + n, c + n);
      }
      let at = 0;
      for (const r of rings) { for (let i = 0; i < r.length; i++) { const a = at + i, b = at + (i + 1) % r.length; m.t.push(a, b, b + n, a, b + n, a + n); } at += r.length; }
      add(out, m);
    }
    return out;
  }

  // Middle of a bead: a disc with chamfered edges and a round hole across it, along y. The wall is built in narrow
  // columns that line up with the points of the hole, so it stays truly round.
  function disc(size, hole) {
    const R = size / 2, h = THICK - 2 * INLAY, r = hole / 2, zc = h / 2, K = 24, m = empty(), ang = [], at = [];
    const hx = Array.from({ length: K + 1 }, (_, j) => r * Math.cos(j * Math.PI / K)), edge = Math.asin(r / R);
    for (const side of [0, 1]) {
      at.push(ang.length);
      for (const x of hx) ang.push(Math.PI * (0.5 + side) - Math.asin(x / R));
      const from = Math.PI * (0.5 + side) + edge, gap = Math.PI - 2 * edge, n = 52;
      for (let i = 1; i < n; i++) ang.push(from + gap * i / n);
    }
    const N = ang.length, point = (x, y, z) => m.v.push(x, y, z) / 3 - 1;
    const ring = (rad, z) => ang.map((t) => point(rad * Math.cos(t), rad * Math.sin(t), z))[0];
    const a = ring(R - CHAMFER, 0), b = ring(R, CHAMFER), c = ring(R, h - CHAMFER), d = ring(R - CHAMFER, h);
    for (let i = 1; i < N - 1; i++) m.t.push(a, a + i + 1, a + i, d, d + i, d + i + 1);
    const quad = (p, q, u, v) => { if (p !== q) m.t.push(p, q, u); if (u !== v) m.t.push(p, u, v); };   // seen from outside: along the bottom, back along the top
    const low = [], high = [];
    for (const side of [0, 1]) {
      low.push([]); high.push([]);
      hx.forEach((x, j) => {
        const z = r * Math.sin(j * Math.PI / K), t = ang[at[side] + j], X = R * Math.cos(t), Y = R * Math.sin(t), end = j === 0 || j === K;
        low[side].push(point(X, Y, end ? zc : zc - z));
        high[side].push(end ? low[side][j] : point(X, Y, zc + z));
      });
    }
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N, side = i >= at[1] ? 1 : 0, k = i - at[side];
      quad(a + i, a + j, b + j, b + i);
      quad(c + i, c + j, d + j, d + i);
      if (k < K) { quad(b + i, b + j, low[side][k + 1], low[side][k]); quad(high[side][k], high[side][k + 1], c + j, c + i); }
      else if (k === K) { const e = low[side][K]; m.t.push(e, b + i, b + j, e, b + j, c + j, e, c + j, c + i); }        // columns beside a hole
      else if (j === at[0] || j === at[1]) { const e = low[1 - side][0]; m.t.push(e, b + i, b + j, e, c + i, b + i, e, c + j, c + i); }   // also meet its corner
      else quad(b + i, b + j, c + j, c + i);
    }
    for (let k = 0; k < K; k++) {                           // tunnel: column k at the back runs the other way along x
      const o = K - k, n = K - k - 1;
      quad(low[0][k], low[0][k + 1], low[1][n], low[1][o]);
      quad(high[1][o], high[1][n], high[0][k + 1], high[0][k]);
    }
    return m;
  }

  // The same for any other outline: straight walls and a round hole along y. Everything is cut into strips at the same x
  // positions, those of the hole's curve and of the outline's own points, so all the edges meet.
  function block(shape, size, hole) {
    const h = THICK - 2 * INLAY, r = hole / 2, zc = h / 2, K = 24, m = empty(), ids = new Map();
    const hx = Array.from({ length: K + 1 }, (_, j) => j === 0 ? r : j === K ? -r : r * Math.cos(j * Math.PI / K));
    const ring = outline(shape, size).p[0].map((q) => [q.X / S, q.Y / S]);
    for (const q of ring) { const near = hx.find((x) => Math.abs(x - q[0]) < 0.03); if (near !== undefined) q[0] = near; }
    let pts = ring.filter((q, i) => { const n = ring[(i + 1) % ring.length]; return q[0] !== n[0] || Math.abs(q[0]) > r; });
    const cuts = [...new Set([...hx, ...pts.map((q) => q[0]).filter((x) => Math.abs(x) < r)])].sort((a, b) => a - b);
    pts = pts.flatMap((a, i) => {                           // add a point wherever the outline crosses a cut
      const b = pts[(i + 1) % pts.length], on = cuts.filter((x) => x > Math.min(a[0], b[0]) && x < Math.max(a[0], b[0]));
      if (a[0] > b[0]) on.reverse();
      return [a, ...on.map((x) => [x, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])])];
    });
    const at = ([x, y], z) => { const key = `${x.toFixed(6)} ${y.toFixed(6)} ${z.toFixed(6)}`; if (!ids.has(key)) ids.set(key, m.v.push(x, y, z) / 3 - 1); return ids.get(key); };
    const poly = (...q) => { const p = q.filter((v, i) => v !== q[(i + 1) % q.length]); for (let i = 1; i < p.length - 1; i++) m.t.push(p[0], p[i], p[i + 1]); };
    const gap = (x) => Math.abs(x) >= r ? 0 : Math.sqrt(r * r - x * x), touches = (q) => Math.abs(q[0]) <= r;
    const flat = pts.flat(), tri = triangles(flat, []);
    for (let i = 0; i < tri.length; i += 3) {
      let [a, b, c] = [pts[tri[i]], pts[tri[i + 1]], pts[tri[i + 2]]];
      if ((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]) < 0) [b, c] = [c, b];
      poly(at(a, 0), at(c, 0), at(b, 0)); poly(at(a, h), at(b, h), at(c, h));
    }
    const strips = new Map();
    pts.forEach((a, i) => {
      const b = pts[(i + 1) % pts.length];
      if (touches(a) && touches(b)) {                       // wall above and below the mouth of the hole
        const s = gap(a[0]), t = gap(b[0]), key = cuts.indexOf(Math.min(a[0], b[0]));
        poly(at(a, 0), at(b, 0), at(b, zc - t), at(a, zc - s)); poly(at(a, zc + s), at(b, zc + t), at(b, h), at(a, h));
        strips.set(key, [...(strips.get(key) || []), a[0] < b[0] ? [a, b] : [b, a]]);
      } else if (touches(b)) poly(at(a, 0), at(b, 0), at(b, zc), at(b, h), at(a, h));       // wall beside the mouth meets its corner
      else if (touches(a)) poly(at(b, h), at(a, h), at(a, zc), at(a, 0), at(b, 0));
      else poly(at(a, 0), at(b, 0), at(b, h), at(a, h));
    });
    for (const pair of strips.values()) {                   // tunnel floor and roof
      const [[a, b], [c, d]] = pair[0][0][1] + pair[0][1][1] < pair[1][0][1] + pair[1][1][1] ? pair : pair.reverse(), s = gap(a[0]), t = gap(b[0]);
      poly(at(a, zc - s), at(b, zc - t), at(d, zc - t), at(c, zc - s)); poly(at(c, zc + s), at(d, zc + t), at(b, zc + t), at(a, zc + s));
    }
    return m;
  }

  function spacer(size, hole) {                             // a ring that prints standing on its hole
    const N = 72, R = Math.max(size * 0.235, hole / 2 + 2), r = hole / 2 + 0.1, h = Math.round(size * 0.22), k = 1, m = empty();
    const prof = [[r, 0], [R - k, 0], [R, k], [R, h - k], [R - k, h], [r, h]], n = prof.length;
    for (let i = 0; i < N; i++) for (const [x, z] of prof) { const a = i * 2 * Math.PI / N; m.v.push(x * Math.cos(a), x * Math.sin(a), z); }
    for (let i = 0; i < N; i++) for (let p = 0; p < n; p++) {
      const j = (i + 1) % N, q = (p + 1) % n, A = i * n + p, B = j * n + p, C = j * n + q, D = i * n + q;
      m.t.push(A, B, C, A, C, D);
    }
    return { m, R, h };
  }

  // Filament numbers: 1 bead, 2 letter, 3 outline.
  function bead(ch, o) {
    const f = face(ch, o.size, o.font, o.shape), top = THICK - INLAY, parts = [empty(), empty(), empty()];
    add(parts[0], (o.shape || 'round') === 'round' ? disc(o.size, o.hole) : block(o.shape, o.size, o.hole), 0, 0, INLAY);
    [f.ground, f.letter, f.outline].forEach((p, i) => {
      add(parts[i], extrude(p, top, THICK));
      if (o.both) add(parts[i], extrude(p, 0, INLAY, true));
    });
    if (!o.both) add(parts[0], extrude(f.edge, 0, INLAY, true));
    return [['bead', 1, parts[0]], ['letter', 2, parts[1]], ['outline', 3, parts[2]]];
  }

  const unpack = (rings) => rings.map((r) => { const p = []; for (let i = 0; i < r.length; i += 2) p.push({ X: r[i] * 10, Y: r[i + 1] * 10 }); return p; });
  const charms = {};
  // o.bow is 'leopard', 'shimmer' (crushed crystal), 'kisses', 'plain' or nothing; o.charm is 'truck', 'guitar', 'heart' or nothing.
  const BOWS = { leopard: 'Leopard bow', shimmer: 'Shimmer bow', kisses: 'Kisses bow', plain: 'Plain bow' }, CHARMS = { truck: 'Safari truck', guitar: 'Guitar', heart: 'Heart' };
  function charmPaths(name) {                               // name is one of BOWS or CHARMS
    if (!charms[name]) {
      // Rings of each area come as outlines and holes, so fill them even-odd.
      const fill = (p) => Clipper.SimplifyPolygons(unpack(p), PF.pftEvenOdd), d = name === 'leopard' ? DATA.bow : name === 'plain' ? { light: DATA.shimmer.light, dark: [] } : DATA[name];
      const light = tidy(fill(d.light)), dark = tidy(minus(fill(d.dark), light)), body = fill((d.body ? d : DATA.bow).body);
      charms[name] = { body, ground: tidy(open(minus(minus(body, dark), light), 0.1)), dark, light, low: fill(d.low || []), high: fill(d.high || []) };
    }
    return charms[name];
  }
  function charm(kind, o) {
    const f = charmPaths(kind === 'bow' ? o.bow : kind), base = { v: [...DATA[kind].v], t: [...DATA[kind].t] }, z = THICK - INLAY;
    add(base, extrude(f.ground, z, THICK));
    // On both sides: lift the floor of the solid and put the same areas under it. They are not mirrored, because the
    // outline they must fit is not either: seen from behind, the whole truck or guitar simply faces the other way.
    const areas = (p) => { const m = extrude(p, z, THICK); return o.both ? add(m, extrude(p, 0, INLAY)) : m; };
    if (o.both) { for (let i = 2; i < base.v.length; i += 3) if (base.v[i] < 1e-6) base.v[i] = INLAY; add(base, extrude(f.ground, 0, INLAY)); }
    if (!o.facedown) add(base, extrude(f.low, THICK, THICK + 0.2)); if (!o.facedown) add(base, extrude(f.high, THICK, THICK + 0.4));   // facets, one and two layers proud; none when the face lies on the plate
    return [['base', 3, base], ['dark print', 1, areas(f.dark)], ['bright print', 2, areas(f.light)]].filter(([, , m]) => m.t.length);
  }

  // How far below the top of the bow the next piece rests, up between the tails: a flat spacer or a round bead.
  function bowDrop(o) {
    const r = o.spacers ? Math.max(o.size * 0.235, o.hole / 2 + 2) : o.size / 2, box = DATA.bow.box;
    const strip = clip(CT.ctIntersection, charmPaths('leopard').body, [toInt([[-r, -99], [r, -99], [r, 0], [-r, 0]])]);
    let low = 0;
    for (const p of strip) for (const q of p) low = Math.max(low, -q.Y / S - (o.spacers ? 0 : r - Math.sqrt(Math.max(0, r * r - (q.X / S) ** 2))));
    return box[3] + low;
  }

  // Everything on the chain from the top down, after the clip: bow, letters, year, truck or guitar.
  function chain(chars, o) {
    const out = [], reach = outline(o.shape || 'round', o.size).far(o.spacers ? Math.max(o.size * 0.235, o.hole / 2 + 2) : o.size / 2), long = reach.up + reach.down, h = (n) => DATA[n].box[3] - DATA[n].box[1], w = (n) => DATA[n].box[2] - DATA[n].box[0];
    if (o.bow) out.push({ kind: 'bow', name: BOWS[o.bow], w: w('bow'), d: h('bow'), long: bowDrop(o) });
    chars.forEach((ch, i) => out.push({ kind: 'bead', ch, name: `${i + 1} ${ch === HEART ? 'heart' : ch === PAW ? 'paw' : ch === KISS ? 'kiss' : ch}`, w: o.size, d: o.size, long, up: reach.up }));
    if (o.year) out.push({ kind: 'bead', ch: { year: o.year }, name: `Year ${o.year}`, w: o.size, d: o.size, long, up: reach.up });
    if (o.charm) { const n = o.charm; out.push({ kind: n, name: CHARMS[n], w: w(n), d: h(n), long: n === 'truck' ? h(n) : DATA[n].top - DATA[n].box[1] }); }
    return out;
  }

  // ---- plates -------------------------------------------------------------
  // Every layer that holds two colours costs a filament change and a purge, however many pieces are on the plate. A bead is
  // one colour below its face, but so is a bow, in another. Side by side they change colour on all 60 layers; on plates of
  // their own, only on the few layers with print. So pieces are grouped by the colour of their body.
  const body = (it) => it.kind === 'bead' ? 0 : it.kind === 'spacer' ? 2 : 1;
  const jobsOf = (jobs) => jobs.length && typeof jobs[0] !== 'string' ? jobs : [{ name: '', chars: jobs }];   // one name's letters, or [{name, chars}, ...]
  function bed(o) {                                         // the part of the plate to use: clear of the no-go corner and the purge tower
    const { bed: [w, d], corner } = PRINTERS[o.printer || 'p1s'], x = corner[0] ? corner[0] : 6;
    return { w, d, x0: x, x1: w - x, y0: 2, y1: d - 37, tower: [15, d - 36] };
  }
  // Where everything goes: items with a plate number and a place on it. fits is false only if a piece is larger than the plate.
  function layout(jobs, o) {
    const b = bed(o), gap = 4, groups = o.together ? [[]] : [[], [], []], plates = [];
    for (const { name, chars } of jobsOf(jobs)) {
      const main = chain(chars, o).map((it) => name ? { ...it, name: `${name}: ${it.name}` } : it), all = [...main.filter((i) => i.kind !== 'bead'), ...main.filter((i) => i.kind === 'bead')];
      if (o.spacers && main.length > 1) {
        const s = spacer(o.size, o.hole);
        for (let i = 1; i < main.length; i++) all.push({ kind: 'spacer', name: name ? `${name}: Spacer` : 'Spacer', mesh: s.m, w: s.R * 2, d: s.R * 2 });
      }
      for (const it of all) groups[o.together ? 0 : body(it)].push(it);
    }
    groups.forEach((items, g) => {
      let rows = [], plate = null;
      if (g === 1) items.sort((p, q) => q.d - p.d);
      const close = () => {                                 // centre the rows of a finished plate
        if (!rows.length) return;
        let y = (b.y0 + b.y1 + rows.reduce((s, r) => s + r.d + gap, -gap)) / 2;
        for (const r of rows) {
          let x = (b.x0 + b.x1 - r.w + gap) / 2;
          for (const it of r.items) { it.x = x + it.w / 2; it.y = y - r.d / 2; x += it.w + gap; }
          y -= r.d + gap;
        }
        rows = [];
      };
      const kinds = o.together ? 'Everything' : ['Beads', [o.bow && 'bow', o.charm && 'charm'].filter(Boolean).join(' and ').replace(/^./, (c) => c.toUpperCase()), 'Spacers'][g];
      for (const it of items) {
        let r = rows.at(-1);
        if (!r || r.w + it.w > b.x1 - b.x0 || (it.kind === 'spacer') !== r.spacer) r = null;
        const deep = (skip) => rows.reduce((s, q) => s + (q === skip ? Math.max(q.d, it.d) : q.d) + gap, 0);
        if (!plate || (r ? deep(r) - gap : deep() + it.d) > b.y1 - b.y0) { close(); plates.push(plate = { name: kinds, items: [] }); r = null; }
        if (!r) rows.push(r = { items: [], w: 0, d: 0, spacer: it.kind === 'spacer' });
        r.items.push(it); r.w += it.w + gap; r.d = Math.max(r.d, it.d);
        it.plate = plates.length - 1; plate.items.push(it);
      }
      close();
    });
    const names = plates.map((p) => p.name);
    plates.forEach((p, i) => { if (names.filter((n) => n === names[i]).length > 1) p.name += ` ${names.slice(0, i + 1).filter((n) => n === names[i]).length}`; });
    const items = plates.flatMap((p) => p.items);
    return { items, plates, fits: items.every((i) => i.w <= b.x1 - b.x0 && i.d <= b.y1 - b.y0) };
  }
  // About how many filament changes a set of plates needs, counting 0.2 mm layers.
  function changes(plates, o) {
    const LAYERS = THICK / 0.2, FACE = INLAY / 0.2;
    return plates.reduce((sum, p) => {
      const has = (kind) => p.items.find((i) => i.kind === kind), layers = [];
      const put = (from, to, ...f) => { for (let z = from; z < to; z++) { layers[z] ??= new Set(); f.forEach((c) => layers[z].add(c)); } };
      const faces = (...f) => o.facedown ? put(0, FACE, ...f) : put(LAYERS - FACE, LAYERS, ...f);
      if (has('bead')) { put(0, LAYERS, 1); faces(1, 2, 3); if (o.both) { put(0, FACE, 1, 2, 3); put(LAYERS - FACE, LAYERS, 1, 2, 3); } }
      if (p.items.some((i) => body(i) === 1)) { put(0, LAYERS, 3); faces(1, 2, 3); if (o.both) { put(0, FACE, 1, 2, 3); put(LAYERS - FACE, LAYERS, 1, 2, 3); } }
      if (has('spacer')) put(0, Math.round(Math.round(o.size * 0.22) / 0.2), o.spacer);
      let last = null, n = 0;
      layers.forEach((s, z) => {
        n += s.size - (last === null || s.has(last) ? 1 : 0);
        const left = [...s].filter((c) => s.size === 1 || c !== last);
        last = left.find((c) => layers[z + 1]?.has(c)) ?? left[0];
      });
      return sum + n;
    }, 0);
  }

  // Turn a mesh over, left to right, so that its face lies on the plate.
  const flip = (m) => ({ v: m.v.map((c, i) => i % 3 === 0 ? -c : i % 3 === 2 ? THICK - c : c), t: m.t });
  const plate = (jobs, o, items = layout(jobs, o).items) => { const made = new Map(); return items.map((it) => {
    const b = it.kind in DATA ? DATA[it.kind].box : [0, 0, 0, 0];      // charms are not centred on their own origin
    const over = o.facedown && it.kind !== 'spacer', key = it.kind === 'bead' ? JSON.stringify(it.ch) : it.kind;
    if (!made.has(key)) made.set(key, it.kind === 'bead' ? bead(it.ch, o) : it.kind === 'spacer' ? [['spacer', o.spacer, it.mesh]] : charm(it.kind, o));
    const parts = made.get(key);
    return { ...it, ox: it.x + (over ? 1 : -1) * (b[0] + b[2]) / 2, oy: it.y - (b[1] + b[3]) / 2, parts: over ? parts.map(([n, f, m]) => [n, f, flip(m)]) : parts };
  }); };

  const lengthOf = (chars, o) => { const c = chain(chars, o); return c.reduce((s, i) => s + i.long, 0) + (o.spacers ? (c.length - 1) * Math.round(o.size * 0.22) : 0); };

  // ---- 3MF ----------------------------------------------------------------
  // A full project in Bambu Studio's layout, because OrcaSlicer makes up its own colours otherwise.
  function threeMF(jobs, o) {
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`), cols = [o.bead, o.letter, o.outline];
    const purge = (a, b) => {                              // mm3 to flush from colour a to colour b: more from dark to light
      if (a === b) return '0';
      const l = (c) => [0.3, 0.59, 0.11].reduce((s, k, i) => s + k * parseInt(c.slice(1 + 2 * i, 3 + 2 * i), 16) / 255, 0);
      return String(Math.round(180 + 420 * Math.max(0, l(b) - l(a))));
    };
    const { plates, items } = layout(jobs, o), b = bed(o), across = Math.ceil(Math.sqrt(plates.length)), all = (v) => plates.map(() => String(v));
    const settings = { ...DATA.settings, ...PRINTERS[o.printer || 'p1s'].settings, wipe_tower_x: all(b.tower[0]), wipe_tower_y: all(b.tower[1]), filament_colour: cols, curr_bed_type: 'Textured PEI Plate', flush_volumes_matrix: cols.flatMap((a) => cols.map((b) => purge(a, b))) };
    for (const k in settings) if (settings[k] === null) delete settings[k];       // not a setting of this printer
    const on = plates.map(() => '');
    let id = 2, objects = '', build = '', cfg = '';
    for (const it of plate(jobs, o, items)) {
      let comps = '', parts = '';
      for (const [name, fil, m] of it.parts) {
        let v = '', t = '';
        for (let i = 0; i < m.v.length; i += 3) v += `<vertex x="${+m.v[i].toFixed(5)}" y="${+m.v[i + 1].toFixed(5)}" z="${+m.v[i + 2].toFixed(5)}"/>`;
        for (let i = 0; i < m.t.length; i += 3) t += `<triangle v1="${m.t[i]}" v2="${m.t[i + 1]}" v3="${m.t[i + 2]}"/>`;
        objects += `<object id="${id}" name="${name}" type="model" pid="1" pindex="${fil - 1}"><mesh><vertices>${v}</vertices><triangles>${t}</triangles></mesh></object>`;
        comps += `<component objectid="${id}"/>`;
        parts += `<part id="${id}" subtype="normal_part"><metadata key="name" value="${name}"/><metadata key="extruder" value="${fil}"/></part>`;
        id++;
      }
      objects += `<object id="${id}" name="${esc(it.name)}" type="model"><components>${comps}</components></object>`;
      build += `<item objectid="${id}" transform="1 0 0 0 1 0 0 0 1 ${(it.ox + it.plate % across * b.w * 1.2).toFixed(3)} ${(it.oy - Math.floor(it.plate / across) * b.d * 1.2).toFixed(3)} 0"/>`;   // plates sit side by side, a fifth of a plate apart
      on[it.plate] += `<model_instance><metadata key="object_id" value="${id}"/><metadata key="instance_id" value="0"/><metadata key="identify_id" value="${id}"/></model_instance>`;
      cfg += `<object id="${id}"><metadata key="name" value="${esc(it.name)}"/><metadata key="extruder" value="${it.parts[0][1]}"/>${parts}</object>`;
      id++;
    }
    const head = '<?xml version="1.0" encoding="UTF-8"?>\n', mats = cols.map((c, i) => `<base name="${['bead', 'letter', 'outline'][i]}" displaycolor="${c.toUpperCase()}FF"/>`).join('');
    const files = {
      '[Content_Types].xml': head + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/><Default Extension="config" ContentType="text/xml"/></Types>',
      '_rels/.rels': head + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>',
      '3D/3dmodel.model': head + `<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:BambuStudio="http://schemas.bambulab.com/package/2021"><metadata name="Application">BambuStudio-01.09.00.00</metadata><metadata name="BambuStudio:3mfVersion">1</metadata><metadata name="Title">Name beads</metadata><resources><basematerials id="1">${mats}</basematerials>${objects}</resources><build>${build}</build></model>`,
      'Metadata/model_settings.config': head + `<config>${cfg}${plates.map((p, i) => `<plate><metadata key="plater_id" value="${i + 1}"/><metadata key="plater_name" value="${esc(p.name)}"/><metadata key="locked" value="false"/>${on[i]}</plate>`).join('')}</config>`,
      'Metadata/project_settings.config': JSON.stringify(settings, null, 1),
    };
    return fflate.zipSync(Object.fromEntries(Object.entries(files).map(([k, s]) => [k, fflate.strToU8(s)])));
  }

  // ---- team lists ---------------------------------------------------------
  const MAX = 12;                                         // letters on one plate
  // Typed or pasted names: one per line, or separated by commas, semicolons or tabs.
  const parseList = (text) => text.split(/[\r\n,;\t]+/).map((s) => s.trim()).filter(Boolean);

  // The names in a CSV or tab-separated file: the column whose heading says so, else the first one that is mostly words.
  function parseTable(text) {
    const first = text.split(/[\r\n]/).find((l) => l.trim()) || '', count = (d) => first.split(d).length;
    const sep = ['\t', ';', ','].reduce((a, b) => count(b) > count(a) ? b : a), rows = [[]];
    let cell = '', quoted = false;
    const end = () => { rows.at(-1).push(cell.trim()); cell = ''; };
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) { if (c !== '"') cell += c; else if (text[i + 1] === '"') { cell += c; i++; } else quoted = false; }
      else if (c === '"' && !cell.trim()) { cell = ''; quoted = true; }
      else if (c === sep) end();
      else if (c === '\n' || c === '\r') { end(); rows.push([]); }
      else cell += c;
    }
    end();
    const full = rows.filter((r) => r.some(Boolean));
    if (full.length < 2) return (full[0] || []).filter(Boolean);
    const head = full[0].map((h) => h.toLowerCase().replace(/[^a-z]+/g, ' ').trim());
    for (const want of ['name on bead', 'nickname', 'preferred name', 'first name', 'firstname', 'first', 'name', 'names', 'full name', 'player', 'player name', 'student', 'student name', 'team', 'team name']) {
      const k = head.indexOf(want);
      if (k >= 0) return full.slice(1).map((r) => r[k]).filter(Boolean);
    }
    const words = (k) => full.filter((r) => /\p{L}/u.test(r[k] || '')).length * 2 > full.length;
    const k = Math.max(0, full[0].findIndex((_, i) => words(i)));
    return full.map((r) => r[k]).filter(Boolean);
  }

  const fileName = (chars) => chars.filter((c) => /[A-Z0-9]/.test(c)).join('').toLowerCase() || 'name';
  // One entry per name: its beads, its own file name, whether it can be made, and anything the maker should know.
  function team(names, o) {
    const used = new Set();
    return names.map((name) => {
      const typed = parse(name), chars = typed.slice(0, MAX), wanted = Array.from(name.normalize('NFD').replace(/[\u0300-\u036f\ufe0f\s]/g, '').toUpperCase()).length;
      const ok = chars.length > 0 && layout(chars, o).fits, notes = [];
      if (!chars.length) notes.push('has no letters that can be made, so it is left out');
      else if (!ok) notes.push('is too much for one plate, so it is left out. Make the beads smaller');
      else {
        if (typed.length < wanted) notes.push(`has characters that cannot be made, so it reads ${chars.join('')}`);
        if (typed.length > MAX) notes.push(`is too long, so only the first ${MAX} beads are made`);
      }
      let file = '';
      if (ok) { const base = fileName(chars); let n = 1; do file = `${base}${n > 1 ? '_' + n : ''}_beads.3mf`; while (used.has(file) && ++n); used.add(file); }
      return { name, chars, ok, notes, file };
    });
  }

  const svgPath = (paths, k = 1) => paths.map((r) => 'M' + r.map((q) => `${(q.X / S * k).toFixed(2)} ${(-q.Y / S * k).toFixed(2)}`).join('L') + 'Z').join('');
  return { MAX, STYLES, SHAPES, outline, parse, parseList, parseTable, team, fileName, parseYear, face, glyph, charmPaths, BOWS, CHARMS, chain, layout, changes, bed, plate, threeMF, svgPath, lengthOf, HEART, PAW, KISS, letters: Object.keys(GLYPHS) };
})();
if (typeof module !== 'undefined') module.exports = Beads;
