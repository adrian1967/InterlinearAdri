import test from 'node:test';
import assert from 'node:assert/strict';
import { validateStudy, collectIdeas, studiesForWork, localized } from './study-data.js';

// Synthetic fixture: no personal notes or editions are bundled.
function fixture(number) {
  const suffix = String(number).padStart(2, '0');
  return {
    schemaVersion: '0.1.0', packageType: 'study',
    id: 'study.plato.republic.' + suffix,
    work: { id: 'work.plato.republic' }, author: { id: 'author.plato' },
    unit: { id: 'unit.plato.republic.' + suffix, type: 'book', number, referenceSystem: 'stephanus', start: '1a', end: '1b' },
    summary: { fr: 'Synthetic example.' },
    mainIdeaId: 'idea.example',
    ideas: [{ id: 'idea.example', labels: { fr: 'Exemple', en: 'Example' }, references: ['1a'] }],
    sources: [], questions: [], positions: [], passages: [], relations: [], personalReflections: []
  };
}
test('accepts a known catalogue work without modifying the input', () => {
  const data = fixture(1);
  assert.equal(validateStudy(data, 'plato.republic'), data);
});
test('rejects mismatched work, unsupported schema, malformed data and unknown references', () => {
  assert.throws(() => validateStudy(fixture(1), 'plato.timaeus'), /work/);
  assert.throws(() => validateStudy({ ...fixture(1), schemaVersion: '2' }), /schema/);
  assert.throws(() => validateStudy({ ...fixture(1), ideas: {} }), /invalid/);
  assert.throws(() => validateStudy({ ...fixture(1), questions: [{ ideaIds: ['idea.missing'] }] }), /invalid/);
  assert.throws(() => validateStudy({ ...fixture(1), passages: [{ ideaIds: [], sourceId: 'unknown', tokens: [], greek: 'sample' }] }), /invalid/);
});
test('groups common ideas and orders the books', () => {
  const studies = [fixture(2), fixture(1)];
  assert.deepEqual(studiesForWork(studies, 'plato.republic').map(s => s.unit.number), [1, 2]);
  assert.equal(studiesForWork(studies, 'plato.timaeus').length, 0);
  const groups = collectIdeas(studies, 'en');
  assert.equal(groups.length, 1);
  assert.equal(groups[0].label, 'Example');
  assert.equal(groups[0].occurrences.length, 2);
});
test('uses supplied French rather than inventing a translation', () => {
  assert.equal(localized({ fr: 'Exemple' }, 'pt'), 'Exemple');
});
