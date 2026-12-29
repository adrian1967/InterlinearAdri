import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateTranslation, assertTranslationAlignment, assertNoTranslationOverlap,
  collectTranslationEditions, translatedSections, translationNotes, originalAlignmentKey
} from './translation-data.js';
const source = {
  author:'Test author', translator:'Test translator', edition:'Test edition',
  digitalPublisher:'Test', digitalRelease:'2000', urn:'urn:cts:greekLit:tlg0059.tlg030.test-eng',
  sha256:'a'.repeat(64), sourceUrl:'https://example.invalid/text', projectUrl:'https://example.invalid/',
  license:'CC BY-SA 4.0', licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/',
  reuseNotice:'Synthetic test', transformation:'Synthetic test'
};
const plain = text => ({kind:'text', text, context:[]});
const marker = (kind, tag) => ({kind,attributes:{},context:[{tag,attributes:{}}]});
const noteText = text => ({kind:'text',text,context:[{tag:'note',attributes:{}}]});
function book(number, refs) {
  return {number, sectionCount:refs.length, referenceStart:refs[0], referenceEnd:refs.at(-1),
    sections:refs.map(reference => ({id:'plato.republic.'+number+'.'+reference, reference,
      ctsPage:source.urn+':'+number+'.'+reference.slice(0,-1), text:'Test passage',
      fragments:[plain('Test passage'), marker('note-start','note'), noteText('First note'),
        marker('note-end','note'), marker('note-start','note'), noteText('Second note'), marker('note-end','note')]}))};
}
function fixture(books=[book(1,['327a','327b']), book(2,['357a','357b'])], suffix='1-2') {
  return {schemaVersion:'0.1.0',packageType:'translation',id:'translation.plato.republic.test.'+suffix,
    workId:'work.plato.republic',language:'en',referenceSystem:'stephanus',
    alignment:{method:'stephanus-reference',originalUrn:'urn:cts:greekLit:tlg0059.tlg030.test-grc',originalSha256:'b'.repeat(64)},
    source:{...source},books};
}
function greek(d=fixture()) {
  return {key:originalAlignmentKey(d),books:d.books.map(b=>({number:b.number, sections:b.sections.map(s=>({id:s.id, reference:s.reference}))}))};
}
test('validates translation and keeps adjacent notes out of the reading text',()=>{
  const d=fixture(), before=structuredClone(d);
  assert.equal(validateTranslation(d),d);
  assert.deepEqual(d,before);
  assert.deepEqual(translationNotes(d.books[0].sections[0]),['First note','Second note']);
});
test('rejects wrong format, language, work, unsafe link, and unverified licence',()=>{
  assert.throws(()=>validateTranslation({...fixture(),packageType:'original-text'}),/schema/);
  assert.throws(()=>validateTranslation({...fixture(),language:'grc'}),/work/);
  assert.throws(()=>validateTranslation(fixture(),'plato.timaeus'),/work/);
  const a=fixture(); a.source.sourceUrl='javascript:alert(1)';
  assert.throws(()=>validateTranslation(a),/invalid/);
  const b=fixture(); b.source.license='unknown';
  assert.throws(()=>validateTranslation(b),/license/);
});
test('rejects changed text, invalid note boundaries, unordered references and CTS address',()=>{
  const a=fixture(); a.books[0].sections[0].text='Changed';
  assert.throws(()=>validateTranslation(a),/invalid/);
  const b=fixture(); b.books[0].sections[0].fragments.pop();
  assert.throws(()=>validateTranslation(b),/invalid/);
  assert.throws(()=>validateTranslation(fixture([book(1,['327b','327a'])])),/invalid/);
  const c=fixture(); c.books[0].sections[0].ctsPage+='a';
  assert.throws(()=>validateTranslation(c),/invalid/);
});
test('requires a matching original checksum and exact references in every translated book',()=>{
  const d=fixture(), g=greek(d);
  assert.doesNotThrow(()=>assertTranslationAlignment(d,g));
  assert.throws(()=>assertTranslationAlignment(d,null),/alignment/);
  assert.throws(()=>assertTranslationAlignment(d,{...g,key:'different'}),/alignment/);
  assert.throws(()=>assertTranslationAlignment(d,{...g,books:g.books.slice(0,1)}),/alignment/);
  g.books[0].sections[1].reference='327c';
  assert.throws(()=>assertTranslationAlignment(d,g),/alignment/);
});
test('prevents duplicates and overlap, permits disjoint books and retains language/edition separation',()=>{
  const a=fixture([book(1,['327a','327b'])],'1'), b=fixture([book(2,['357a','357b'])],'2');
  assert.throws(()=>assertNoTranslationOverlap([a],a),/duplicate/);
  assert.throws(()=>assertNoTranslationOverlap([a],fixture()),/overlap/);
  assert.doesNotThrow(()=>assertNoTranslationOverlap([a],b));
  const g=greek(), unrelated=fixture(); unrelated.alignment.originalSha256='c'.repeat(64);
  const groups=collectTranslationEditions([a,b,unrelated],g);
  assert.equal(groups.length,1);
  assert.deepEqual(groups[0].books.map(b=>b.number),[1,2]);
  assert.equal(translatedSections(groups[0],1).get('plato.republic.1.327a').text,'Test passage');
  assert.equal(translatedSections(groups[0],3).size,0);
});
