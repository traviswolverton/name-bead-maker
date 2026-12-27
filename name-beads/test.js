// node test.js [out.3mf] [NAME]   Checks that every character and part is a closed solid, then optionally writes a 3MF.
const fs = require('fs'), vm = require('vm'), path = require('path');
const read = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');
globalThis.ClipperLib = require('./lib/clipper.js');
globalThis.earcut = require('./lib/earcut.min.js');
globalThis.fflate = require('./lib/fflate.js');
vm.runInThisContext(read('fonts.js').replace('const FONTS', 'var FONTS'));
vm.runInThisContext(read('data.js').replace('const DATA', 'var DATA'));
const B = require('./engine.js');
const opts = { size: 32, hole: 5, both: true, bow: 'leopard', charm: 'truck', year: '2026-2027', spacers: true, spacer: 2, bead: '#111111', letter: '#d92b20', outline: '#f3dfae' };
let bad = 0;
const part = (n) => !process.env.PART || +process.env.PART === n;   // PART=1, 2 or 3 runs a third of the slow checks, to run them side by side
const check = (label, m) => {
  const e = new Map(); let vol = 0;
  for (let i = 0; i < m.t.length; i += 3) {
    const f = m.t.slice(i, i + 3), p = f.map((j) => m.v.slice(3 * j, 3 * j + 3)), [a, b, c] = p;
    vol += (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;
    for (let k = 0; k < 3; k++) { const key = f[k] + '_' + f[(k + 1) % 3]; e.set(key, (e.get(key) || 0) + 1); }
  }
  let open = 0;
  for (const [k, n] of e) if (n !== 1 || !e.has(k.split('_').reverse().join('_'))) open++;
  if (open || !(vol > 0) || m.v.some(Number.isNaN)) { bad++; console.log('BAD', label, 'open edges', open, 'volume', vol); }
  return vol;
};
if (part(1)) for (const size of [26, 32, 40]) for (const both of [true, false]) {
  const vols = [];
  for (const it of B.plate([...B.letters, B.HEART, B.PAW], { ...opts, size, both })) { const v = it.parts.reduce((s, [n, , m]) => s + check(`${size} ${it.name} ${n}`, m), 0); if (it.kind === 'bead') vols.push(v); };
  const spread = Math.max(...vols) - Math.min(...vols);
  if (spread > 0.5) { bad++; console.log('BAD parts do not fill the bead exactly', size, spread); }
}
for (let n = 1; n <= 12; n++) for (let size = 26; size <= 40; size++) for (const extras of [true, false]) {
  const { items, fits } = B.layout(Array(n).fill('W'), { ...opts, size, ...(extras ? {} : { charm: false, year: '' }) });
  const off = items.filter((i) => i.x - i.w / 2 < 18 || i.x + i.w / 2 > 238 || i.y - i.d / 2 < 2 || i.y + i.d / 2 > 219);
  if (fits && off.length) { bad++; console.log('BAD off the plate', n, size, extras, off[0].name); }
  if (!fits && (!extras || size <= 34)) { bad++; console.log('BAD should fit', n, size, extras); }
}
for (const [a, b] of [['2026-2027', '2026-2027'], ['2026 – 27', '2026-27'], ['2030', '2030'], ['soon', '']]) if (B.parseYear(a) !== b) { bad++; console.log('BAD year', a, B.parseYear(a)); }
// The wall of a bead must be round: no triangle edge may cut across the curve.
for (const size of [26, 40]) for (const hole of [3, 7]) {
  const it = B.plate(['A'], { ...opts, size, hole, bow: false, charm: false, year: '' })[0], m = it.parts[0][2], R = size / 2; let dent = 0;
  check(`wall ${size} ${hole}`, m);
  for (let i = 0; i < m.t.length; i += 3) for (let k = 0; k < 3; k++) {
    const [a, b] = [m.t[i + k], m.t[i + (k + 1) % 3]].map((j) => m.v.slice(3 * j, 3 * j + 3));
    if (Math.abs(Math.hypot(a[0], a[1]) - R) < 1e-6 && Math.abs(Math.hypot(b[0], b[1]) - R) < 1e-6 && a[1] * b[1] > 0) dent = Math.max(dent, R - Math.hypot((a[0] + b[0]) / 2, (a[1] + b[1]) / 2));
  }
  if (dent > 0.03) { bad++; console.log('BAD dented wall', size, hole, dent); }
}
if (B.parse('Zoë ♥ 7').join('') !== 'ZOE♥7') { bad++; console.log('BAD parse', B.parse('Zoë ♥ 7')); }
const same = (label, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.log('BAD', label, JSON.stringify(got)); } };
same('list', B.parseList(' Lion\r\nZebra, Giraffe;\n\n Mary Ann '), ['Lion', 'Zebra', 'Giraffe', 'Mary Ann']);
same('table heading', B.parseTable('No.,Last,First Name\r\n7,"Lion, Jr",Leo\r\n8,Zebra,"Zo ""Z"""\r\n'), ['Leo', 'Zo "Z"']);
same('table no heading', B.parseTable('7;Leo\n8;Zoe\n'), ['Leo', 'Zoe']);
same('table one column', B.parseTable('Leo\nZoe'), ['Leo', 'Zoe']);
same('table one row', B.parseTable('Leo,Zoe'), ['Leo', 'Zoe']);
same('table empty', B.parseTable('\n'), []);
{
  const t = B.team(['Leo', 'LEO', 'Leo 2', '???', "O'Zoë", 'Hippopotamuses'], opts);
  same('team files', t.map((x) => x.file), ['leo_beads.3mf', 'leo_2_beads.3mf', 'leo2_beads.3mf', '', 'ozoe_beads.3mf', 'hippopotamus_beads.3mf']);
  same('team notes', t.map((x) => x.notes.length), [0, 0, 0, 1, 1, 1]);
  same('team too big', B.team(['Hippopotamus'], { ...opts, size: 40 })[0].ok, false);
}
// Every lettering style has every character, makes closed solids that fill the bead, and keeps its shape when printed.
if (part(2)) for (const [font] of B.STYLES.slice(1)) for (const size of [26, 32]) {
  const vols = [];
  for (const it of B.plate(B.letters, { ...opts, font, size, bow: false, charm: false, spacers: false })) vols.push(it.parts.reduce((s, [n, , m]) => s + check(`${font} ${size} ${it.name} ${n}`, m), 0));
  if (vols.length !== B.letters.length + 1 || Math.max(...vols) - Math.min(...vols) > 0.5) { bad++; console.log('BAD style', font, size, vols.length, Math.max(...vols) - Math.min(...vols)); }
}
const holes = (ch, font) => B.glyph(ch, font).filter((r) => ClipperLib.Clipper.Orientation(r) !== ClipperLib.Clipper.Orientation(B.glyph(ch, font).reduce((a, b) => Math.abs(ClipperLib.Clipper.Area(a)) > Math.abs(ClipperLib.Clipper.Area(b)) ? a : b))).length;
// Fredoka draws its B with one opening.
for (const [font] of B.STYLES) for (const [ch, n] of [['O', 1], ['8', 2], ['B', font === 'fredoka' ? 1 : 2], ['A', 1], ['R', 1]]) if (holes(ch, font) < n) { bad++; console.log('BAD closed-up letter', font, ch, holes(ch, font)); }
// The Rockstar bow and guitar: closed solids, and the bow's raised facets stay on the bow.
for (const it of B.plate(['A'], { ...opts, font: 'rockstar', bow: 'shimmer', charm: 'guitar', year: '' }).filter((i) => i.kind === 'bow' || i.kind === 'guitar')) {
  for (const [n, , m] of it.parts) check(`${it.name} ${n}`, m);
  if (it.kind === 'guitar') continue;
  const v = it.parts[0][2].v, top = v.reduce((a, z, i) => i % 3 === 2 ? Math.max(a, z) : a, 0), wide = v.reduce((a, x, i) => i % 3 === 0 ? Math.max(a, Math.abs(x)) : a, 0);
  if (it.name !== 'Shimmer bow' || Math.abs(top - 12.4) > 1e-6 || wide > it.w / 2 + 0.01) { bad++; console.log('BAD shimmer bow', it.name, top, wide); }
}
// The piece under the bow rests between or against its tails, never above the knot or far below them.
for (const size of [26, 32, 40]) for (const spacers of [true, false]) {
  const bow = B.chain(['A'], { ...opts, size, spacers })[0];
  if (!(bow.long > bow.d / 2 && bow.long <= bow.d + 0.1)) { bad++; console.log('BAD bow length', size, spacers, bow.long, bow.d); }
}
same('rockstar extras', B.chain(['A'], { ...opts, font: 'rockstar', bow: 'shimmer', charm: 'guitar' }).map((i) => i.kind), ['bow', 'bead', 'bead', 'guitar']);
for (let n = 1; n <= 12; n++) for (const size of [26, 34, 40]) {
  const { items, fits } = B.layout(Array(n).fill('W'), { ...opts, size, bow: 'shimmer', charm: 'guitar' });
  if (size <= 34 && !fits || fits && items.some((i) => i.x - i.w / 2 < 18 || i.x + i.w / 2 > 238 || i.y - i.d / 2 < 2 || i.y + i.d / 2 > 219)) { bad++; console.log('BAD rockstar plate', n, size); }
}
// Bead shapes: closed solids at every size and hole, letters inside the shape, and the same volume whatever the letter.
const area = (p) => p.reduce((s, r) => s + ClipperLib.Clipper.Area(r), 0);
if (part(3)) for (const [shape] of B.SHAPES.slice(1)) {
  for (const size of [26, 33, 40]) for (const hole of [3, 5, 7]) for (const both of [true, false]) {
    const vols = B.plate(['W', 'I'], { ...opts, shape, size, hole, both, bow: false, charm: false, spacers: false }).map((it) => it.parts.reduce((s, [n, , m]) => s + check(`${shape} ${size} ${hole} ${it.name} ${n}`, m), 0));
    if (Math.max(...vols) - Math.min(...vols) > 0.5) { bad++; console.log('BAD shape volume', shape, size, hole, vols); }
  }
  for (const [font] of B.STYLES) for (const ch of [...B.letters, B.HEART, B.PAW, { year: '2026-2027' }]) {
    const f = B.face(ch, 26, font, shape), whole = area(B.outline(shape, 26).p), sum = area(f.ground) + area(f.outline) + area(f.letter);
    if (Math.abs(sum - whole) > whole * 0.002 || area(f.letter) < whole * 0.02) { bad++; console.log('BAD letter in shape', shape, font, ch, sum / whole, area(f.letter) / whole); }
  }
}
// Face down: the print lies on the plate, nothing goes below it, and the shimmer bow is flat.
for (const [bow, charm] of [['leopard', 'truck'], ['shimmer', 'guitar'], ['plain', '']]) for (const it of B.plate(['F'], { ...opts, bow, charm, both: false, facedown: true })) {
  for (const [n, , m] of it.parts) check(`face down ${it.name} ${n}`, m);
  const z = it.parts.flatMap(([, , m]) => m.v.filter((_, i) => i % 3 === 2)), low = Math.min(...z), high = Math.max(...z);
  const print = it.parts.slice(1).flatMap(([, , m]) => m.v.filter((_, i) => i % 3 === 2));
  if (Math.abs(low) > 1e-9 || it.kind !== 'spacer' && (Math.abs(high - 12) > 1e-9 || Math.max(...print) > 0.6 + 1e-9)) { bad++; console.log('BAD face down', bow, it.name, low, high); }
}
// The plain bow has no dark print, and no part may be empty. Settings that Bambu Studio rejects stay out of the file.
same('plain bow parts', B.plate(['A'], { ...opts, bow: 'plain', charm: '' })[0].parts.map(([n, , m]) => [n, m.t.length > 0]), [['base', true], ['bright print', true]]);
same('settings', ['enable_arc_fitting', 'ensure_vertical_shell_thickness', 'ironing_pattern', 'support_ironing_pattern'].filter((k) => k in DATA.settings), []);
if (process.argv[2]) fs.writeFileSync(process.argv[2], B.threeMF(B.parse(process.argv[3] || 'SAFARI'), opts));
console.log(bad ? `${bad} problems` : 'ok: every character makes closed solids that fit together and fit the plate');
process.exitCode = bad ? 1 : 0;
