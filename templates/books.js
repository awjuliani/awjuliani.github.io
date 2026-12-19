import { escape as e } from './layout.js';

// Small gilt ornaments drawn in an 80 × 80 square.
const ornaments = {
  feather: 'M14 70Q30 60 54 24M22 61Q18 38 32 26L34 35L37 22Q50 9 67 8Q66 29 57 38L45 42L54 43Q43 58 22 61ZM26 54L26 40M32 48L33 40M38 42L49 35M30 52L42 49M12 22h12M18 16v12M56 58h14M63 51v14',
  eye: 'M5 40Q40 5 75 40Q40 75 5 40ZM55 40a15 15 0 1 1-30 0a15 15 0 1 1 30 0M46 40a6 6 0 1 1-12 0a6 6 0 1 1 12 0M40 16V4M28 18l-4-9M52 18l4-9M17 23l-5-6M63 23l5-6M40 64v12M28 62l-4 9M52 62l4 9M17 57l-5 6M63 57l5 6',
  domes: 'M5 69H75M11 69V48Q3 41 18 30Q33 41 25 48V69M55 69V48Q47 41 62 30Q77 41 69 48V69M30 69V37Q20 28 40 13Q60 28 50 37V69M28 37H52M9 48H27M53 48H71M35 69V54Q40 44 45 54V69M40 13V4M35 8H45M18 30V22M62 30V22M18 55V61M62 55V61',
  quartet: 'M40 40C-9 36 32-9 40 19C48-9 89 36 40 40C89 44 48 89 40 61C32 89-9 44 40 40ZM40 40C36-9-9 32 19 40C-9 48 36 89 40 40C44 89 89 48 61 40C89 32 44-9 40 40Z',
  compass: 'M66 44a26 26 0 1 1-52 0a26 26 0 1 1 52 0ZM40 10L10 58H70ZM40 10V70M10 58L62 31M70 58L18 31M46 10a6 6 0 1 1-12 0a6 6 0 1 1 12 0',
  train: 'M8 66H72M14 72L29 62M66 72L51 62M20 62H60L54 48H26ZM22 48V24H58V48M18 24Q40 10 62 24ZM28 29H52V40H28ZM40 29V40M45 51a5 5 0 1 1-10 0a5 5 0 1 1 10 0M29 52L26 58M51 52L54 58M33 17L30 9H50L47 17',
  gears: 'M29 12H39L41 21L49 25L57 21L63 31L56 37V45L63 50L57 60L49 56L41 60L39 69H29L27 60L19 56L11 60L5 50L12 45V37L5 31L11 21L19 25L27 21ZM49 41a15 15 0 1 1-30 0a15 15 0 1 1 30 0M40 41a6 6 0 1 1-12 0a6 6 0 1 1 12 0M44 12L57 6L73 29L65 43',
  infinity: 'M6 40C6 18 23 18 40 40S74 62 74 40S57 18 40 40S6 62 6 40ZM11 40C11 23 23 28 35 43M69 40C69 57 57 52 45 37M40 8L43 16L51 19L43 22L40 30L37 22L29 19L37 16ZM40 50L43 58L51 61L43 64L40 72L37 64L29 61L37 58Z',
  star: 'M40 3L45 32L65 15L50 35L76 40L50 45L65 65L45 48L40 77L35 48L15 65L30 45L4 40L30 35L15 15L35 32ZM40 3V77M4 40H76M58 10V20M53 15H63M12 53V63M7 58H17',
  hourglass: 'M17 10H63M17 70H63M22 14H58C58 32 44 34 44 40S58 48 58 66H22C22 48 36 46 36 40S22 32 22 14ZM28 24H52L40 36ZM24 65L40 55L56 65M40 41V43M40 48V50M16 23H6M11 18V28M64 51H74M69 46V56'
};

function book({ title, author, wikipedia, motif, readings }) {
  const path = ornaments[motif] || ornaments.star;
  const notes = readings.map(({ year, host, role }) =>
    `<span class="reading"><time>${e(year)}</time> · ${e(host || 'Personal group')}${role ? `<strong>${e(role)}</strong>` : ''}</span>`);
  return `<a class="volume" href="${e(wikipedia)}">
    <div class="binding" data-motif="${e(motif || 'star')}">
      <h2>${e(title)}</h2>
      <svg viewBox="0 0 80 80" aria-hidden="true"><path d="${path}"/></svg>
      <span class="book-author">${e(author)}</span>
    </div>
    <div class="readings">${notes.join('')}</div>
  </a>`;
}

export function readingGroups(books) {
  return `<p class="reading-intro">Since 2020, I’ve co-organized online reading groups with friends around the world.
    In 2026, I returned to Simone Weil’s <em>Gravity and Grace</em> to lead a group for the <a href="https://catherineproject.org/">Catherine Project</a>.</p>
    <div class="library-tools">
      <span>${books.length} books · ${books.reduce((sum, b) => sum + b.readings.length, 0)} groups</span>
      <div role="group" aria-label="Reading group view">
        <button aria-pressed="true" value="shelf">Bookshelf</button>
        <button aria-pressed="false" value="list">List</button>
      </div>
    </div>
    <div class="library shelf">${books.map(book).join('\n')}</div>`;
}
