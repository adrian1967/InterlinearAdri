import { editionKey, referenceKey, referencePage, readingTextFromFragments } from './original-text-data.js';

export const TRANSLATION_LANGUAGES = Object.freeze({ en: 'English', fr: 'Français', pt: 'Português' });
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const attrs = value => object(value) && Object.values(value).every(v => typeof v === 'string');
const sha = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const urn = value => typeof value === 'string' && /^urn:cts:greekLit:tlg0059\.tlg030\.[a-z0-9-]+$/i.test(value);
const fail = code => { throw new Error(code); };
const safeHttps = value => {
  if (!nonempty(value)) return false;
  try { const url = new URL(value); return url.protocol === 'https:' && !!url.hostname && !url.username && !url.password; }
  catch { return false; }
};

function validFragment(frag) {
  if (!object(frag) || !Array.isArray(frag.context) ||
      !frag.context.every(c => object(c) && nonempty(c.tag) && attrs(c.attributes))) return false;
  if (frag.kind === 'text') return typeof frag.text === 'string';
  return ['paragraph','verse','gap','milestone','note-start','note-end'].includes(frag.kind) && attrs(frag.attributes);
}

// Explicit boundaries keep adjacent notes separate. All source note characters
// are retained; only the display normalizes whitespace.
export function translationNotes(section) {
  const notes = [];
  let active = null;
  for (const fragment of section.fragments) {
    const inNote = fragment.context.some(c => c.tag === 'note');
    if (fragment.kind === 'note-start') {
      if (active !== null || !inNote) fail('invalid');
      active = [];
    } else if (fragment.kind === 'note-end') {
      if (active === null || !inNote) fail('invalid');
      notes.push(active.join('').replace(/\s+/gu, ' ').trim());
      active = null;
    } else {
      if (inNote !== (active !== null)) fail('invalid');
      if (active !== null && fragment.kind === 'text') active.push(fragment.text);
      else if (active !== null && fragment.kind === 'gap') active.push('[…]');
    }
  }
  if (active !== null) fail('invalid');
  return notes;
}

// The schema is designed for FR/EN/PT. It verifies declared CC BY-SA metadata
// and structure, not the authenticity or copyright of arbitrary imported files.
export function validateTranslation(data, workId = 'plato.republic') {
  if (!object(data) || data.schemaVersion !== '0.1.0' || data.packageType !== 'translation') fail('schema');
  if (workId !== 'plato.republic' || data.workId !== 'work.' + workId ||
      typeof data.language !== 'string' || !Object.hasOwn(TRANSLATION_LANGUAGES, data.language)) fail('work');
  if (data.referenceSystem !== 'stephanus' || !nonempty(data.id) ||
      !data.id.startsWith('translation.' + workId + '.') || !object(data.source)) fail('invalid');
  const src = data.source;
  for (const key of ['author','translator','edition','digitalPublisher','digitalRelease','urn','license','sha256','reuseNotice','transformation']) {
    if (!nonempty(src[key])) fail('invalid');
  }
  const alignment = data.alignment;
  if (!object(alignment) || alignment.method !== 'stephanus-reference' ||
      !urn(alignment.originalUrn) || !sha(alignment.originalSha256) ||
      !urn(src.urn) || src.urn === alignment.originalUrn || !sha(src.sha256)) fail('invalid');
  if (![src.sourceUrl, src.projectUrl, src.licenseUrl].every(safeHttps)) fail('invalid');
  if (src.license !== 'CC BY-SA 4.0' || src.licenseUrl !== 'https://creativecommons.org/licenses/by-sa/4.0/') fail('license');
  if (!Array.isArray(data.books) || !data.books.length || data.books.length > 10) fail('invalid');
  let lastBook = 0, lastRef = -1;
  for (const book of data.books) {
    if (!object(book) || !Number.isInteger(book.number) || book.number <= lastBook || book.number > 10 ||
        !Array.isArray(book.sections) || !book.sections.length ||
        book.sectionCount !== book.sections.length || book.referenceStart !== book.sections[0]?.reference ||
        book.referenceEnd !== book.sections.at(-1)?.reference) fail('invalid');
    lastBook = book.number;
    for (const section of book.sections) {
      if (!object(section)) fail('invalid');
      const key = referenceKey(section.reference);
      if (key === null || key <= lastRef || section.id !== workId + '.' + book.number + '.' + section.reference ||
          section.ctsPage !== src.urn + ':' + book.number + '.' + referencePage(section.reference) ||
          !nonempty(section.text) || !Array.isArray(section.fragments) || !section.fragments.length ||
          !section.fragments.every(validFragment)) fail('invalid');
      if (readingTextFromFragments(section.fragments) !== section.text) fail('invalid');
      translationNotes(section);
      lastRef = key;
    }
  }
  return data;
}

export function originalAlignmentKey(data) {
  return data.alignment.originalUrn + '#' + data.alignment.originalSha256;
}
export function translationEditionKey(data) {
  return data.language + '|' + originalAlignmentKey(data) + '|' + editionKey(data);
}

// Require each translated book to have exactly the same ordered section IDs
// as the locally imported Greek book; never align by array position alone.
export function assertTranslationAlignment(data, edition) {
  if (!edition || originalAlignmentKey(data) !== edition.key) fail('alignment');
  for (const book of data.books) {
    const original = edition.books.find(b => b.number === book.number);
    if (!original || original.sections.length !== book.sections.length ||
        book.sections.some((section, i) => original.sections[i].id !== section.id ||
          original.sections[i].reference !== section.reference)) fail('alignment');
  }
}

export function assertNoTranslationOverlap(existing, incoming) {
  for (const data of existing) {
    if (data.id === incoming.id) fail('duplicate');
    if (data.workId !== incoming.workId || translationEditionKey(data) !== translationEditionKey(incoming)) continue;
    if (data.books.some(b => incoming.books.some(n => n.number === b.number))) fail('overlap');
  }
}

export function collectTranslationEditions(packages, edition, workId = 'plato.republic') {
  if (!edition) return [];
  const groups = new Map();
  for (const data of packages) {
    if (data.workId !== 'work.' + workId) continue;
    try { assertTranslationAlignment(data, edition); } catch { continue; }
    const key = translationEditionKey(data);
    if (!groups.has(key)) groups.set(key, {key, language: data.language, source: data.source, books: []});
    groups.get(key).books.push(...data.books);
  }
  return [...groups.values()].map(g => ({...g, books: [...g.books].sort((a,b) => a.number-b.number)}))
    .sort((a,b) => a.language.localeCompare(b.language) || a.source.translator.localeCompare(b.source.translator) || a.key.localeCompare(b.key));
}

export function translatedSections(edition, bookNumber) {
  return new Map((edition?.books.find(b => b.number === bookNumber)?.sections ?? []).map(s => [s.id,s]));
}
