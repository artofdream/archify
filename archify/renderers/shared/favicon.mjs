// Tab icon for generated diagrams: the Archify symbol on a bold tile whose colour
// and edge band are derived from the page <title>, so diagrams are easier to tell
// apart in collapsed browser tabs. The choice is deterministic: the same title
// always gives the same icon, and tools/archify-favicon insert script reproduces it.

// Official Archify symbol (docs/assets/archify-mark.svg), viewBox 0 0 400 360.
const MARK = '<path d="M151 94 81 164C67 178 60 191 60 212V248H97V212C97 204 100 199 106 193L179 120Z"/>'
  + '<path d="M238 135C252 132 261 126 270 116L321 167C334 180 339 194 339 213V248H303V213C303 204 300 199 294 193Z"/>'
  + '<rect x="146" y="16" width="110" height="104" rx="30"/>'
  + '<rect x="18" y="238" width="110" height="104" rx="28"/>'
  + '<rect x="274" y="238" width="108" height="104" rx="28"/>';

// Tile colours, all readable against light and dark (navy) tab strips.
const TILES = [
  '#FFB000', '#FF6A13', '#FF5A5F', '#E0115F', '#A3E635', '#22C55E',
  '#14B8A6', '#22D3EE', '#38BDF8', '#3B82F6', '#E7D3A1', '#94A3B8',
];
// Edge bands: none, bottom, top, left, right, top and bottom.
const BANDS = [
  '',
  '<rect x="0" y="26" width="32" height="6"/>',
  '<rect x="0" y="0" width="32" height="6"/>',
  '<rect x="0" y="0" width="6" height="32"/>',
  '<rect x="26" y="0" width="6" height="32"/>',
  '<rect x="0" y="0" width="32" height="5"/><rect x="0" y="27" width="32" height="5"/>',
];
const INK = '#0B1F3A';

// FNV-1a (32-bit) over UTF-16 code units, then an avalanche step.
export function faviconHash(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

export function normalizeFaviconTitle(title) {
  return String(title ?? '').replace(/\s+/g, ' ').trim();
}

export function faviconSvg(title) {
  const h = faviconHash(normalizeFaviconTitle(title));
  const bg = TILES[h % TILES.length];
  const band = BANDS[Math.floor(h / TILES.length) % BANDS.length];
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">'
    + '<clipPath id="c"><rect x="1" y="1" width="30" height="30" rx="7"/></clipPath>'
    + '<rect x="1" y="1" width="30" height="30" rx="7" fill="' + bg + '"/>'
    + (band ? '<g clip-path="url(#c)" fill="' + INK + '">' + band + '</g>' : '')
    + '<g fill="' + INK + '" transform="translate(6.2 6.6) scale(0.049)">' + MARK + '</g>'
    + '<rect x="1" y="1" width="30" height="30" rx="7" fill="none" stroke="' + INK + '" stroke-opacity=".55" stroke-width="1.5"/>'
    + '</svg>';
}

export function faviconLink(title) {
  const href = 'data:image/svg+xml,' + encodeURIComponent(faviconSvg(title)).replace(/'/g, '%27');
  return '<link rel="icon" type="image/svg+xml" href="' + href + '">';
}

const NAMED_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', middot: '\u00b7', ndash: '\u2013', mdash: '\u2014', hellip: '\u2026', lsquo: '\u2018', rsquo: '\u2019', ldquo: '\u201c', rdquo: '\u201d' };

export function decodeHtmlText(text) {
  return String(text).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, body) => {
    if (body[0] === '#') {
      const code = body[1] === 'x' || body[1] === 'X' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }
    const named = NAMED_ENTITIES[body.toLowerCase()];
    return named === undefined ? match : named;
  });
}

const ICON_LINK_RE = /<link\b[^>]*\brel\s*=\s*(?:"[^"]*\bicon\b[^"]*"|'[^']*\bicon\b[^']*'|icon\b)[^>]*>/i;

// Adds the icon link right after the page <title> in <head>. Returns the HTML
// unchanged when it already has any icon link, or has no <head>/<title>.
export function withFavicon(html) {
  const headEnd = html.search(/<\/head\s*>/i);
  if (headEnd < 0) return html;
  const head = html.slice(0, headEnd);
  if (ICON_LINK_RE.test(head)) return html;
  const title = /<title\b[^>]*>([\s\S]*?)<\/title\s*>/i.exec(head);
  if (!title) return html;
  const at = title.index + title[0].length;
  return html.slice(0, at) + '\n  ' + faviconLink(decodeHtmlText(title[1])) + html.slice(at);
}
