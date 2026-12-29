import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateOriginalText, readingTextFromFragments, collectTextEditions, assertNoOverlap,
  referenceKey, referencePage, readingSections, adjacentReadingTarget
} from './original-text-data.js';

const urn = 'urn:cts:greekLit:tlg0059.tlg030.perseus-test';
const source = {
  author: 'Test', editor: 'Test', edition: 'Test edition', digitalPublisher: 'Test',
  digitalRelease: '2000', urn, license: 'CC BY-SA 4.0',
  sha256: 'a'.repeat(64), sourceUrl: 'https://example.invalid/text.xml',
  projectUrl: 'https://example.invalid/', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  reuseNotice: 'Synthetic test only', transformation: 'Synthetic test only'
};
const plain = text => ({ kind: 'text', text, context: [] });
function book(number, refs) {
  return {
    number, referenceStart: refs[0], referenceEnd: refs.at(-1), sectionCount: refs.length,
    sections: refs.map(ref => ({
      id: 'plato.republic.' + number + '.' + ref, reference: ref,
      ctsPage: urn + ':' + number + '.' + referencePage(ref),
      text: 'Test ' + ref, fragments: [plain('Test ' + ref)]
    }))
  };
}
const b1 = () => book(1, ['327a','327b','328a','328c']);
const b2 = () => book(2, ['357a','357b','358a']);
function data(books = [b1(), b2()], suffix = '1-2') {
  return {
    schemaVersion: '0.1.0', packageType: 'original-text', id: 'text.plato.republic.test.' + suffix,
    workId: 'work.plato.republic', language: 'grc', referenceSystem: 'stephanus',
    source: { ...source }, books
  };
}

test('validates the original package without modifying it', () => {
  const d = data();
  const before = structuredClone(d);
  assert.equal(validateOriginalText(d), d);
  assert.deepEqual(d, before);
});

test('rejects unsupported schema, wrong work and unsafe source links', () => {
  assert.throws(() => validateOriginalText({ ...data(), packageType: 'study' }), /schema/);
  assert.throws(() => validateOriginalText(data(), 'plato.timaeus'), /work/);
  const d = data(); d.source.sourceUrl = 'javascript:alert(1)';
  assert.throws(() => validateOriginalText(d), /invalid/);
  d.source.sourceUrl = source.sourceUrl; d.source.license = 'unverified';
  assert.throws(() => validateOriginalText(d), /license/);
});

test('rejects wrong book limits, duplicate and out-of-order references, invalid CTS address', () => {
  const d = data();
  d.books[0].sectionCount = 99;
  assert.throws(() => validateOriginalText(d), /invalid/);
  assert.throws(() => validateOriginalText(data([book(1,['327a','327a'])])), /invalid/);
  assert.throws(() => validateOriginalText(data([book(1,['327b','327a'])])), /invalid/);
  const bad = data(); bad.books[0].sections[0].ctsPage = urn + ':1.327a';
  assert.throws(() => validateOriginalText(bad), /invalid/);
  assert.equal(referenceKey('327z'), null);
});

test('reconstructs the reading view, preserving annotated fragments separately', () => {
  const frag = [
    plain('a  b '),
    {kind:'text',text:'deleted',context:[{tag:'del',attributes:{}}]},
    {kind:'paragraph',attributes:{},context:[]},
    {kind:'text',text:'c',context:[{tag:'add',attributes:{}}]},
    {kind:'gap',attributes:{reason:'ellipsis'},context:[]},
    {kind:'text',text:'reference',context:[{tag:'bibl',attributes:{}}]},
    {kind:'verse',attributes:{},context:[]}, plain('d')
  ];
  assert.equal(readingTextFromFragments(frag), 'a b\nc[…]\nd');
  const d = data(); d.books[0].sections[0].text = 'Changed!';
  assert.throws(() => validateOriginalText(d), /invalid/);
});

test('prevents duplicates or overlapping books while allowing non-overlapping additions', () => {
  const first = data([b1()], '1');
  const second = data([b2()], '2');
  assert.doesNotThrow(() => assertNoOverlap([first], second));
  assert.throws(() => assertNoOverlap([first], first), /duplicate/);
  assert.throws(() => assertNoOverlap([first], data()), /overlap/);
  const revised = data([b1()], 'revised'); revised.source.sha256 = 'b'.repeat(64);
  assert.doesNotThrow(() => assertNoOverlap([first], revised));
  const groups = collectTextEditions([second, first, revised]);
  assert.equal(groups.length, 2);
  assert.deepEqual(groups.find(g => g.source.sha256 === source.sha256).books.map(b => b.number), [1,2]);
});

test('navigates by section, page and book with book-boundary navigation', () => {
  const edition = collectTextEditions([data()])[0];
  const book = edition.books[0];
  assert.deepEqual(readingSections(book, '327b', 'page').map(s => s.reference), ['327a','327b']);
  assert.deepEqual(readingSections(book, '327b', 'section').map(s => s.reference), ['327b']);
  assert.equal(readingSections(book, '327b', 'book').length, 4);
  assert.deepEqual(adjacentReadingTarget(edition, 1, '327b', 'section', 1), {bookNumber:1, reference:'328a'});
  assert.deepEqual(adjacentReadingTarget(edition, 1, '327b', 'page', 1), {bookNumber:1, reference:'328a'});
  assert.deepEqual(adjacentReadingTarget(edition, 1, '328c', 'page', 1), {bookNumber:2, reference:'357a'});
  assert.deepEqual(adjacentReadingTarget(edition, 2, '357a', 'section', -1), {bookNumber:1, reference:'328c'});
  assert.deepEqual(adjacentReadingTarget(edition, 2, '357a', 'page', -1), {bookNumber:1, reference:'328a'});
  assert.deepEqual(adjacentReadingTarget(edition, 1, '327b', 'book', 1), {bookNumber:2, reference:'357a'});
  assert.equal(adjacentReadingTarget(edition, 1, '327a', 'page', -1), null);
  assert.equal(adjacentReadingTarget(edition, 2, '358a', 'page', 1), null);
});
