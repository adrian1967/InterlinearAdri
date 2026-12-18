
<script>
  import DOMPurify from 'isomorphic-dompurify';
  import { translate } from '#lib/i18n/index.js';
import {
  saveVolume,
  getVolumeMetadata,
  getVolume,
  renameVolume,
  deleteVolume
} from './library-storage.js';
import { onMount } from 'svelte';
import VolumeAssociations from './VolumeAssociations.svelte';


  export let currentLanguage = 'en';

export let initialVolumeId = null;

  let fileName = "";
  let bookText = "";
let currentVolumeId = null;
let storageMessage = '';
let saving = false;

let storedVolumes = [];

let managedVolumeId = null;
let associationVolumeId = null;
function toggleVolumeMenu(volumeId) {
  managedVolumeId =
    managedVolumeId === volumeId
      ? null
      : volumeId;
}

function toggleVolumeAssociations(volumeId) {
  associationVolumeId =
    associationVolumeId === volumeId
      ? null
      : volumeId;
}

async function handleDeleteVolume(volume) {
  if (saving) return;

  
const confirmed = window.confirm(
  translate(currentLanguage, 'localLibrary.deletePrompt') +
  '\n\n' + volume.title + '\n\n' +
  translate(currentLanguage, 'localLibrary.originalFilePreserved')
);


  if (!confirmed) return;

  saving = true;
  libraryError = '';

  try {
    await deleteVolume(volume.id);

    if (currentVolumeId === volume.id) {
      currentVolumeId = null;
      fileName = '';
      bookText = '';
      storageMessage = '';
    }

    managedVolumeId = null;

    await refreshLibrary();

  } catch (error) {
    libraryError = error.message;

  } finally {
    saving = false;
  }
}


function showVolumeInformation(volume) {
  const sizeKB = (volume.size / 1024).toLocaleString(
    currentLanguage,
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }
  );

  const importedDate = volume.importedAt
    ? new Date(volume.importedAt)
        .toLocaleString(currentLanguage)
    : translate(currentLanguage, 'localLibrary.unknown');

  window.alert(
    translate(currentLanguage, 'localLibrary.title') +
    ': ' + volume.title + '\n\n' +

    translate(currentLanguage, 'localLibrary.originalFile') +
    ': ' + volume.fileName + '\n\n' +

    translate(currentLanguage, 'localLibrary.originalFileSize') +
    ': ' + sizeKB + ' KiB\n\n' +

    translate(currentLanguage, 'localLibrary.imported') +
    ': ' + importedDate + '\n\n' +

    translate(currentLanguage, 'localLibrary.storage') +
    ': ' +
    translate(currentLanguage, 'localLibrary.localStorage')
  );
}



async function handleRenameVolume(volume) {
  if (saving) return;

  
const newTitle = window.prompt(
  translate(currentLanguage, 'localLibrary.renamePrompt'),
  volume.title
);


  if (newTitle === null) return;

  if (
    !newTitle.trim() ||
    newTitle.trim() === volume.title
  ) {
    return;
  }

  saving = true;
  libraryError = '';

  try {
    await renameVolume(
      volume.id,
      newTitle.trim()
    );

    managedVolumeId = null;

    await refreshLibrary();

  } catch (error) {
    libraryError = error.message;

  } finally {
    saving = false;
  }
}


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

onMount(async () => {
  await refreshLibrary();

  if (initialVolumeId) {
    await openStoredVolume(initialVolumeId);
  }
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

    
storageMessage = translate(
  currentLanguage,
  'localLibrary.volumeLoaded'
);


  } catch (error) {
    
storageMessage =
  translate(currentLanguage, 'localLibrary.error') +
  ': ' + error.message;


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
    
storageMessage = translate(
  currentLanguage,
  'localLibrary.volumeSaved'
);


    await refreshLibrary();


  } catch (error) {
    
storageMessage =
  translate(currentLanguage, 'localLibrary.error') +
  ': ' + error.message;


  } finally {
    saving = false;
    event.target.value = '';
  }
}

</script>

<section class="book-reader">

  <h2>{translate(currentLanguage, 'navigation.library')}</h2>


<label class="open-volume-button">
  📂 {translate(currentLanguage, 'localLibrary.importVolume')}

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
  <p>
    {translate(currentLanguage, 'localLibrary.saving')}
  </p>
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

<h3>
  {translate(currentLanguage, 'localLibrary.storedVolumes')}
  ({storedVolumes.length})
</h3>


  {#if libraryError}

    <p class="library-error">
      {libraryError}
    </p>

  {/if}

  {#each storedVolumes as volume (volume.id)}

  
<div class="volume-container">

  <div class="volume-row">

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

    <button
      type="button"
      class="volume-menu-button"
      
aria-label={translate(currentLanguage, 'localLibrary.manageVolume')}

      aria-expanded={managedVolumeId === volume.id}
      disabled={saving}
      on:click={() => toggleVolumeMenu(volume.id)}
    >
      ⋮
    </button>

  </div>

  {#if managedVolumeId === volume.id}

    <div class="volume-menu">

<button
  type="button"
  disabled={saving}
  on:click={() => handleRenameVolume(volume)}
>
  
✏️ {translate(currentLanguage, 'localLibrary.rename')}

</button>

<button
  type="button"
  disabled={saving}
  on:click={() => showVolumeInformation(volume)}
>
  
ℹ️ {translate(currentLanguage, 'localLibrary.information')}

</button>

<button
  type="button"
  disabled={saving}
  on:click={() => toggleVolumeAssociations(volume.id)}
>
  
🔗 {translate(currentLanguage, 'resourceAssociations.title')}

</button>

<button
  type="button"
  class="delete-option"
  disabled={saving}
  on:click={() => handleDeleteVolume(volume)}
>
  
🗑️ {translate(currentLanguage, 'localLibrary.delete')}

</button>

    </div>

  {/if}

{#if associationVolumeId === volume.id}
  
<VolumeAssociations
  volumeId={volume.id}
  currentLanguage={currentLanguage}
/>

{/if}


</div>

  {:else}

    <p class="volume-information">
      
{translate(currentLanguage, 'localLibrary.noStoredVolumes')}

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


.volume-container {
  margin-bottom: 12px;
}

.volume-row {
  display: flex;
  align-items: stretch;
  gap: 6px;
}

.volume-row .stored-volume {
  flex: 1;
  min-width: 0;
  margin-bottom: 0;
  overflow-wrap: anywhere;
}

.volume-menu-button {
  flex-shrink: 0;
  width: 48px;
  border: 0;
  border-radius: 12px;
  background: #f0f0f0;
  color: #555;
  font-size: 28px;
  cursor: pointer;
}

.volume-menu-button:hover {
  background: #e8e8e8;
}

.volume-menu {
  display: grid;
  gap: 6px;
  padding: 12px;
  margin-top: 6px;
  border: 1px solid #ddd;
  border-radius: 12px;
}

.volume-menu button {
  padding: 12px;
  border: 0;
  border-radius: 8px;
  background: #f0f0f0;
  color: #111;
  font: inherit;
  text-align: left;
}

.volume-menu button:disabled {
  opacity: 0.6;
}

.volume-menu .delete-option {
  color: #c62828;
}


</style>
