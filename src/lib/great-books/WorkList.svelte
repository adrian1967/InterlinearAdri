
<script>
  import { getWorksByAuthor } from './library-catalog.js';

  export let currentLanguage = 'en';
  export let authorId = null;
  export let onSelectWork = () => {};

  const emptyMessages = {
    en: 'No works listed yet.',
    fr: 'Aucune œuvre répertoriée pour le moment.',
    pt: 'Nenhuma obra catalogada por enquanto.'
  };

  $: authorWorks = getWorksByAuthor(authorId);
</script>

<section class="work-list">

  {#each authorWorks as work (work.id)}

    <button
      type="button"
      class="work-card"
      on:click={() => onSelectWork(work.id)}
    >
      <div class="work-heading">
        <span class="work-icon">📖</span>

        <strong>
          {work.titles[currentLanguage] ?? work.titles.en ?? work.originalTitle}
        </strong>

        <span class="arrow">❯</span>
      </div>

      <div class="original-title">
        {work.originalTitle}
      </div>
    </button>

  {:else}

    <p class="empty-message">
      {emptyMessages[currentLanguage] ?? emptyMessages.en}
    </p>

  {/each}

</section>

<style>
  .work-list {
    display: grid;
    gap: 12px;
    margin-top: 30px;
    text-align: left;
  }

  .work-card {
    display: block;
    width: 100%;
    padding: 20px;
    border: 0;
    border-radius: 12px;
    background: #f0f0f0;
    color: #111;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }

  .work-heading {
    display: flex;
    align-items: center;
    gap: 14px;
    font-size: 20px;
  }

  .work-icon {
    font-size: 24px;
  }

  .arrow {
    margin-left: auto;
    color: #666;
  }

  .original-title {
    margin-top: 6px;
    margin-left: 42px;
    font-size: 16px;
    color: #777;
  }

  .empty-message {
    color: #777;
    font-style: italic;
    text-align: center;
  }
</style>
