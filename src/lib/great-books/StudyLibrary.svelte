<script>
  import { onMount } from 'svelte';
  import { MAX_STUDY_BYTES, localized, records, references, validateStudy, studiesForWork, collectIdeas } from './study-data.js';
  import { addStudy, listStudies } from './study-storage.js';

  export let currentLanguage = 'en';
  export let workId = null;
  export let mode = 'studies';

  const fr = {
    title: 'Fiches de lecture', local: 'Fiches personnelles enregistrées dans ce navigateur uniquement. Conservez les fichiers JSON originaux.',
    import: 'Importer une ou plusieurs fiches JSON', loading: 'Chargement…', empty: 'Aucune fiche importée pour cette œuvre.',
    emptyIdeas: 'Importez vos fiches depuis la section Étude d’une œuvre.',
    count: 'Idées distinctes', book: 'Livre', draft: 'Fiche de travail — non destinée à la publication',
    summary: 'Résumé', context: 'Contexte', reading: 'Parcours de lecture', ideas: 'Idées', positions: 'Positions et arguments',
    questions: 'Questions', passages: 'Passages grecs sélectionnés', excerpt: 'Extraits de la fiche, et non le texte intégral.',
    transliteration: 'Translittération', missing: 'Non renseignée', pronunciation: 'Prononciation',
    showTransliteration: 'Afficher la translittération', showPronunciation: 'Afficher la prononciation',
    literal: 'Traduction proposée dans la fiche', lexicon: 'Lexique', conclusion: 'Conclusion critique',
    reflections: 'Réflexions personnelles', original: 'Texte original de la réflexion', edited: 'Synthèse rédigée',
    sources: 'Sources déclarées', relations: 'Relations entre idées', cross: 'Liens entre fiches',
    future: 'Connexions à explorer', frenchFallback: 'Le contenu des fiches reste dans sa langue d’origine (principalement le français).',
    saved: 'Fiche importée', duplicate: 'Cette fiche existe déjà. Elle n’a pas été remplacée.',
    schema: 'Format de fiche non pris en charge.', invalid: 'Fiche incomplète ou incohérente.',
    work: 'La fiche ne correspond pas à cette œuvre ou à un auteur du catalogue.',
    storage: 'Impossible d’accéder au stockage local.', size: 'Fichier trop volumineux (maximum 2 Mio).',
    parse: 'Fichier JSON illisible.', busy: 'Importation…', search: 'Rechercher une idée', noMatch: 'Aucune idée correspondante.'
  };
  const en = {
    title: 'Study notes', local: 'Personal notes stored in this browser only. Keep the original JSON files.',
    import: 'Import one or more JSON study files', loading: 'Loading…', empty: 'No studies imported for this work.',
    emptyIdeas: 'Import your study files from the Study section of a work.',
    count: 'Distinct ideas', book: 'Book', draft: 'Working notes — not for publication',
    summary: 'Summary', context: 'Context', reading: 'Reading outline', ideas: 'Ideas', positions: 'Positions and arguments',
    questions: 'Questions', passages: 'Selected Greek passages', excerpt: 'Excerpts from the notes, not the complete text.',
    transliteration: 'Transliteration', missing: 'Not supplied', pronunciation: 'Pronunciation',
    showTransliteration: 'Show transliteration', showPronunciation: 'Show pronunciation',
    literal: 'Translation supplied in the notes', lexicon: 'Lexicon', conclusion: 'Critical conclusion',
    reflections: 'Personal reflections', original: 'Original reflection', edited: 'Edited summary',
    sources: 'Declared sources', relations: 'Relationships between ideas', cross: 'Links between studies',
    future: 'Connections to explore', frenchFallback: 'Study content remains in its original language (mainly French).',
    saved: 'Study imported', duplicate: 'This study already exists. It was not replaced.',
    schema: 'Unsupported study format.', invalid: 'Incomplete or inconsistent study.',
    work: 'The study does not match this work or an author in the catalogue.',
    storage: 'Local storage is unavailable.', size: 'File too large (maximum 2 MiB).',
    parse: 'Unreadable JSON file.', busy: 'Importing…', search: 'Search for an idea', noMatch: 'No matching idea.'
  };
  const pt = {
    title: 'Fichas de leitura', local: 'Fichas pessoais guardadas apenas neste navegador. Conserve os ficheiros JSON originais.',
    import: 'Importar uma ou mais fichas JSON', loading: 'A carregar…', empty: 'Nenhuma ficha importada para esta obra.',
    emptyIdeas: 'Importe as fichas na secção de estudo de uma obra.',
    count: 'Ideias distintas', book: 'Livro', draft: 'Ficha de trabalho — não destinada à publicação',
    summary: 'Resumo', context: 'Contexto', reading: 'Roteiro de leitura', ideas: 'Ideias', positions: 'Posições e argumentos',
    questions: 'Questões', passages: 'Passagens gregas selecionadas', excerpt: 'Excertos da ficha, não o texto integral.',
    transliteration: 'Transliteração', missing: 'Não indicada', pronunciation: 'Pronúncia',
    showTransliteration: 'Mostrar transliteração', showPronunciation: 'Mostrar pronúncia',
    literal: 'Tradução proposta na ficha', lexicon: 'Léxico', conclusion: 'Conclusão crítica',
    reflections: 'Reflexões pessoais', original: 'Reflexão original', edited: 'Síntese redigida',
    sources: 'Fontes declaradas', relations: 'Relações entre ideias', cross: 'Ligações entre fichas',
    future: 'Ligações a explorar', frenchFallback: 'O conteúdo mantém-se na língua original (principalmente francês).',
    saved: 'Ficha importada', duplicate: 'Esta ficha já existe. Não foi substituída.',
    schema: 'Formato de ficha não suportado.', invalid: 'Ficha incompleta ou incoerente.',
    work: 'A ficha não corresponde a esta obra ou a um autor do catálogo.',
    storage: 'Armazenamento local indisponível.', size: 'Ficheiro demasiado grande (máximo 2 MiB).',
    parse: 'Ficheiro JSON ilegível.', busy: 'A importar…', search: 'Pesquisar uma ideia', noMatch: 'Nenhuma ideia correspondente.'
  };

  let studies = [];
  let loading = true;
  let busy = false;
  let error = '';
  let messages = [];
  let query = '';
  let showTransliteration = true;
  let showPronunciation = false;
  $: ui = ({ fr, en, pt })[currentLanguage] ?? en;
  $: visibleStudies = studiesForWork(studies, workId);
  $: allIdeas = collectIdeas(studies, currentLanguage);
  $: visibleIdeas = allIdeas.filter(group =>
    group.label.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  $: labelLanguage = currentLanguage;

  function ideaLabel(study, id, language) {
    return localized(study.ideas.find(idea => idea.id === id)?.labels, language) || id;
  }

  async function refresh() {
    try {
      studies = await listStudies();
      error = '';
    } catch {
      error = 'storage';
    } finally {
      loading = false;
    }
  }

  onMount(() => { refresh(); });

  async function importFiles(event) {
    const input = event.currentTarget;
    const files = Array.from(input.files ?? []);
    const targetWork = workId;
    if (!files.length || busy) return;
    busy = true;
    messages = [];
    for (const file of files) {
      let code = 'saved';
      try {
        if (file.size > MAX_STUDY_BYTES) throw new Error('size');
        let data;
        try { data = JSON.parse(await file.text()); } catch { throw new Error('parse'); }
        validateStudy(data, targetWork);
        await addStudy(data, targetWork);
      } catch (e) {
        code = ['schema','invalid','work','storage','size','parse','duplicate'].includes(e?.message) ? e.message : 'storage';
      }
      messages = [...messages, { name: file.name, code }];
    }
    await refresh();
    input.value = '';
    busy = false;
  }
</script>

<section class="study-library">
  {#if mode !== 'ideas'}<h2>{ui.title}</h2>{/if}
  <p class="note">{ui.local}</p>
  {#if currentLanguage !== 'fr'}<p class="note">{ui.frenchFallback}</p>{/if}
  {#if mode !== 'ideas'}
    <label class="file-label">
      {busy ? ui.busy : ui.import}
      <input type="file" accept=".json,application/json" multiple disabled={busy || loading || !!error} on:change={importFiles} />
    </label>
    <div aria-live="polite">
      {#each messages as message}
        <p class:success={message.code === 'saved'} class:warning={message.code !== 'saved'}>{message.name}: {ui[message.code]}</p>
      {/each}
    </div>
  {/if}
  {#if loading}
    <p>{ui.loading}</p>
  {:else if error}
    <p role="alert" class="warning">{ui[error]}</p>
  {:else if mode === 'ideas'}
    {#if !allIdeas.length}
      <p>{ui.emptyIdeas}</p>
    {:else}
      <p>{ui.count}: {allIdeas.length}</p>
      <label>{ui.search}<input class="search" type="search" bind:value={query} /></label>
      {#if !visibleIdeas.length}<p>{ui.noMatch}</p>{/if}
      {#each visibleIdeas as group (group.id)}
        <details>
          <summary>{group.label} <span class="note">({group.occurrences.length})</span></summary>
          {#each group.occurrences as occurrence (occurrence.study.id)}
            <div class="occurrence">
              <strong>{localized(occurrence.study.author.labels, labelLanguage)} — {localized(occurrence.study.work.labels, labelLanguage)}, {ui.book} {occurrence.study.unit.number}</strong>
              <p class="note">{references(occurrence.idea.references)}</p>
              {#each occurrence.study.positions.filter(item => item.ideas.includes(group.id)) as item}
                <p><strong>{item.speaker} · {item.reference}</strong> — {localized(item, labelLanguage)}</p>
              {/each}
              {#each occurrence.study.questions.filter(item => item.ideaIds.includes(group.id)) as item}
                <p>{localized(item, labelLanguage)} <span class="note">{references(item.references)}</span></p>
              {/each}
            </div>
          {/each}
        </details>
      {/each}
    {/if}
  {:else if !visibleStudies.length}
    <p>{ui.empty}</p>
  {:else}
    <div class="options">
      <label><input type="checkbox" bind:checked={showTransliteration} /> {ui.showTransliteration}</label>
      <label><input type="checkbox" bind:checked={showPronunciation} /> {ui.showPronunciation}</label>
    </div>
    {#each visibleStudies as study (study.id)}
      <details>
        <summary>{ui.book} {study.unit.number} · {study.unit.start}–{study.unit.end} <span class="note">v{study.documentVersion ?? '—'}</span></summary>
        <p class="note">{ui.draft}</p>
        <h3>{ui.context}</h3>
        <p>{localized(study.context, labelLanguage)}</p>
        <h3>{ui.summary}</h3>
        <p>{localized(study.summary, labelLanguage)}</p>
        {#if records(study.readingSummary).length}
          <h3>{ui.reading}</h3>
          {#each study.readingSummary as item}
            <p><strong>{localized(item.title, labelLanguage)} · {item.reference}</strong></p><p>{localized(item, labelLanguage)}</p>
          {/each}
        {/if}
        <h3>{ui.ideas}</h3>
        <ul>{#each study.ideas as idea}<li>{localized(idea.labels, labelLanguage)} <span class="note">{references(idea.references)}</span></li>{/each}</ul>
        <h3>{ui.positions}</h3>
        {#each study.positions as item}
          <p><strong>{item.speaker} · {item.reference}</strong> — {localized(item, labelLanguage)}</p>
        {/each}
        <h3>{ui.questions}</h3>
        <ul>{#each study.questions as item}<li>{localized(item, labelLanguage)} <span class="note">{references(item.references)}</span></li>{/each}</ul>
        <h3>{ui.passages}</h3>
        <p class="note">{ui.excerpt}</p>
        {#each study.passages as passage}
          <div class="passage">
            <strong>{passage.reference}</strong>
            <p lang="grc" class="greek">{passage.greek}</p>
            {#if showTransliteration}<p class="note">{ui.transliteration}: {passage.transliteration || ui.missing}</p>{/if}
            {#if showPronunciation}<p class="note">{ui.pronunciation}: {passage.pronunciation || ui.missing}</p>{/if}
            <p><strong>{ui.literal}:</strong> {localized(passage.literalTranslation, labelLanguage)}</p>
            <div class="tokens">
              {#each passage.tokens as token}
                <div class="token">
                  <strong lang="grc">{token.form}</strong>
                  {#if showTransliteration}<small>{token.transliteration || ui.missing}</small>{/if}
                  {#if showPronunciation}<small>{ui.pronunciation}: {token.pronunciation || ui.missing}</small>{/if}
                  <span>{localized(token.gloss, labelLanguage)}</span>
                </div>
              {/each}
            </div>
            <p class="note">{study.sources.find(source => source.id === passage.sourceId)?.credit}</p>
          </div>
        {/each}
        {#if records(study.lexicon).length}
          <h3>{ui.lexicon}</h3>
          {#each study.lexicon as item}
            <p><strong lang="grc">{item.lemma}</strong>{#if showTransliteration} ({item.transliteration || ui.missing}){/if}{#if showPronunciation} · {ui.pronunciation}: {item.pronunciation || ui.missing}{/if} — {localized(item.gloss, labelLanguage)} <span class="note">{item.reference}</span></p>
          {/each}
        {/if}
        <h3>{ui.relations}</h3>
        {#each study.relations as relation}
          <p><strong>{ideaLabel(study, relation.from, labelLanguage)} → {ideaLabel(study, relation.to, labelLanguage)}</strong> · {relation.reference}<br />{localized(relation, labelLanguage)}</p>
        {/each}
        {#if records(study.crossStudyRelations).length}
          <h3>{ui.cross}</h3>
          {#each study.crossStudyRelations as relation}
            <p>{localized(relation, labelLanguage)}</p>
          {/each}
        {/if}
        {#if records(study.futureConnections).length}
          <h3>{ui.future}</h3>
          {#each study.futureConnections as connection}
            <p>{localized(connection.work, labelLanguage)} {references(connection.reference)} — {localized(connection, labelLanguage)}</p>
          {/each}
        {/if}
        <h3>{ui.conclusion}</h3>
        <p>{localized(study.criticalConclusion, labelLanguage)}</p>
        <details>
          <summary>{ui.reflections}</summary>
          {#each study.personalReflections as reflection}
            <p><strong>{reflection.author} · {reflection.reference}</strong> {localized(reflection.title, labelLanguage)}</p>
            {#if reflection.original}<p><strong>{ui.original}:</strong> {localized(reflection.original, labelLanguage)}</p>{/if}
            {#if reflection.editedSummary}<p><strong>{ui.edited}:</strong> {localized(reflection.editedSummary, labelLanguage)}</p>{/if}
            {#if reflection.fr}<p>{localized(reflection, labelLanguage)}</p>{/if}
          {/each}
        </details>
        <details>
          <summary>{ui.sources}</summary>
          {#each study.sources as source}
            <p>{source.credit} <span class="note">({source.rightsStatus})</span></p>
          {/each}
        </details>
      </details>
    {/each}
  {/if}
</section>

<style>
  .study-library { text-align: left; margin: 24px auto; line-height: 1.55; overflow-wrap: anywhere; }
  .study-library h2 { font-size: 1.4rem; }
  .study-library h3 { margin: 1.5rem 0 .45rem; }
  .study-library p { margin: .55rem 0; white-space: pre-wrap; }
  .study-library ul { padding-left: 1.4rem; }
  .study-library li { margin-bottom: .45rem; }
  .note { color: #777; font-size: .9em; }
  .file-label { display: block; padding: 14px; border: 1px solid #bbb; border-radius: 12px; }
  input[type="file"], .search { display: block; width: 100%; max-width: 100%; margin-top: 8px; }
  .search { box-sizing: border-box; padding: 10px; font-size: 1rem; }
  .success { color: #20734a; }
  .warning { color: #b35330; }
  details { margin: 12px 0; padding: 12px 16px; border: 1px solid #bbb; border-radius: 12px; }
  summary { cursor: pointer; font-size: 1.14rem; font-weight: bold; padding: 6px 0; }
  .occurrence { padding: 10px 0; border-top: 1px solid #bbb; }
  .options { display: flex; flex-wrap: wrap; gap: 12px; margin: 16px 0; }
  .options label { display: flex; align-items: center; gap: 6px; }
  .passage { border-top: 1px solid #bbb; padding: 12px 0; }
  .greek { font-size: 1.3rem; }
  .tokens { display: flex; flex-wrap: wrap; gap: 8px; }
  .token { display: flex; flex-direction: column; border: 1px solid #bbb; border-radius: 8px; padding: 8px; }
</style>
