import { getWorkById } from './library-catalog.js';

export const MAX_ORIGINAL_TEXT_BYTES = 24 * 1024 * 1024;
export const PILOT_WORK_ID = 'plato.republic';
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const stringAttributes = value => object(value) && Object.values(value).every(v => typeof v === 'string');
const referencePattern = /^([1-9][0-9]{0,3})([a-e])$/;
const hidden = new Set(['bibl', 'del', 'note']);
const fail = code => { throw new Error(code); };

export function referenceKey(ref) {
  const match = typeof ref === 'string' && referencePattern.exec(ref);
  return match ? Number(match[1]) * 5 + 'abcde'.indexOf(match[2]) : null;
}

export function referencePage(ref) {
  return referenceKey(ref) === null ? '' : ref.slice(0, -1);
}

function safeHttps(value) {
  if (!nonempty(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !!url.hostname && !url.username && !url.password;
  } catch {
    return false;
  }
}

// The converter preserves original XML characters in fragments; this is its derived reading view.
export function readingTextFromFragments(fragments) {
  // Python's Unicode whitespace definition includes U+001C–001F and U+0085, unlike JS.
  const spaces = /[\s\u001c-\u001f\u0085]+/gu;
  return fragments.map(frag => {
    if (frag.context.some(item => hidden.has(item.tag))) return '';
    if (frag.kind === 'text') return frag.text.replace(spaces, ' ');
    if (frag.kind === 'paragraph' || frag.kind === 'verse') return '\n';
    if (frag.kind === 'gap') return '[…]';
    return '';
  }).join('').split('\n').map(line => line.replace(/ +/g, ' ').trim()).filter(Boolean).join('\n');
}

function validFragment(frag) {
  if (!object(frag) || !Array.isArray(frag.context) ||
      !frag.context.every(c => object(c) && nonempty(c.tag) && stringAttributes(c.attributes))) return false;
  if (frag.kind === 'text') return typeof frag.text === 'string';
  return ['paragraph', 'verse', 'gap', 'milestone'].includes(frag.kind) && stringAttributes(frag.attributes);
}

// Version 0.1 is deliberately limited to the verified Republic/Stephanus schema.
// It validates the data structure; it does not authenticate the historical edition.
export function validateOriginalText(data, workId = PILOT_WORK_ID) {
  if (!object(data) || data.schemaVersion !== '0.1.0' || data.packageType !== 'original-text') fail('schema');
  const work = getWorkById(workId);
  if (!work || workId !== PILOT_WORK_ID || data.workId !== 'work.' + workId ||
      data.language !== 'grc' || work.originalLanguage !== data.language) fail('work');
  if (data.referenceSystem !== 'stephanus' || !nonempty(data.id) ||
      !data.id.startsWith('text.' + workId + '.') || !object(data.source)) fail('invalid');
  const src = data.source;
  for (const key of ['author','editor','edition','digitalPublisher','digitalRelease','urn','license','sha256','reuseNotice','transformation']) {
    if (!nonempty(src[key])) fail('invalid');
  }
  if (!/^urn:cts:greekLit:tlg0059\.tlg030\.[a-z0-9-]+$/i.test(src.urn) ||
      !/^[0-9a-f]{64}$/.test(src.sha256)) fail('invalid');
  if (![src.sourceUrl, src.projectUrl, src.licenseUrl].every(safeHttps)) fail('invalid');
  if (src.license !== 'CC BY-SA 4.0' || src.licenseUrl !== 'https://creativecommons.org/licenses/by-sa/4.0/') fail('license');
  if (!Array.isArray(data.books) || !data.books.length || data.books.length > 10) fail('invalid');
  let lastBook = 0;
  let previousReference = -1;
  for (const book of data.books) {
    if (!object(book) || !Number.isInteger(book.number) || book.number <= lastBook || book.number > 10 ||
        !Array.isArray(book.sections) || !book.sections.length ||
        book.sectionCount !== book.sections.length ||
        book.referenceStart !== book.sections[0]?.reference ||
        book.referenceEnd !== book.sections.at(-1)?.reference) fail('invalid');
    lastBook = book.number;
    for (const section of book.sections) {
      if (!object(section)) fail('invalid');
      const key = referenceKey(section.reference);
      if (key === null || key <= previousReference ||
          section.id !== workId + '.' + book.number + '.' + section.reference ||
          section.ctsPage !== src.urn + ':' + book.number + '.' + referencePage(section.reference) ||
          !nonempty(section.text) || !Array.isArray(section.fragments) || !section.fragments.length ||
          !section.fragments.every(validFragment)) fail('invalid');
      if (readingTextFromFragments(section.fragments) !== section.text) fail('invalid');
      previousReference = key;
    }
  }
  return data;
}

export function editionKey(data) {
  return data.source.urn + '#' + data.source.sha256;
}

// Imports can extend an edition with non-overlapping books, but cannot overwrite
// existing data or silently mix revisions of the same XML source.
export function assertNoOverlap(existing, incoming) {
  const books = new Set(incoming.books.map(b => b.number));
  for (const item of existing) {
    if (item.id === incoming.id) fail('duplicate');
    if (item.workId === incoming.workId && editionKey(item) === editionKey(incoming)) {
      if (item.books.some(b => books.has(b.number))) fail('overlap');
      const refs = new Set(item.books.flatMap(b => b.sections.map(s => s.reference)));
      if (incoming.books.some(b => b.sections.some(s => refs.has(s.reference)))) fail('overlap');
    }
  }
}

// The edition key contains the checksum, not just its bibliographic name.
export function collectTextEditions(packages, workId = PILOT_WORK_ID) {
  const groups = new Map();
  for (const data of packages) {
    if (data.workId !== 'work.' + workId) continue;
    const key = editionKey(data);
    if (!groups.has(key)) groups.set(key, { key, source: data.source, books: [] });
    groups.get(key).books.push(...data.books);
  }
  return [...groups.values()].map(group => ({
    ...group, books: [...group.books].sort((a,b) => a.number - b.number)
  })).sort((a,b) => a.source.edition.localeCompare(b.source.edition) || a.key.localeCompare(b.key));
}

export function readingSections(book, reference, mode) {
  if (!book) return [];
  if (mode === 'book') return book.sections;
  if (mode === 'section') return book.sections.filter(s => s.reference === reference);
  return book.sections.filter(s => referencePage(s.reference) === referencePage(reference));
}

// Previous/next follows the chosen reading unit and crosses book boundaries.
export function adjacentReadingTarget(edition, bookNumber, reference, mode, direction) {
  const books = edition?.books ?? [];
  const bi = books.findIndex(b => b.number === bookNumber);
  if (bi < 0 || ![-1,1].includes(direction)) return null;
  const book = books[bi];
  let refs;
  if (mode === 'book') refs = [book.sections[0].reference];
  else if (mode === 'section') refs = book.sections.map(s => s.reference);
  else refs = book.sections.filter((s,i) =>
    i === 0 || referencePage(s.reference) !== referencePage(book.sections[i-1].reference)).map(s => s.reference);
  const index = mode === 'book' ? 0 : refs.findIndex(ref =>
    mode === 'section' ? ref === reference : referencePage(ref) === referencePage(reference));
  if (index < 0) return null;
  const next = refs[index + direction];
  if (next) return { bookNumber, reference: next };
  const neighbor = books[bi + direction];
  if (!neighbor) return null;
  const sections = neighbor.sections;
  let ref = sections[0].reference;
  if (direction < 0 && mode === 'section') ref = sections.at(-1).reference;
  if (direction < 0 && mode === 'page') {
    ref = sections.find(s => referencePage(s.reference) === referencePage(sections.at(-1).reference)).reference;
  }
  return { bookNumber: neighbor.number, reference: ref };
}
