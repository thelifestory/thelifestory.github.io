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

export const DESIGNS = ['plain', 'border', 'corners'];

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

// The designs, in the same 300 by 400 space as a drawing. The left edge leaves
// room for the spine. Each entry is [path, line width]; 0 means filled in.
const FRAME = [
  ['M30 18H282V382H30Z', 2],
  ['M36 24H276V376H36Z', 0.9],
];
const SPRIG = [
  ['M0 62C0 24 24 0 62 0', 1.6],
  ['M15 15C29 15 38 24 39 39C24 38 15 29 15 15Z', 0],
  ['M34 5C44 -3 55 0 61 8C51 14 40 13 34 5Z', 0],
  ['M5 34C-3 44 0 55 8 61C14 51 13 40 5 34Z', 0],
];
const CORNERS = [[34, 22, 1, 1], [278, 22, -1, 1], [34, 378, 1, -1], [278, 378, -1, -1]];

export function designShapes(design) {
  if (design === 'border') return FRAME.map(([d, width]) => ({ d, width }));
  if (design === 'corners') {
    return CORNERS.flatMap(([x, y, sx, sy]) => SPRIG.map(([d, width]) => ({ d, width, transform: `translate(${x} ${y}) scale(${sx} ${sy})` })));
  }
  return [];
}

// Corner sprigs would tangle with a drawing, so they step aside for one.
export function designFor(book) {
  if (book.coverDesign === 'corners' && book.drawing?.strokes?.length) return 'plain';
  return DESIGNS.includes(book.coverDesign) ? book.coverDesign : 'plain';
}
