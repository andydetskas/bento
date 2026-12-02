// A note for people who read the page source (Andy, Dec 2): his name in block letters with an
// offset shade, then where to find the code. It goes out as an
// HTML comment right after the doctype on the site's home page (layouts/Base.astro `sourceNote`).
// An HTML comment can't contain two hyphens in a row, so the note never uses them.
import { CALL_PATH, SITE_BASE, absUrl } from './site-sections';

const FONT: Record<string, string[]> = {
  A: ['01110', '10001', '11111', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001'],
  D: ['11110', '10001', '10001', '10001', '11110'],
  Y: ['10001', '01010', '00100', '00100', '00100'],
  E: ['11111', '10000', '11110', '10000', '11111'],
  T: ['11111', '00100', '00100', '00100', '00100'],
  S: ['01111', '10000', '01110', '00001', '11110'],
  K: ['10001', '10010', '11100', '10010', '10001'],
};

/** One word as five rows of blocks, each block casting a shade one step down and right. */
function extrude(word: string): string[] {
  const rows = Array.from({ length: 5 }, (_, y) => [...word].map((ch) => FONT[ch][y] + '0').join(''));
  const on = (x: number, y: number) => rows[y]?.[x] === '1';
  return Array.from({ length: 6 }, (_, y) =>
    Array.from({ length: rows[0].length + 1 }, (_, x) => (on(x, y) ? '██' : on(x - 1, y - 1) ? '░░' : '  '))
      .join('')
      .trimEnd(),
  );
}

export function sourceNote(): string {
  const lines = [
    '',
    ...extrude('ANDY'),
    '',
    ...extrude('DETSKAS'),
    '',
    'Hello, source reader.',
    '',
    'Static pages made with Astro. One token file (Taos) feeds every color, type',
    'size and space. No CSS framework and no tracking cookies.',
    '',
    `How it is made   ${absUrl(`${SITE_BASE}colophon/`)}`,
    'The code (MIT)   https://github.com/andydetskas/bento',
    `Talk it through  ${absUrl(CALL_PATH)}`,
    '',
  ];
  const note = lines.map((l) => (l ? `  ${l}` : '')).join('\n');
  if (note.includes('--')) throw new Error('source note: "--" is not allowed inside an HTML comment');
  return `<!--\n${note}\n-->\n`;
}
