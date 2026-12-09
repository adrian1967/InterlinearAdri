
<script>
  import DOMPurify from 'isomorphic-dompurify';
  import { translate } from '$lib/i18n';


import {
  saveVolume,
  getVolumeMetadata,
  getVolume
} from './library-storage.js';

import { onMount } from 'svelte';

  export let currentLanguage = 'en';


  let fileName = "";
  let bookText = "";
let currentVolumeId = null;
let storageMessage = '';
let saving = false;

let storedVolumes = [];
let libraryError = '';

async function refreshLibrary() {
  libraryError = '';

  try {
    storedVolumes = await getVolumeMetadata();

    storedVolumes = storedVolumes.sort(
      (a, b) =>
        (b.importedAt ?? '').localeCompare(
          a.importedAt ?? ''
        )
    );

  } catch (error) {
    libraryError = error.message;
  }
}

onMount(() => {
  refreshLibrary();
});

async function openStoredVolume(volumeId) {
  if (saving) return;

  saving = true;
  storageMessage = '';
  currentVolumeId = null;
  fileName = '';
  bookText = '';

  try {
    const volume = await getVolume(volumeId);

    if (!volume) {
      throw new Error('Volume not found.');
    }

    const sanitizedText = DOMPurify.sanitize(
      volume.content,
      {
        ALLOWED_TAGS: [
          'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
          'p', 'div', 'span', 'br', 'hr',
          'b', 'strong', 'i', 'em', 'u',
          'blockquote', 'sup', 'sub',
          'ul', 'ol', 'li',
          'table', 'thead', 'tbody', 'tr', 'td', 'th'
        ],
        ALLOWED_ATTR: [],
        ALLOW_DATA_ATTR: false,
        ALLOW_ARIA_ATTR: false
      }
    );

    currentVolumeId = volume.id;
    fileName = volume.fileName;
    bookText = sanitizedText;

    storageMessage =
      'PASS - Volume loaded from local library';

  } catch (error) {
    storageMessage = 'FAIL - ' + error.message;

  } finally {
    saving = false;
  }
}

async function openBook(event) {
  const file = event.target.files?.[0];

  if (!file || saving) return;

  saving = true;
  storageMessage = '';
  currentVolumeId = null;
  fileName = '';
  bookText = '';

  try {
    const rawText = await file.text();

    const sanitizedText = DOMPurify.sanitize(rawText, {
      ALLOWED_TAGS: [
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'p', 'div', 'span', 'br', 'hr',
        'b', 'strong', 'i', 'em', 'u',
        'blockquote', 'sup', 'sub',
        'ul', 'ol', 'li',
        'table', 'thead', 'tbody', 'tr', 'td', 'th'
      ],
      ALLOWED_ATTR: [],
      ALLOW_DATA_ATTR: false,
      ALLOW_ARIA_ATTR: false
    });

    fileName = file.name;
    bookText = sanitizedText;

    const volumeId = crypto.randomUUID();

    const volume = {
      id: volumeId,
      title: file.name,
      fileName: file.name,
      content: sanitizedText,
      size: file.size,
      importedAt: new Date().toISOString()
    };

    await saveVolume(volume);

    currentVolumeId = volumeId;
    storageMessage = 'PASS - Volume saved locally';

    await refreshLibrary();


  } catch (error) {
    storageMessage = 'FAIL - ' + error.message;

  } finally {
    saving = false;
    event.target.value = '';
  }
}

</script>

<section class="book-reader">

  <h2>{translate(currentLanguage, 'navigation.library')}</h2>


<label class="open-volume-button">
  📂 {translate(currentLanguage, 'navigation.openLocalVolume')}

  <input
    type="file"
    accept=".html,.htm,.txt"
    on:change={openBook}
    style="display: none;"
  />
</label>

{#if !fileName}
  <p class="file-name">
    {translate(currentLanguage, 'navigation.noVolumeSelected')}
  </p>
{/if}

  {#if fileName}
    <p class="file-name">{fileName}</p>
  {/if}


{#if saving}
  <p>Saving...</p>
{/if}

{#if storageMessage}
  <p
    style="font-size: 14px;"
    style:color={currentVolumeId ? '#16803c' : '#c62828'}
  >
    {storageMessage}
  </p>
{/if}


<div class="stored-library">

  <h3>Stored volumes ({storedVolumes.length})</h3>

  {#if libraryError}

    <p class="library-error">
      {libraryError}
    </p>

  {/if}

  {#each storedVolumes as volume (volume.id)}

  
<button
  type="button"
  class="stored-volume"
  disabled={saving}
  on:click={() => openStoredVolume(volume.id)}
>

  <strong>📖 {volume.title}</strong>

  <span class="volume-arrow">❯</span>

  {#if volume.importedAt}
    <span class="volume-information">
      {new Date(volume.importedAt).toLocaleDateString(currentLanguage)}
    </span>
  {/if}

</button>


  {:else}

    <p class="volume-information">
      No stored volumes.
    </p>

  {/each}

</div>


  {#if bookText}
    <article class="book-content">
  {@html bookText}
</article>
  {/if}

</section>

<style>
  .book-reader {
    max-width: 800px;
    margin: 20px auto;
    padding: 20px;
  }

  .file-name {
    font-size: 13px;
    color: #777;
    font-style: italic;
  }

  .book-content {
  font-family: Georgia, serif;
  overflow-wrap: anywhere;
  font-size: 18px;
  line-height: 1.8;
  margin-top: 30px;
  text-align: left;
}
.open-volume-button {
  display: inline-block;
  background: #f0f0f0;
  color: #111;
  padding: 14px 24px;
  border-radius: 12px;
  font-size: 18px;
  cursor: pointer;
}


.stored-library {
  margin-top: 30px;
  margin-bottom: 30px;
  text-align: left;
}


.stored-volume {
  display: block;
  width: 100%;
  padding: 18px;
  margin-bottom: 12px;
  border: 0;
  border-radius: 12px;
  background: #f0f0f0;
  color: #111;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.stored-volume:hover {
  background: #e8e8e8;
}

.stored-volume .volume-information {
  display: block;
}

.volume-arrow {
  float: right;
  color: #666;
}


.volume-information {
  margin-top: 6px;
  font-size: 13px;
  color: #777;
}

.library-error {
  color: #c62828;
  font-size: 14px;
}


</style>
