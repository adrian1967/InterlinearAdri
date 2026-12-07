
<script>
  import DOMPurify from 'isomorphic-dompurify';
  import { translate } from '$lib/i18n';

  export let currentLanguage = 'en';

  let fileName = "";
  let bookText = "";



  async function openBook(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    fileName = file.name;

  const rawText = await file.text();

bookText = DOMPurify.sanitize(rawText, {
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

</style>
