// Turns a story into book pages for reading: separate sheets with a gap between.
// Only the way words are shown is decided here. Nothing in this file saves.

export const PAGE_LINES = 24; // the writing page counts its pages the same way

// The story's own lines as paragraphs. One line break or one blank line both mean
// a new paragraph; more blank lines mean the writer wanted a bigger pause.
export function paragraphsOf(text) {
  const found = [];
  let blank = 0;
  for (const line of text.split('\n')) {
    if (line.trim()) { found.push({ text: line, pause: found.length > 0 && blank > 1 }); blank = 0; } else blank += 1;
  }
  return found;
}

// Decide where pages end. `blocks` are { top, bottom, lines } down one long page;
// `lines` is 0 for headings, which are never split or left alone at a page's foot.
// Returns pages as lists of { block, from, to } in lines.
export function planPages(blocks, lineHeight, pageLines = PAGE_LINES) {
  const pages = [];
  let page = [];
  let start = blocks[0]?.top ?? 0;
  const end = blocks[blocks.length - 1]?.bottom ?? 0;
  const turn = (top) => { pages.push(page); page = []; start = top; };

  blocks.forEach(({ top, bottom, lines }, block) => {
    let from = 0;
    for (;;) {
      const here = top + from * lineHeight;
      const limit = start + pageLines * lineHeight + 1;
      // A last few lines stay on this page rather than getting one of their own.
      if (bottom <= limit || end <= limit + 3 * lineHeight) break;
      const left = lines - from;
      let fit = Math.min(Math.floor((limit - here) / lineHeight), left - 2);
      const first = !page.some((part) => blocks[part.block].lines);
      if (!lines || left < 4 || fit < 2) {
        if (first) break; // nothing but headings above: keep them together
        turn(here);
        if (from || !lines || bottom <= start + pageLines * lineHeight + 1) break;
        continue;
      }
      if (fit < 4 && !first) { turn(here); continue; }
      page.push({ block, from, to: from + fit });
      from += fit;
      turn(top + from * lineHeight);
    }
    page.push({ block, from, to: lines });
  });
  if (page.length) pages.push(page);
  return pages;
}

// Where in the paragraph's text its nth line begins, as the screen has wrapped it.
export function lineOffset(paragraph, line, lineHeight) {
  const node = paragraph.firstChild;
  const range = document.createRange();
  const top = paragraph.getBoundingClientRect().top;
  const lineOf = (offset) => {
    range.setStart(node, offset);
    range.setEnd(node, offset + 1);
    const box = range.getBoundingClientRect();
    return Math.floor((box.top + box.height / 2 - top) / lineHeight);
  };
  let low = 0;
  let high = node.length - 1;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (lineOf(middle) >= line) high = middle; else low = middle + 1;
  }
  // Never between the two halves of one character.
  const code = node.data.charCodeAt(low);
  return code >= 0xDC00 && code <= 0xDFFF ? low - 1 : low;
}
