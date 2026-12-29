// How a cover looks: cloth, title colour, design and drawing inks.
// Used by the screens and by the whole-book file, so both always match.
//
// The saved book holds only names ("plum", "rose"), never colour values. A stroke
// with no ink is gold, and a book with no design is plain: that is how every book
// made before version 0.3.0 looks.

export const DRAW_W = 300;
export const DRAW_H = 400;

const GOLD = '#E8D9A8';

// css/book.css carries the same cloth and title pairs; a test compares them.
export const COVERS = {
  forest: { cloth: '#2F4A3C', title: GOLD },
  wine: { cloth: '#6B2737', title: GOLD },
  midnight: { cloth: '#23314F', title: GOLD },
  charcoal: { cloth: '#33312E', title: GOLD },
  peacock: { cloth: '#1F4E57', title: GOLD },
  plum: { cloth: '#4A2E4F', title: GOLD },
  chestnut: { cloth: '#5E3A26', title: GOLD },
  brick: { cloth: '#7F3422', title: GOLD },
  linen: { cloth: '#D8C9A8', title: '#3A2A1E', light: true },
  duckegg: { cloth: '#B5C7C4', title: '#23314F', light: true },
};

// Each ink has a shade for dark cloth and one for light cloth, so changing the
// cover never hides a drawing. The second shade is also used on white paper.
export const INKS = {
  gold: ['#E8D9A8', '#6E5010'],
  chalk: ['#FBF7EC', '#26211B'],
  rose: ['#F0A9A6', '#96304A'],
  coral: ['#F2A172', '#9A3B1C'],
  marigold: ['#F2BE4B', '#7A4B00'],
  leaf: ['#A9CF8E', '#2F5D34'],
  sky: ['#9CCBE6', '#1F4F7D'],
  lilac: ['#CDB4E6', '#5B3A80'],
};

export const coverOf = (name) => (Object.hasOwn(COVERS, name) ? COVERS[name] : COVERS.forest);
const inkOf = (name) => (Object.hasOwn(INKS, name) ? INKS[name] : INKS.gold);
export const inkOnCover = (ink, cover) => inkOf(ink)[coverOf(cover).light ? 1 : 0];
export const inkOnPaper = (ink) => inkOf(ink)[1];

const round = (n) => Math.round(n * 10) / 10;

// A line through the drawn points, curving between them so it looks hand-drawn.
export function strokeShape(stroke) {
  const p = (stroke.points || []).map((point) => [Number(point[0]) || 0, Number(point[1]) || 0]);
  if (!p.length) return '';
  if (p.length === 1) return `M${p[0].join(' ')} l0.01 0`;
  let d = `M${p[0].join(' ')}`;
  for (let i = 1; i < p.length - 1; i += 1) {
    d += ` Q${p[i].join(' ')} ${round((p[i][0] + p[i + 1][0]) / 2)} ${round((p[i][1] + p[i + 1][1]) / 2)}`;
  }
  return `${d} L${p[p.length - 1].join(' ')}`;
}

export const strokeWidth = (stroke) => Number(stroke.width) || 4;

// ---------- the designs ----------
// Drawn in the title's colour, in the same 300 by 400 space as a drawing. The
// left edge leaves room for the spine and the middle is kept clear for the title.
// A shape is { d, width, transform, foot }: width 0 means filled in, and foot
// marks shapes low on the cover, where the title sits when there is a drawing.

const line = (d, width = 1.6, more = {}) => ({ d, width, ...more });
const solid = (d, more = {}) => line(d, 0, more);
const ring = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const sparkle = (x, y, r) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;
const diamond = (x, y, w, t) => `M${x} ${y - t}L${x + w} ${y}L${x} ${y + t}L${x - w} ${y}Z`;
const LEAF = 'M0 0C8 -9 20 -9 27 0C20 9 8 9 0 0Z';
const leaf = (x, y, turn, size = 1) => solid(LEAF, { transform: `translate(${round(x)} ${round(y)}) rotate(${turn}) scale(${size})` });
const count = (n, make) => Array.from({ length: n }, (_, i) => make(i)).flat();
const FOUR = [[34, 22, 1, 1], [278, 22, -1, 1], [34, 378, 1, -1], [278, 378, -1, -1]];
const inCorners = (shapes) => FOUR.flatMap(([x, y, sx, sy]) => shapes.map((shape) => ({ ...shape, foot: sy < 0, transform: `translate(${x} ${y}) scale(${sx} ${sy})` })));
const polar = (x, y, r, degrees) => [round(x + r * Math.cos((degrees * Math.PI) / 180)), round(y + r * Math.sin((degrees * Math.PI) / 180))];

const daisy = (x, y, size) => [
  ...count(8, (i) => ({ ...leaf(x, y, i * 45 + 10, size) })),
  line(`M${x} ${y + 26 * size}Q${x + 5} ${y + 60} ${x} 400`, 1.6),
  leaf(x + 1, y + 26 * size + 32, -35, 0.7),
];
const tulip = (x, y) => [
  solid(`M${x - 13} ${y - 14}L${x - 6} ${y - 5}L${x} ${y - 18}L${x + 6} ${y - 5}L${x + 13} ${y - 14}C${x + 16} ${y + 6} ${x + 8} ${y + 14} ${x} ${y + 14}C${x - 8} ${y + 14} ${x - 16} ${y + 6} ${x - 13} ${y - 14}Z`),
  line(`M${x} ${y + 14}Q${x - 4} ${y + 50} ${x} 400`),
  leaf(x - 1, y + 50, -145, 0.9),
];
const bird = (x, y, size) => line(`M${x - 14 * size} ${y - 3 * size}Q${x - 7 * size} ${y - 12 * size} ${x} ${y}Q${x + 7 * size} ${y - 12 * size} ${x + 14 * size} ${y - 3 * size}`, 2);
const heart = (x, y, size) => solid('M0 6C-12 -3 -9 -13 -3 -12C-1 -12 0 -10 0 -8C0 -10 1 -12 3 -12C9 -13 12 -3 0 6Z', { transform: `translate(${x} ${y}) scale(${size})` });
const bothEnds = (shapes) => [...shapes, ...shapes.map((shape) => ({ ...shape, foot: true, transform: 'translate(0 400) scale(1 -1)' }))];

const SHAPES = {
  plain: [],
  border: [line('M30 18H282V382H30Z', 2), line('M36 24H276V376H36Z', 0.9)],
  corners: inCorners([
    line('M0 62C0 24 24 0 62 0'),
    solid('M15 15C29 15 38 24 39 39C24 38 15 29 15 15Z'),
    solid('M34 5C44 -3 55 0 61 8C51 14 40 13 34 5Z'),
    solid('M5 34C-3 44 0 55 8 61C14 51 13 40 5 34Z'),
  ]),
  vine: [42, 272].flatMap((x, side) => [
    line(`M${x} 20${count(6, (i) => [`q${i % 2 ? -14 : 14} 30 0 60`]).join('')}`),
    ...count(11, (i) => [leaf(x + (Math.floor((i + 1) / 2) % 2 ? 5 : -5) * (i % 2 ? 1 : 0), 38 + i * 32, (i + side) % 2 ? -40 : -140, 0.62)]),
  ]),
  flowers: [...tulip(48, 332), ...daisy(94, 318, 0.75), ...tulip(134, 346), ...tulip(178, 334), ...daisy(222, 322, 0.75), ...tulip(264, 340)],
  sun: [
    solid('M102 400A54 54 0 0 1 210 400Z'),
    ...count(17, (i) => {
      const angle = 190 + i * 10;
      const [a, b] = [polar(156, 400, 64, angle), polar(156, 400, i % 2 ? 92 : 112, angle)];
      return [line(`M${a.join(' ')}L${b.join(' ')}`, 2)];
    }),
  ],
  hills: [
    solid(ring(226, 300, 13)),
    line('M12 352L62 304L92 332L142 288L196 340L226 322L300 372', 2),
    line('M126 302L136 310L144 303L153 312L160 304', 1.4),
    line('M12 372Q80 338 156 366T300 366', 1.6),
    line('M12 390Q90 362 170 384T300 384', 1.6),
  ],
  waves: count(5, (row) => [line(`M${row % 2 ? -8 : 10} ${318 + row * 18}${count(9, () => ['q9 -17 18 -8t18 8']).join('')}`, 1.8)]),
  stars: [
    solid('M236 36A30 30 0 1 0 262 84A25 25 0 1 1 236 36Z'),
    ...[[52, 44, 11], [96, 78, 7], [140, 40, 9], [182, 88, 6], [60, 112, 6], [204, 34, 6], [270, 122, 7], [46, 330, 7], [274, 318, 9], [64, 372, 5], [262, 366, 6]].map(([x, y, r]) => solid(sparkle(x, y, r))),
  ],
  birds: [
    bird(70, 72, 1.5), bird(116, 48, 1.1), bird(152, 80, 1.2), bird(196, 52, 1), bird(232, 86, 1.35), bird(262, 54, 0.8),
    line('M12 366C80 366 96 344 150 350S236 372 300 338', 2, { foot: true }),
    ...[[66, 362, -50], [104, 352, -125], [142, 349, -45], [184, 358, 45], [222, 363, -60], [262, 353, -120]].map(([x, y, turn]) => ({ ...leaf(x, y, turn, 0.8), foot: true })),
  ],
  arch: [
    line('M36 382V150A120 120 0 0 1 276 150V382Z', 2), line('M43 375V150A113 113 0 0 1 269 150V375Z', 0.9),
    solid(sparkle(50, 44, 13)), solid(sparkle(262, 44, 13)), solid(ring(156, 62, 4)), solid(sparkle(156, 84, 9)),
  ],
  deco: [
    ...inCorners([16, 28, 40, 52].map((r, i) => line(`M0 ${r}A${r} ${r} 0 0 0 ${r} 0`, i === 3 ? 2 : 1.2)).concat([line('M0 0L46 46', 1.2), line('M0 0L22 60', 1.2), line('M0 0L60 22', 1.2)])),
    line('M96 22H216M96 378H216M34 84V316M278 84V316', 2), line('M96 28H216M96 372H216M40 84V316M272 84V316', 0.9),
  ],
  diamonds: bothEnds([
    line('M30 24H282M30 76H282', 1.6),
    ...count(7, (i) => [line(diamond(48 + i * 36, 50, 18, 20), 1.4), solid(diamond(48 + i * 36, 50, 7, 8))]),
  ]),
  quilt: bothEnds([
    line('M30 24H282M30 76H282', 1.6),
    ...count(7, (i) => [solid(`M${30 + i * 36} 48L${48 + i * 36} 28L${66 + i * 36} 48Z`), solid(`M${30 + i * 36} 72L${48 + i * 36} 52L${66 + i * 36} 72Z`)]),
  ]),
  hearts: [
    ...inCorners([line('M0 62C0 24 24 0 62 0')]),
    ...[[58, 46], [254, 46], [58, 354], [254, 354]].map(([x, y]) => ({ ...heart(x, y + 3, 1.5), foot: y > 200 })),
    heart(156, 62, 2.4), heart(122, 60, 1.2), heart(190, 60, 1.2),
  ],
};

export const DESIGNS = Object.keys(SHAPES);
// Pictures along the bottom edge: with a drawing, the title moves to the top.
const ALONG_THE_FOOT = ['flowers', 'sun', 'hills', 'waves'];

const hasDrawing = (book) => Boolean(book.drawing?.strokes?.length);

// Every shape of this book's design, making way for the title when a drawing moves it.
export function designShapes(book, drawn = hasDrawing(book)) {
  const shapes = Object.hasOwn(SHAPES, book.coverDesign ?? '') ? SHAPES[book.coverDesign] : [];
  return drawn ? shapes.filter((shape) => !shape.foot) : shapes;
}
export const titleAtTop = (book, drawn = hasDrawing(book)) => drawn && ALONG_THE_FOOT.includes(book.coverDesign);
