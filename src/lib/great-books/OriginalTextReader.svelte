<script>
  import { onMount, tick } from 'svelte';
  import { getWorkById } from './library-catalog.js';
  import {
    MAX_ORIGINAL_TEXT_BYTES, collectTextEditions, editionKey, validateOriginalText,
    readingSections, adjacentReadingTarget, referencePage
  } from './original-text-data.js';
  import { addOriginalText, listOriginalTexts } from './original-text-storage.js';
  import { addTranslation, listTranslations } from './translation-storage.js';
  import {
    TRANSLATION_LANGUAGES, validateTranslation, assertTranslationAlignment,
    collectTranslationEditions, translationEditionKey, translatedSections, translationNotes
  } from './translation-data.js';

  export let currentLanguage = 'en';
  export let workId = 'plato.republic';

  const fr = {
    title: 'Texte grec intégral', import: 'Importer le texte grec (JSON)', importing: 'Importation…',
    local: 'Le texte importé est conservé dans ce navigateur. Garde le fichier JSON original.',
    empty: 'Aucun texte original importé pour cette œuvre.', loading: 'Chargement…', retry: 'Réessayer',
    saved: 'Texte importé.', duplicate: 'Ce fichier existe déjà. Il n’a pas été remplacé.',
    overlap: 'Un livre de cette édition est déjà importé. Aucun fichier n’a été remplacé.',
    schema: 'Format de texte non pris en charge.', work: 'Ce texte ne correspond pas à cette œuvre.',
    invalid: 'Données ou références incohérentes.', license: 'Licence non prise en charge.',
    parse: 'Fichier JSON illisible.', size: 'Fichier trop volumineux (maximum 24 Mio).',
    storage: 'Impossible d’accéder au stockage local.',
    edition: 'Édition', book: 'Livre', reference: 'Référence Stephanus', mode: 'Mode de lecture',
    page: 'Page Stephanus', section: 'Section', entireBook: 'Livre entier',
    previous: 'Précédent', next: 'Suivant', sections: 'sections',
    source: 'Source et licence', originalFile: 'Fichier XML source', licenseLink: 'Licence CC BY-SA 4.0',
    attribution: 'Attribution et conditions de réutilisation',
    readingNote: 'Texte de lecture : espaces normalisés ; références bibliographiques et suppressions éditoriales masquées. Les lacunes sont indiquées par […].',
    annotations: 'Annotations éditoriales', deleted: 'Suppression', added: 'Ajout', bibliography: 'Référence bibliographique', gap: 'Lacune ou ellipse',
    digitalRelease: 'Édition numérique', checksum: 'Empreinte SHA-256 du XML',
    importTranslation: 'Importer une traduction (JSON)', translation: 'Traduction',
    translationSaved: 'Traduction importée.', display: 'Affichage',
    greekOnly: 'Grec seul', parallel: 'Grec + traduction', translationOnly: 'Traduction seule',
    noTranslation: 'Aucune traduction compatible avec cette édition grecque.',
    alignment: 'La traduction ne correspond pas exactement aux livres de cette édition grecque. Importe d’abord les livres grecs correspondants.',
    missingTranslation: 'Traduction non disponible pour cette section.',
    translationNotes: 'Notes du traducteur', translatedSource: 'Source de la traduction',
    translationReadingNote: 'Alignement par référence Stephanus, non mot à mot. Notes et références conservées séparément ; typographie de dialogue non reconstruite.'
  };
  const en = {
    title: 'Complete Greek text', import: 'Import Greek text (JSON)', importing: 'Importing…',
    local: 'Imported text is stored in this browser. Keep the original JSON file.',
    empty: 'No original text imported for this work.', loading: 'Loading…', retry: 'Try again',
    saved: 'Text imported.', duplicate: 'This file already exists. It was not replaced.',
    overlap: 'A book of this edition has already been imported. No file was replaced.',
    schema: 'Unsupported text format.', work: 'This text does not match this work.',
    invalid: 'Inconsistent data or references.', license: 'Unsupported licence.',
    parse: 'Unreadable JSON file.', size: 'File too large (maximum 24 MiB).',
    storage: 'Local storage is unavailable.',
    edition: 'Edition', book: 'Book', reference: 'Stephanus reference', mode: 'Reading mode',
    page: 'Stephanus page', section: 'Section', entireBook: 'Entire book',
    previous: 'Previous', next: 'Next', sections: 'sections',
    source: 'Source and licence', originalFile: 'Source XML file', licenseLink: 'CC BY-SA 4.0 licence',
    attribution: 'Attribution and reuse conditions',
    readingNote: 'Reading text: normalized spaces; bibliographic references and editorial deletions hidden. Gaps are marked […].',
    annotations: 'Editorial annotations', deleted: 'Deletion', added: 'Addition', bibliography: 'Bibliographic reference', gap: 'Gap or ellipsis',
    digitalRelease: 'Digital edition', checksum: 'XML SHA-256 fingerprint',
    importTranslation: 'Import a translation (JSON)', translation: 'Translation',
    translationSaved: 'Translation imported.', display: 'Display',
    greekOnly: 'Greek only', parallel: 'Greek + translation', translationOnly: 'Translation only',
    noTranslation: 'No translation compatible with this Greek edition.',
    alignment: 'The translation does not exactly match the books of this Greek edition. Import the corresponding Greek books first.',
    missingTranslation: 'Translation unavailable for this section.',
    translationNotes: 'Translator’s notes', translatedSource: 'Translation source',
    translationReadingNote: 'Aligned by Stephanus reference, not word by word. Notes and references are preserved separately; dialogue typography is not reconstructed.'
  };
  const pt = {
    title: 'Texto grego integral', import: 'Importar o texto grego (JSON)', importing: 'A importar…',
    local: 'O texto importado fica guardado neste navegador. Conserve o ficheiro JSON original.',
    empty: 'Nenhum texto original importado para esta obra.', loading: 'A carregar…', retry: 'Tentar novamente',
    saved: 'Texto importado.', duplicate: 'Este ficheiro já existe. Não foi substituído.',
    overlap: 'Um livro desta edição já foi importado. Nenhum ficheiro foi substituído.',
    schema: 'Formato de texto não suportado.', work: 'Este texto não corresponde a esta obra.',
    invalid: 'Dados ou referências incoerentes.', license: 'Licença não suportada.',
    parse: 'Ficheiro JSON ilegível.', size: 'Ficheiro demasiado grande (máximo 24 MiB).',
    storage: 'Armazenamento local indisponível.',
    edition: 'Edição', book: 'Livro', reference: 'Referência Stephanus', mode: 'Modo de leitura',
    page: 'Página Stephanus', section: 'Secção', entireBook: 'Livro inteiro',
    previous: 'Anterior', next: 'Seguinte', sections: 'secções',
    source: 'Fonte e licença', originalFile: 'Ficheiro XML de origem', licenseLink: 'Licença CC BY-SA 4.0',
    attribution: 'Atribuição e condições de reutilização',
    readingNote: 'Texto de leitura: espaços normalizados; referências bibliográficas e supressões editoriais ocultadas. As lacunas são indicadas por […].',
    annotations: 'Anotações editoriais', deleted: 'Supressão', added: 'Adição', bibliography: 'Referência bibliográfica', gap: 'Lacuna ou elipse',
    digitalRelease: 'Edição digital', checksum: 'Impressão SHA-256 do XML',
    importTranslation: 'Importar uma tradução (JSON)', translation: 'Tradução',
    translationSaved: 'Tradução importada.', display: 'Apresentação',
    greekOnly: 'Só grego', parallel: 'Grego + tradução', translationOnly: 'Só tradução',
    noTranslation: 'Nenhuma tradução compatível com esta edição grega.',
    alignment: 'A tradução não corresponde exatamente aos livros desta edição grega. Importe primeiro os livros gregos correspondentes.',
    missingTranslation: 'Tradução indisponível para esta secção.',
    translationNotes: 'Notas do tradutor', translatedSource: 'Fonte da tradução',
    translationReadingNote: 'Alinhamento por referência Stephanus, não palavra por palavra. Notas e referências conservadas separadamente; tipografia do diálogo não reconstruída.'
  };

  let packages = [];
  let loading = true;
  let busy = false;
  let error = '';
  let messages = [];
  let mounted = false;
  let selectedEdition = '';
  let selectedBook = null;
  let selectedReference = '';
  let mode = 'page';
  let translationPackages = [];
  let translationLoading = true;
  let translationError = '';
  let translationMessages = [];
  let selectedTranslation = '';
  let displayMode = 'parallel';

  $: ui = ({ fr, en, pt })[currentLanguage] ?? en;
  $: work = getWorkById(workId);
  $: editions = collectTextEditions(packages, workId);
  $: edition = editions.find(item => item.key === selectedEdition) ?? editions[0] ?? null;
  $: book = edition?.books.find(item => item.number === selectedBook) ?? edition?.books[0] ?? null;
  $: reference = book?.sections.some(s => s.reference === selectedReference)
    ? selectedReference : book?.sections[0]?.reference ?? '';
  $: visibleSections = readingSections(book, reference, mode);
  $: previous = adjacentReadingTarget(edition, book?.number, reference, mode, -1);
  $: next = adjacentReadingTarget(edition, book?.number, reference, mode, 1);
  $: translationEditions = collectTranslationEditions(translationPackages, edition, workId);
  $: translationEdition = translationEditions.find(item => item.key === selectedTranslation) ?? translationEditions[0] ?? null;
  $: translationsById = translatedSections(translationEdition, book?.number);
  $: effectiveDisplay = translationEdition ? displayMode : 'greek';

  async function refresh() {
    loading = true;
    try {
      const loaded = await listOriginalTexts(workId);
      if (!mounted) return;
      packages = loaded;
      error = '';
    } catch {
      if (mounted) error = 'storage';
    } finally { if (mounted) loading = false; }
  }

  async function refreshTranslations() {
    translationLoading = true;
    try {
      const loaded = await listTranslations(workId);
      if (!mounted) return;
      translationPackages = loaded;
      translationError = '';
    } catch { if (mounted) translationError = 'storage'; }
    finally { if (mounted) translationLoading = false; }
  }

  onMount(() => {
    mounted = true;
    refresh();
    refreshTranslations();
    return () => { mounted = false; };
  });

  async function importFiles(event) {
    const input = event.currentTarget;
    const files = Array.from(input.files ?? []);
    input.value = '';
    if (!files.length || busy) return;
    busy = true;
    messages = [];
    let newEdition = '';
    for (const file of files) {
      let code = 'saved';
      try {
        if (file.size > MAX_ORIGINAL_TEXT_BYTES) throw new Error('size');
        let data;
        try { data = JSON.parse(await file.text()); } catch { throw new Error('parse'); }
        validateOriginalText(data, workId);
        await addOriginalText(data, workId);
        newEdition = editionKey(data);
      } catch (e) {
        code = ['size','parse','schema','invalid','work','license','storage','duplicate','overlap'].includes(e?.message)
          ? e.message : 'storage';
      }
      if (!mounted) return;
      messages = [...messages, { name: file.name, code }];
    }
    await refresh();
    if (mounted) {
      if (!selectedEdition && newEdition) selectedEdition = newEdition;
      busy = false;
    }
  }

  async function importTranslationFiles(event) {
    const input = event.currentTarget;
    const files = Array.from(input.files ?? []);
    input.value = '';
    if (!files.length || busy || !edition) return;
    const targetEdition = edition;
    busy = true;
    translationMessages = [];
    let newEdition = '';
    try {
      for (const file of files) {
        let code = 'translationSaved';
        try {
          if (file.size > MAX_ORIGINAL_TEXT_BYTES) throw new Error('size');
          let data;
          try { data = JSON.parse(await file.text()); } catch { throw new Error('parse'); }
          validateTranslation(data, workId);
          assertTranslationAlignment(data, targetEdition);
          await addTranslation(data, workId, targetEdition);
          newEdition = translationEditionKey(data);
        } catch (e) {
          code = ['size','parse','schema','invalid','work','license','storage','duplicate','overlap','alignment'].includes(e?.message)
            ? e.message : 'storage';
        }
        if (!mounted) return;
        translationMessages = [...translationMessages, {name: file.name, code}];
      }
      await refreshTranslations();
      if (mounted && newEdition) {
        selectedTranslation = newEdition;
        displayMode = 'parallel';
      }
    } finally { if (mounted) busy = false; }
  }

  function changeEdition(key) {
    const item = editions.find(item => item.key === key);
    if (!item) return;
    selectedEdition = key;
    selectedBook = item.books[0].number;
    selectedReference = item.books[0].referenceStart;
  }

  function changeBook(number) {
    const item = edition?.books.find(b => b.number === number);
    if (!item) return;
    selectedBook = number;
    selectedReference = item.referenceStart;
  }

  async function jump(ref) {
    selectedReference = ref;
    if (mode === 'book') {
      await tick();
      if (mounted) document.getElementById('original-section-' + ref)?.scrollIntoView({ block: 'start' });
    }
  }

  function navigate(target, fromBottom = false) {
    if (!target) return;
    selectedBook = target.bookNumber;
    selectedReference = target.reference;
    if (fromBottom) {
      tick().then(() => {
        if (mounted) document.getElementById('original-controls')?.scrollIntoView({ block: 'start' });
      });
    }
  }

  function annotations(section) {
    return section.fragments.flatMap(frag => {
      if (frag.kind === 'gap') return [{ kind: 'gap', text: '' }];
      if (frag.kind !== 'text' || !frag.text.trim()) return [];
      const tags = frag.context.map(c => c.tag);
      const kind = tags.includes('bibl') ? 'bibliography' : tags.includes('del') ? 'deleted'
        : tags.includes('add') ? 'added' : '';
      return kind ? [{ kind, text: frag.text }] : [];
    });
  }
</script>

<section class="original-reader">
  <h2>{work?.titles[currentLanguage] ?? work?.titles.en ?? ''} — {ui.title}</h2>
  <p class="note">{ui.local}</p>
  <label class="file-label">
    {busy ? ui.importing : ui.import}
    <input type="file" accept=".json,application/json" multiple disabled={busy || loading || !!error} on:change={importFiles} />
  </label>
  <div aria-live="polite">
    {#each messages as message}
      <p class:success={message.code === 'saved'} class:warning={message.code !== 'saved'}>{message.name}: {ui[message.code]}</p>
    {/each}
  </div>

  {#if loading}
    <p>{ui.loading}</p>
  {:else if error}
    <p role="alert" class="warning">{ui[error]}</p>
    <button type="button" on:click={refresh}>{ui.retry}</button>
  {:else if !edition || !book}
    <p>{ui.empty}</p>
  {:else}
    <div class="translation-import">
      <label class="file-label">
        {ui.importTranslation}
        <input type="file" accept=".json,application/json" multiple disabled={busy || translationLoading || !!translationError} on:change={importTranslationFiles} />
      </label>
      <div aria-live="polite">
        {#each translationMessages as message}
          <p class:success={message.code === 'translationSaved'} class:warning={message.code !== 'translationSaved'}>{message.name}: {ui[message.code]}</p>
        {/each}
      </div>
      {#if translationError}
        <p role="alert" class="warning">{ui[translationError]}</p>
        <button type="button" on:click={refreshTranslations}>{ui.retry}</button>
      {:else if translationLoading}
        <p class="note">{ui.loading}</p>
      {:else if !translationEdition}
        <p class="note">{ui.noTranslation}</p>
      {/if}
    </div>
    <div class="controls" id="original-controls">
      {#if editions.length > 1}
        <label class="edition-select">{ui.edition}
          <select value={edition.key} on:change={event => changeEdition(event.currentTarget.value)}>
            {#each editions as item (item.key)}
              <option value={item.key}>{item.source.edition} ({item.source.sha256.slice(0,8)})</option>
            {/each}
          </select>
        </label>
      {:else}
        <p class="edition-name">{edition.source.editor} — {edition.source.edition}</p>
      {/if}
      <div class="selectors">
        <label>{ui.book}
          <select value={book.number} on:change={event => changeBook(Number(event.currentTarget.value))}>
            {#each edition.books as item (item.number)}
              <option value={item.number}>{ui.book} {item.number} · {item.referenceStart}–{item.referenceEnd}</option>
            {/each}
          </select>
        </label>
        <label>{ui.reference}
          <select value={reference} on:change={event => jump(event.currentTarget.value)}>
            {#each book.sections as section (section.reference)}
              <option value={section.reference}>{section.reference}</option>
            {/each}
          </select>
        </label>
        <label>{ui.mode}
          <select bind:value={mode}>
            <option value="page">{ui.page}</option>
            <option value="section">{ui.section}</option>
            <option value="book">{ui.entireBook}</option>
          </select>
        </label>
      </div>
      {#if translationEdition}
        <div class="selectors translation-controls">
          <label>{ui.translation}
            <select value={translationEdition.key} on:change={event => selectedTranslation = event.currentTarget.value}>
              {#each translationEditions as item (item.key)}
                <option value={item.key}>{TRANSLATION_LANGUAGES[item.language]} — {item.source.translator} ({item.source.sha256.slice(0,8)})</option>
              {/each}
            </select>
          </label>
          <label>{ui.display}
            <select bind:value={displayMode}>
              <option value="greek">{ui.greekOnly}</option>
              <option value="parallel">{ui.parallel}</option>
              <option value="translation">{ui.translationOnly}</option>
            </select>
          </label>
        </div>
        {#if effectiveDisplay !== 'greek'}
          <p class="note">{ui.translationReadingNote}</p>
        {/if}
      {/if}
      <div class="navigation">
        <button type="button" disabled={!previous} on:click={() => navigate(previous)}>‹ {ui.previous}</button>
        <span aria-live="polite">{ui.book} {book.number} · {mode === 'page' ? referencePage(reference) : mode === 'section' ? reference : book.referenceStart + '–' + book.referenceEnd}</span>
        <button type="button" disabled={!next} on:click={() => navigate(next)}>{ui.next} ›</button>
      </div>
      <p class="note">{book.sectionCount} {ui.sections} · {book.referenceStart}–{book.referenceEnd}</p>
    </div>

    <div class="reading">
      {#each visibleSections as section (section.id)}
        {@const notes = annotations(section)}
        {@const translated = translationsById.get(section.id)}
        {@const tnotes = translated ? translationNotes(translated) : []}
        <article class:current={section.reference === reference} id={'original-section-' + section.reference}>
          <h3>{section.reference}</h3>
          {#if effectiveDisplay !== 'translation'}
            <p class="greek" lang="grc">{section.text}</p>
          {/if}
          {#if notes.length && effectiveDisplay !== 'translation'}
            <details class="annotations">
              <summary>{ui.annotations} ({notes.length})</summary>
              <ul>
                {#each notes as note}
                  <li>{ui[note.kind]}{note.text ? ':' : ''} <span lang={note.kind === 'bibliography' ? 'en' : 'grc'}>{note.text || '[…]'}</span></li>
                {/each}
              </ul>
            </details>
          {/if}
          {#if effectiveDisplay !== 'greek'}
            <div class:parallel-translation={effectiveDisplay === 'parallel'}>
              {#if translated}
                <p class="translation-name">{TRANSLATION_LANGUAGES[translationEdition.language]} · {translationEdition.source.translator}</p>
                <p class="translated-text" lang={translationEdition.language}>{translated.text}</p>
                {#if tnotes.length}
                  <details class="annotations">
                    <summary>{ui.translationNotes} ({tnotes.length})</summary>
                    <ol lang={translationEdition.language}>
                      {#each tnotes as note}
                        <li>{note}</li>
                      {/each}
                    </ol>
                  </details>
                {/if}
              {:else}
                <p class="note">{ui.missingTranslation}</p>
              {/if}
            </div>
          {/if}
        </article>
      {/each}
    </div>
    <div class="navigation bottom">
      <button type="button" disabled={!previous} on:click={() => navigate(previous, true)}>‹ {ui.previous}</button>
      <button type="button" disabled={!next} on:click={() => navigate(next, true)}>{ui.next} ›</button>
    </div>
    <details class="source">
      <summary>{ui.source} · {edition.source.license}</summary>
      <p>{ui.readingNote}</p>
      <p>{edition.source.author} — {edition.source.editor}. {edition.source.edition}.</p>
      <p>{ui.digitalRelease}: <a href={edition.source.projectUrl} target="_blank" rel="noopener noreferrer">{edition.source.digitalPublisher}</a>, {edition.source.digitalRelease}.</p>
      <p><a href={edition.source.sourceUrl} target="_blank" rel="noopener noreferrer">{ui.originalFile}</a> · <a href={edition.source.licenseUrl} target="_blank" rel="noopener noreferrer">{ui.licenseLink}</a></p>
      <p class="source-id">{edition.source.urn}</p>
      <p class="source-id">{ui.checksum}: {edition.source.sha256}</p>
      <h3>{ui.attribution}</h3>
      <p lang="en">{edition.source.reuseNotice}</p>
    </details>
    {#if translationEdition}
      <details class="source">
        <summary>{ui.translatedSource} · {translationEdition.source.translator} · {translationEdition.source.license}</summary>
        <p>{ui.translationReadingNote}</p>
        <p>{translationEdition.source.author} — {translationEdition.source.translator}. {translationEdition.source.edition}.</p>
        <p>{ui.digitalRelease}: <a href={translationEdition.source.projectUrl} target="_blank" rel="noopener noreferrer">{translationEdition.source.digitalPublisher}</a>, {translationEdition.source.digitalRelease}.</p>
        <p><a href={translationEdition.source.sourceUrl} target="_blank" rel="noopener noreferrer">{ui.originalFile}</a> · <a href={translationEdition.source.licenseUrl} target="_blank" rel="noopener noreferrer">{ui.licenseLink}</a></p>
        <p class="source-id">{translationEdition.source.urn}</p>
        <p class="source-id">{ui.checksum}: {translationEdition.source.sha256}</p>
        <h3>{ui.attribution}</h3>
        <p>{translationEdition.source.reuseNotice}</p>
      </details>
    {/if}
  {/if}
</section>

<style>
  .original-reader { text-align: left; color: inherit; max-width: 100%; }
  h2 { font-size: 1.4rem; margin: 22px 0 12px; }
  .note { font-size: 0.9rem; color: #777; line-height: 1.5; }
  .file-label { display: block; border: 1px solid #ccc; border-radius: 12px; padding: 14px; }
  input[type="file"] { display: block; max-width: 100%; margin-top: 12px; font-size: 0.85rem; }
  .success { color: #32734b; overflow-wrap: anywhere; }
  .warning { color: #a64c27; overflow-wrap: anywhere; }
  .controls { border-block: 1px solid #ddd; padding: 16px 0 4px; margin: 24px 0 12px; scroll-margin-top: 12px; }
  .edition-name { font-family: Georgia, serif; margin: 0 0 14px; color: #666; }
  .selectors { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-end; }
  .selectors label { display: flex; flex: 1 1 145px; flex-direction: column; min-width: 0; gap: 6px; font: 0.85rem system-ui, sans-serif; }
  .edition-select { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; font: 0.85rem system-ui, sans-serif; }
  select, button { font: 0.95rem system-ui, sans-serif; min-height: 44px; padding: 8px; border: 1px solid #ccc; border-radius: 9px; color: #222; background: #e9e9e9; max-width: 100%; }
  button:not(:disabled) { cursor: pointer; }
  button:disabled { opacity: 0.5; }
  .navigation { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 16px; }
  .navigation span { text-align: center; font-size: 0.92rem; color: inherit; }
  .reading article { border-bottom: 1px solid #ddd; padding: 12px 0 18px; scroll-margin-top: 12px; }
  .reading article.current h3 { color: #315f85; }
  .reading h3 { margin: 0 0 10px; font: 600 0.9rem system-ui, sans-serif; color: #666; }
  .greek { margin: 0; font-family: Georgia, 'Times New Roman', serif; white-space: pre-line; font-size: 1.35rem; line-height: 1.9; overflow-wrap: anywhere; }
  .translation-import { margin-top: 16px; }
  .translation-controls { margin-top: 14px; }
  .parallel-translation { border-top: 1px solid #e1e1e1; margin-top: 18px; padding-top: 12px; }
  .translation-name { font: 600 0.85rem system-ui, sans-serif; color: #666; margin: 0 0 8px; }
  .translated-text { margin: 0; font-family: Georgia, 'Times New Roman', serif; white-space: pre-line; font-size: 1.15rem; line-height: 1.65; overflow-wrap: anywhere; }
  .annotations li { margin-bottom: 8px; line-height: 1.5; }
  .annotations { margin-top: 12px; color: #666; font-size: 0.9rem; }
  .source { border: 1px solid #ddd; padding: 16px; margin-top: 24px; border-radius: 10px; font-size: 0.9rem; line-height: 1.55; }
  .source-id { overflow-wrap: anywhere; font-size: 0.82rem; color: #666; }
  .source h3 { font-size: 1rem; }
  summary { cursor: pointer; }
  .bottom { margin: 20px 0; }
  @media (max-width: 480px) { .greek { font-size: 1.19rem; } .navigation button { font-size: 0.8rem; } }
</style>
