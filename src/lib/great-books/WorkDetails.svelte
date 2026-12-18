
<script>
  import {
    getWorkById,
    getAuthorById
  } from './library-catalog.js';

  export let currentLanguage = 'en';
  export let workId = null;
  export let onSelectSection = () => {};

  $: work = getWorkById(workId);
  $: author = work
    ? getAuthorById(work.authorId)
    : null;

  const sections = [
    {
      id: 'reading',
      icon: '📖',
      titleKey: 'workDetails.read',
      descriptionKey: 'workDetails.readDescription'
    },
    {
      id: 'original',
      icon: '🔤',
      titleKey: 'workDetails.original',
      descriptionKey: 'workDetails.originalDescription'
    },
    {
      id: 'historical-sources',
      icon: '📜',
      titleKey: 'workDetails.sources',
      descriptionKey: 'workDetails.sourcesDescription'
    },
    {
      id: 'study',
      icon: '🎓',
      titleKey: 'workDetails.study',
      descriptionKey: 'workDetails.studyDescription'
    }
  ];

  import { translate } from '#lib/i18n/index.js';
</script>

{#if work}

  <section class="work-details">

    <h1>
      {work.titles[currentLanguage]
        ?? work.titles.en
        ?? work.originalTitle}
    </h1>

    <p class="original-title">
      {work.originalTitle}
    </p>

    {#if author}
      <p class="author-name">
        {author.names[currentLanguage]
          ?? author.names.en
          ?? author.originalName}
      </p>
    {/if}

    <div class="section-list">

      {#each sections as section (section.id)}

        <button
          type="button"
          class="section-card"
          on:click={() => onSelectSection(section.id)}
        >
          <div class="section-heading">
            <span class="section-icon">
              {section.icon}
            </span>

            <strong>
              {translate(currentLanguage, section.titleKey)}
            </strong>

            <span class="arrow">❯</span>
          </div>

          <div class="description">
            {translate(
              currentLanguage,
              section.descriptionKey
            )}
          </div>
        </button>

      {/each}

    </div>

  </section>

{/if}

<style>
  .work-details {
    text-align: center;
  }

  .original-title {
    font-size: 20px;
    color: #777;
  }

  .author-name {
    font-size: 18px;
  }

  .section-list {
    display: grid;
    gap: 12px;
    margin-top: 30px;
    text-align: left;
  }

  .section-card {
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

  .section-heading {
    display: flex;
    align-items: center;
    gap: 14px;
    font-size: 20px;
  }

  .section-icon {
    font-size: 26px;
  }

  .arrow {
    margin-left: auto;
    color: #666;
  }

  .description {
    margin-top: 6px;
    margin-left: 46px;
    font-size: 14px;
    color: #777;
  }
</style>
