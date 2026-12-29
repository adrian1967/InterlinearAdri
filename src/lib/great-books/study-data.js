import { getWorkById } from './library-catalog.js';

export const MAX_STUDY_BYTES = 2 * 1024 * 1024;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const recordList = value => Array.isArray(value) && value.every(object);

export function localized(value, language = 'fr') {
  if (typeof value === 'string') return value;
  if (!object(value)) return '';
  for (const key of [language, 'fr', 'en', 'pt']) {
    if (nonempty(value[key])) return value[key];
  }
  return '';
}

export function records(value) {
  return recordList(value) ? value : [];
}

export function references(value) {
  if (typeof value === 'string') return value;
  return Array.isArray(value) ? value.filter(nonempty).join(', ') : '';
}

// Accept the original package without rewriting its source, notes or metadata.
export function validateStudy(study, workId = null) {
  const fail = code => { throw new Error(code); };
  if (!object(study) || study.schemaVersion !== '0.1.0' || study.packageType !== 'study') {
    fail('schema');
  }
  if (!nonempty(study.id) || !object(study.author) || !object(study.work) || !object(study.unit)) {
    fail('invalid');
  }
  const catalogWorkId = typeof study.work.id === 'string' &&
    study.work.id.startsWith('work.') ? study.work.id.slice(5) : '';
  const work = getWorkById(catalogWorkId);
  if (!work || study.author.id !== 'author.' + work.authorId ||
      (workId && workId !== catalogWorkId)) fail('work');
  const unit = study.unit;
  if (unit.type !== 'book' || !Number.isInteger(unit.number) || unit.number < 1 ||
      !nonempty(unit.id) || !nonempty(unit.referenceSystem) ||
      !nonempty(unit.start) || !nonempty(unit.end) ||
      study.id !== 'study.' + unit.id.replace(/^unit\./, '') ||
      !unit.id.startsWith('unit.' + catalogWorkId + '.')) fail('invalid');
  for (const name of ['ideas', 'sources', 'questions', 'positions', 'passages', 'relations', 'personalReflections']) {
    if (!recordList(study[name])) fail('invalid');
  }
  for (const name of ['readingSummary', 'lexicon', 'crossStudyRelations', 'futureConnections', 'applicationNotes']) {
    if (study[name] !== undefined && !recordList(study[name])) fail('invalid');
  }
  if (!localized(study.summary, study.defaultLanguage)) fail('invalid');
  const ideas = new Set();
  for (const idea of study.ideas) {
    if (!nonempty(idea.id) || !localized(idea.labels) || ideas.has(idea.id)) fail('invalid');
    ideas.add(idea.id);
  }
  if (!ideas.has(study.mainIdeaId)) fail('invalid');
  const sources = new Set();
  for (const source of study.sources) {
    if (!nonempty(source.id) || sources.has(source.id)) fail('invalid');
    sources.add(source.id);
  }
  for (const [items, field] of [[study.questions, 'ideaIds'], [study.positions, 'ideas'], [study.passages, 'ideaIds']]) {
    for (const item of items) {
      const ids = item[field];
      if (!Array.isArray(ids) || !ids.every(id => ideas.has(id))) fail('invalid');
    }
  }
  for (const passage of study.passages) {
    if (!sources.has(passage.sourceId) || !nonempty(passage.greek) ||
        !recordList(passage.tokens)) fail('invalid');
  }
  for (const relation of study.relations) {
    if (!ideas.has(relation.from) || !ideas.has(relation.to)) fail('invalid');
  }
  return study;
}

export function studiesForWork(studies, workId) {
  return studies.filter(study => !workId || study.work.id === 'work.' + workId)
    .sort((a, b) => a.work.id.localeCompare(b.work.id) || a.unit.number - b.unit.number);
}

export function collectIdeas(studies, language = 'fr') {
  const groups = new Map();
  for (const study of studiesForWork(studies)) {
    for (const idea of study.ideas) {
      if (!groups.has(idea.id)) groups.set(idea.id, { id: idea.id, label: localized(idea.labels, language), occurrences: [] });
      groups.get(idea.id).occurrences.push({ study, idea });
    }
  }
  return [...groups.values()].sort((a, b) => a.label.localeCompare(b.label, language));
}
