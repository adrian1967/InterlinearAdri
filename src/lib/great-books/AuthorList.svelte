
<script>
  import { getAuthorsByPeriod } from './library-catalog.js';

  export let currentLanguage = 'en';
  export let periodId = 'antiquity';
  export let onSelectAuthor = () => {};

  $: periodAuthors = getAuthorsByPeriod(periodId);
</script>

<section class="author-list">

  {#each periodAuthors as author (author.id)}

    <button
      type="button"
      class="author-card"
      on:click={() => onSelectAuthor(author.id)}
    >
      <div class="author-heading">
        <span class="author-icon">👤</span>

        <strong>
          {author.names[currentLanguage] ?? author.names.en ?? author.originalName}
        </strong>

        <span class="arrow">❯</span>
      </div>

      <div class="original-name">
        {author.originalName}
      </div>
    </button>

  {/each}

</section>

<style>
  .author-list {
    display: grid;
    gap: 12px;
    margin-top: 30px;
    text-align: left;
  }

  .author-card {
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

  .author-heading {
    display: flex;
    align-items: center;
    gap: 14px;
    font-size: 20px;
  }

  .author-icon {
    font-size: 24px;
  }

  .arrow {
    margin-left: auto;
    color: #666;
  }

  .original-name {
    margin-top: 6px;
    margin-left: 42px;
    font-size: 16px;
    color: #777;
  }
</style>
