// Name beads: brush lettering, bead solids and the 3MF writer. No page code here, so it also runs in Node (see test.js).
// Needs ClipperLib, earcut, fflate and DATA to be loaded first. Lengths are millimetres unless a comment says otherwise.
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
  const HEART = '♥', PAW = '🐾';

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

  const ellipse = (x, y, a, b, turn = 0) => Array.from({ length: 40 }, (_, i) => {
    const t = i * Math.PI / 20, u = a * Math.cos(t), v = b * Math.sin(t);
    return [x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn)];
  });

  const cache = new Map();
  // Outline of a character as Clipper paths, centred on 0,0, y up, about 1 unit = 1 mm at 100 high.
  function glyph(ch) {
    if (cache.has(ch)) return cache.get(ch);
    let paths;
    if (ch === HEART) {
      paths = [Array.from({ length: 80 }, (_, i) => { const t = i * Math.PI / 40; return [3 * 16 * Math.sin(t) ** 3, -3 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; })];
    } else if (ch === PAW) {
      paths = [ellipse(0, 24, 27, 21), ellipse(-14, 34, 14, 13), ellipse(14, 34, 14, 13), ellipse(-37, -4, 10, 15, -0.35), ellipse(-14, -26, 11, 17, -0.1), ellipse(14, -26, 11, 17, 0.1), ellipse(37, -4, 10, 15, 0.35)];
    } else {
      const rnd = random(ch.charCodeAt(0) * 7 + 3);
      paths = GLYPHS[ch].map((s) => brush(s, rnd).map(([x, y]) => [x - y * SLANT, y]));
    }
    let p = paths.map((r) => toInt(r.map(([x, y]) => [x, -y]))).map((r) => Clipper.Orientation(r) ? r : r.reverse());
    p = union(p);
    const b = Clipper.GetBounds(p), cx = (b.left + b.right) / 2, cy = (b.top + b.bottom) / 2;
    p = p.map((r) => r.map((q) => ({ X: q.X - cx, Y: q.Y - cy })));
    cache.set(ch, p);
    return p;
  }

  const known = (ch) => ch in GLYPHS || ch === HEART || ch === PAW;
  // What was typed, as beads: upper case, accents dropped, anything that cannot be drawn left out.
  const parse = (text) => Array.from(text.normalize('NFD').toUpperCase().replace(/[\u0300-\u036f\ufe0f]/g, '').replace(/[❤♡]/gu, HEART)).filter(known);

  const circle = (r, n = 128) => toInt(Array.from({ length: n }, (_, i) => [r * Math.cos(i * 2 * Math.PI / n), r * Math.sin(i * 2 * Math.PI / n)]));

  // A year or a range such as 2026-2027, stacked in two lines with a short dash between. Same centring as glyph().
  function yearGlyph(text) {
    const key = 'year ' + text;
    if (cache.has(key)) return cache.get(key);
    const lines = text.split('-'), all = [];
    lines.forEach((line, i) => {
      let x = 0;
      const row = [];
      for (const ch of line) {
        const g = glyph(ch), b = Clipper.GetBounds(g);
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

  // The three flat colour areas of a bead face. ch is one character, or {year: '2026-2027'}.
  function face(ch, size) {
    const g = ch.year ? yearGlyph(ch.year) : glyph(ch), rim = ch.year ? 0.65 : Math.max(0.8, size * 0.027), room = size / 2 - CHAMFER - rim - 1;
    let far = 0, tall = 0;
    for (const r of g) for (const q of r) { far = Math.max(far, Math.hypot(q.X, q.Y)); tall = Math.max(tall, Math.abs(q.Y)); }
    const k = Math.min(room / far, room * 0.86 / tall);
    const scaled = g.map((r) => r.map((q) => ({ X: Math.round(q.X * k * S), Y: Math.round(q.Y * k * S) })));
    const letter = tidy(open(scaled, NOZZLE));
    const both = tidy(close(grow(letter, rim), 0.6));
    return { letter, outline: minus(both, letter), ground: minus([circle(size / 2 - CHAMFER)], both) };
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
    const f = face(ch, o.size), top = THICK - INLAY, parts = [empty(), empty(), empty()];
    const solid = [circle(o.size / 2 - CHAMFER)];
    add(parts[0], disc(o.size, o.hole), 0, 0, INLAY);
    [f.ground, f.letter, f.outline].forEach((p, i) => {
      add(parts[i], extrude(p, top, THICK));
      if (o.both) add(parts[i], extrude(p, 0, INLAY, true));
    });
    if (!o.both) add(parts[0], extrude(solid, 0, INLAY));
    return [['bead', 1, parts[0]], ['letter', 2, parts[1]], ['outline', 3, parts[2]]];
  }

  const unpack = (rings) => rings.map((r) => { const p = []; for (let i = 0; i < r.length; i += 2) p.push({ X: r[i] * 10, Y: r[i + 1] * 10 }); return p; });
  const charms = {};
  function charmPaths(name) {                               // name is 'bow' or 'truck'
    if (!charms[name]) {
      // Rings of each area come as outlines and holes, so fill them even-odd.
      const fill = (p) => Clipper.SimplifyPolygons(unpack(p), PF.pftEvenOdd), d = DATA[name];
      const light = tidy(fill(d.light)), dark = tidy(minus(fill(d.dark), light)), body = fill(d.body);
      charms[name] = { body, ground: tidy(open(minus(minus(body, dark), light), 0.1)), dark, light };
    }
    return charms[name];
  }
  function charm(name) {
    const f = charmPaths(name), base = { v: [...DATA[name].v], t: [...DATA[name].t] }, z = THICK - INLAY;
    add(base, extrude(f.ground, z, THICK));
    return [['base', 3, base], ['dark print', 1, extrude(f.dark, z, THICK)], ['bright print', 2, extrude(f.light, z, THICK)]];
  }

  // How far below the top of the bow the next piece rests, up between the tails: a flat spacer or a round bead.
  function bowDrop(o) {
    const r = o.spacers ? Math.max(o.size * 0.235, o.hole / 2 + 2) : o.size / 2, box = DATA.bow.box;
    const strip = clip(CT.ctIntersection, charmPaths('bow').body, [toInt([[-r, -99], [r, -99], [r, 0], [-r, 0]])]);
    let low = 0;
    for (const p of strip) for (const q of p) low = Math.max(low, -q.Y / S - (o.spacers ? 0 : r - Math.sqrt(Math.max(0, r * r - (q.X / S) ** 2))));
    return box[3] + low;
  }

  // Everything on the chain from the top down, after the clip: bow, letters, year, truck.
  function chain(chars, o) {
    const out = [], h = (n) => DATA[n].box[3] - DATA[n].box[1], w = (n) => DATA[n].box[2] - DATA[n].box[0];
    if (o.bow) out.push({ kind: 'bow', name: 'Leopard bow', w: w('bow'), d: h('bow'), long: bowDrop(o) });
    chars.forEach((ch, i) => out.push({ kind: 'bead', ch, name: `${i + 1} ${ch === HEART ? 'heart' : ch === PAW ? 'paw' : ch}`, w: o.size, d: o.size, long: o.size }));
    if (o.year) out.push({ kind: 'bead', ch: { year: o.year }, name: `Year ${o.year}`, w: o.size, d: o.size, long: o.size });
    if (o.truck) out.push({ kind: 'truck', name: 'Safari truck', w: w('truck'), d: h('truck'), long: h('truck') });
    return out;
  }

  // Where it all goes on the plate, in rows clear of the purge tower. fits is false when it needs a second plate.
  function layout(chars, o) {
    const main = chain(chars, o), items = [...main.filter((i) => i.kind !== 'bead'), ...main.filter((i) => i.kind === 'bead')];
    if (o.spacers && main.length > 1) {
      const s = spacer(o.size, o.hole);
      for (let i = 1; i < main.length; i++) items.push({ kind: 'spacer', name: 'Spacer', mesh: s.m, w: s.R * 2, d: s.R * 2 });
    }
    const gap = 4, max = 216.5, rows = [];
    for (const it of items) {
      let r = rows.at(-1);
      if (!r || r.w + it.w > max || (it.kind === 'spacer') !== r.spacer) rows.push(r = { items: [], w: 0, d: 0, spacer: it.kind === 'spacer' });
      r.items.push(it); r.w += it.w + gap; r.d = Math.max(r.d, it.d);
    }
    const total = rows.reduce((s, r) => s + r.d + gap, -gap);
    let y = 111 + total / 2;
    for (const r of rows) {
      let x = 128 - (r.w - gap) / 2;
      for (const it of r.items) { it.x = x + it.w / 2; it.y = y - r.d / 2; x += it.w + gap; }
      y -= r.d + gap;
    }
    return { items, fits: total <= 214 };
  }

  const plate = (chars, o) => layout(chars, o).items.map((it) => {
    const b = it.kind in DATA ? DATA[it.kind].box : [0, 0, 0, 0];      // charms are not centred on their own origin
    return { ...it, ox: it.x - (b[0] + b[2]) / 2, oy: it.y - (b[1] + b[3]) / 2, parts: it.kind === 'bead' ? bead(it.ch, o) : it.kind === 'spacer' ? [['spacer', o.spacer, it.mesh]] : charm(it.kind) };
  });

  const lengthOf = (chars, o) => { const c = chain(chars, o); return c.reduce((s, i) => s + i.long, 0) + (o.spacers ? (c.length - 1) * Math.round(o.size * 0.22) : 0); };

  // ---- 3MF ----------------------------------------------------------------
  // A full project in Bambu Studio's layout, because OrcaSlicer makes up its own colours otherwise.
  function threeMF(chars, o) {
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`), cols = [o.bead, o.letter, o.outline];
    const purge = (a, b) => {                              // mm3 to flush from colour a to colour b: more from dark to light
      if (a === b) return '0';
      const l = (c) => [0.3, 0.59, 0.11].reduce((s, k, i) => s + k * parseInt(c.slice(1 + 2 * i, 3 + 2 * i), 16) / 255, 0);
      return String(Math.round(180 + 420 * Math.max(0, l(b) - l(a))));
    };
    const settings = { ...DATA.settings, filament_colour: cols, curr_bed_type: 'Textured PEI Plate', flush_volumes_matrix: cols.flatMap((a) => cols.map((b) => purge(a, b))) };
    let id = 2, objects = '', build = '', cfg = '';
    for (const it of plate(chars, o)) {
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
      build += `<item objectid="${id}" transform="1 0 0 0 1 0 0 0 1 ${it.ox.toFixed(3)} ${it.oy.toFixed(3)} 0"/>`;
      cfg += `<object id="${id}"><metadata key="name" value="${esc(it.name)}"/><metadata key="extruder" value="${it.parts[0][1]}"/>${parts}</object>`;
      id++;
    }
    const head = '<?xml version="1.0" encoding="UTF-8"?>\n', mats = cols.map((c, i) => `<base name="${['bead', 'letter', 'outline'][i]}" displaycolor="${c.toUpperCase()}FF"/>`).join('');
    const files = {
      '[Content_Types].xml': head + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/><Default Extension="config" ContentType="text/xml"/></Types>',
      '_rels/.rels': head + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>',
      '3D/3dmodel.model': head + `<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:BambuStudio="http://schemas.bambulab.com/package/2021"><metadata name="Application">BambuStudio-01.09.00.00</metadata><metadata name="BambuStudio:3mfVersion">1</metadata><metadata name="Title">Name beads</metadata><resources><basematerials id="1">${mats}</basematerials>${objects}</resources><build>${build}</build></model>`,
      'Metadata/model_settings.config': head + `<config>${cfg}</config>`,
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
  return { MAX, parse, parseList, parseTable, team, fileName, parseYear, face, glyph, charmPaths, chain, layout, plate, threeMF, svgPath, lengthOf, HEART, PAW, letters: Object.keys(GLYPHS) };
})();
if (typeof module !== 'undefined') module.exports = Beads;
