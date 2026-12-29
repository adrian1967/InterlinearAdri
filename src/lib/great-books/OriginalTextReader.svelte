<script>
  import { onMount, tick } from 'svelte';
  import { getWorkById } from './library-catalog.js';
  import {
    MAX_ORIGINAL_TEXT_BYTES, collectTextEditions, editionKey, validateOriginalText,
    readingSections, adjacentReadingTarget, referencePage
  } from './original-text-data.js';
  import { addOriginalText, listOriginalTexts } from './original-text-storage.js';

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
    digitalRelease: 'Édition numérique', checksum: 'Empreinte SHA-256 du XML'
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
    digitalRelease: 'Digital edition', checksum: 'XML SHA-256 fingerprint'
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
    digitalRelease: 'Edição digital', checksum: 'Impressão SHA-256 do XML'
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

  onMount(() => {
    mounted = true;
    refresh();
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
        <article class:current={section.reference === reference} id={'original-section-' + section.reference}>
          <h3>{section.reference}</h3>
          <p class="greek" lang="grc">{section.text}</p>
          {#if notes.length}
            <details class="annotations">
              <summary>{ui.annotations} ({notes.length})</summary>
              <ul>
                {#each notes as note}
                  <li>{ui[note.kind]}{note.text ? ':' : ''} <span lang={note.kind === 'bibliography' ? 'en' : 'grc'}>{note.text || '[…]'}</span></li>
                {/each}
              </ul>
            </details>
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
  .annotations { margin-top: 12px; color: #666; font-size: 0.9rem; }
  .source { border: 1px solid #ddd; padding: 16px; margin-top: 24px; border-radius: 10px; font-size: 0.9rem; line-height: 1.55; }
  .source-id { overflow-wrap: anywhere; font-size: 0.82rem; color: #666; }
  .source h3 { font-size: 1rem; }
  summary { cursor: pointer; }
  .bottom { margin: 20px 0; }
  @media (max-width: 480px) { .greek { font-size: 1.19rem; } .navigation button { font-size: 0.8rem; } }
</style>
