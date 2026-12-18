
<script>
  import { onMount } from 'svelte';

  import {
    getResourceLinksByVolume,
    saveResourceLink,
    deleteResourceLink
  } from './library-storage.js';

  import {
    historicalPeriods,
    authors,
    works
  } from './library-catalog.js';

  import {
    resources
  } from './resource-catalog.js';

  import { translate } from '#lib/i18n/index.js';

  export let volumeId;
  export let currentLanguage = 'en';

  let resourceLinks = [];
  let loading = false;
  let errorMessage = '';

  let savingAssociation = false;
  let successMessage = '';

  // --------------------------------
  // CATALOGUE SELECTION
  // --------------------------------

  let selectedPeriodId = '';
  let selectedAuthorId = '';
  let selectedWorkId = '';
  let selectedResourceId = '';

  // --------------------------------
  // FILTER THE UNIVERSAL CATALOGUE
  // --------------------------------

  $: availableAuthors = authors.filter(
    author => author.periodId === selectedPeriodId
  );

  $: availableWorks = works.filter(
    work => work.authorId === selectedAuthorId
  );

  $: availableResources = resources.filter(
    resource => resource.workId === selectedWorkId
  );

  // --------------------------------
  // RESET DEPENDENT SELECTIONS
  // --------------------------------

  function handlePeriodChange() {
    selectedAuthorId = '';
    selectedWorkId = '';
    selectedResourceId = '';
  }

  function handleAuthorChange() {
    selectedWorkId = '';
    selectedResourceId = '';
  }

  function handleWorkChange() {
    selectedResourceId = '';
  }

  // --------------------------------
  // CREATE RESOURCE ASSOCIATION
  // --------------------------------

  async function handleCreateAssociation() {
    if (
      !selectedResourceId ||
      savingAssociation ||
      loading
    ) {
      return;
    }

    savingAssociation = true;
    errorMessage = '';
    successMessage = '';

    try {
      const resourceExists = resources.some(
        resource => resource.id === selectedResourceId
      );

      if (!resourceExists) {
        throw new Error(
          translate(
            currentLanguage,
            'resourceAssociations.resourceNotFound'
          )
        );
      }

      await saveResourceLink(
        selectedResourceId,
        volumeId
      );

      await refreshAssociations();

      if (!errorMessage) {
        successMessage = 'resourceAssociations.saved';
      }

    } catch (error) {
      errorMessage = error.message;

    } finally {
      savingAssociation = false;
    }
  }

  // --------------------------------
  // RESOLVE ASSOCIATION DETAILS
  // --------------------------------

  function getAssociationDetails(
    resourceId,
    language
  ) {
    const resource = resources.find(
      item => item.id === resourceId
    );

    const work = resource
      ? works.find(
          item => item.id === resource.workId
        )
      : null;

    const author = work
      ? authors.find(
          item => item.id === work.authorId
        )
      : null;

    return {
      authorName:
        author?.names?.[language] ??
        author?.names?.en ??
        author?.originalName ??
        '',

      workTitle:
        work?.titles?.[language] ??
        work?.titles?.en ??
        work?.originalTitle ??
        '',

      resourceTitle:
        resource?.titles?.[language] ??
        resource?.titles?.en ??
        resourceId
    };
  }

  // --------------------------------
  // REMOVE RESOURCE ASSOCIATION
  // --------------------------------

  async function handleRemoveAssociation(link) {
    if (savingAssociation || loading) {
      return;
    }

    const details = getAssociationDetails(
      link.resourceId,
      currentLanguage
    );

    const confirmed = window.confirm(
      translate(
        currentLanguage,
        'resourceAssociations.removePrompt'
      ) +
      '\n\n' +
      details.workTitle + '\n' +
      details.resourceTitle + '\n\n' +
      translate(
        currentLanguage,
        'resourceAssociations.volumePreserved'
      )
    );

    if (!confirmed) return;

    savingAssociation = true;
    errorMessage = '';
    successMessage = '';

    try {
      await deleteResourceLink(link.id);

      await refreshAssociations();

      if (!errorMessage) {
        successMessage = 'resourceAssociations.removed';
      }

    } catch (error) {
      errorMessage = error.message;

    } finally {
      savingAssociation = false;
    }
  }

  // --------------------------------
  // REFRESH RESOURCE ASSOCIATIONS
  // --------------------------------

  async function refreshAssociations() {
    loading = true;
    errorMessage = '';

    try {
      resourceLinks =
        await getResourceLinksByVolume(volumeId);

    } catch (error) {
      errorMessage = error.message;

    } finally {
      loading = false;
    }
  }

  onMount(() => {
    refreshAssociations();
  });
</script>

<section class="volume-associations">

  <h4>
    {translate(
      currentLanguage,
      'resourceAssociations.title'
    )}
  </h4>

  {#if loading}

    <p>
      {translate(
        currentLanguage,
        'resourceAssociations.loading'
      )}
    </p>

  {:else if errorMessage}

    <p class="association-error">
      {translate(currentLanguage, 'localLibrary.error')}:
      {errorMessage}
    </p>

  {:else}

    <p>
      {translate(
        currentLanguage,
        'resourceAssociations.count'
      )}:
      {resourceLinks.length}
    </p>

    {#each resourceLinks as link (link.id)}

      {@const details = getAssociationDetails(
        link.resourceId,
        currentLanguage
      )}

      <div class="association-item">

        {#if details.authorName}
          <span class="association-author">
            {details.authorName}
          </span>
        {/if}

        {#if details.workTitle}
          <strong class="association-work">
            {details.workTitle}
          </strong>
        {/if}

        <span class="association-resource">
          {details.resourceTitle}
        </span>

        <button
          type="button"
          class="remove-association-button"
          disabled={savingAssociation || loading}
          on:click={() => handleRemoveAssociation(link)}
        >
          🔗 {translate(
            currentLanguage,
            'resourceAssociations.remove'
          )}
        </button>

      </div>

    {:else}

      <p>
        {translate(
          currentLanguage,
          'resourceAssociations.empty'
        )}
      </p>

    {/each}

  {/if}

  <div class="association-form">

    <h4>
      {translate(
        currentLanguage,
        'resourceAssociations.addAssociation'
      )}
    </h4>

    <!-- HISTORICAL PERIOD -->

    <label>

      {translate(
        currentLanguage,
        'resourceAssociations.historicalPeriod'
      )}

      <select
        bind:value={selectedPeriodId}
        on:change={handlePeriodChange}
      >
        <option value="">
          {translate(
            currentLanguage,
            'resourceAssociations.selectPeriod'
          )}
        </option>

        {#each historicalPeriods as period}
          <option value={period.id}>
            {translate(
              currentLanguage,
              period.titleKey
            )}
          </option>
        {/each}

      </select>
    </label>

    <!-- AUTHOR -->

    <label>

      {translate(
        currentLanguage,
        'resourceAssociations.author'
      )}

      <select
        bind:value={selectedAuthorId}
        on:change={handleAuthorChange}
        disabled={!availableAuthors.length}
      >
        <option value="">
          {translate(
            currentLanguage,
            'resourceAssociations.selectAuthor'
          )}
        </option>

        {#each availableAuthors as author}
          <option value={author.id}>
            {author.names?.[currentLanguage]
              ?? author.names?.en
              ?? author.originalName
              ?? author.id}
          </option>
        {/each}

      </select>
    </label>

    <!-- WORK -->

    <label>

      {translate(
        currentLanguage,
        'resourceAssociations.work'
      )}

      <select
        bind:value={selectedWorkId}
        on:change={handleWorkChange}
        disabled={!availableWorks.length}
      >
        <option value="">
          {translate(
            currentLanguage,
            'resourceAssociations.selectWork'
          )}
        </option>

        {#each availableWorks as work}
          <option value={work.id}>
            {work.titles?.[currentLanguage]
              ?? work.titles?.en
              ?? work.originalTitle
              ?? work.id}
          </option>
        {/each}

      </select>
    </label>

    <!-- RESOURCE -->

    <label>

      {translate(
        currentLanguage,
        'resourceAssociations.edition'
      )}

      <select
        bind:value={selectedResourceId}
        disabled={!availableResources.length}
      >
        <option value="">
          {translate(
            currentLanguage,
            'resourceAssociations.selectResource'
          )}
        </option>

        {#each availableResources as resource}
          <option value={resource.id}>
            {resource.titles?.[currentLanguage]
              ?? resource.titles?.en
              ?? resource.id}
          </option>
        {/each}

      </select>
    </label>

    {#if selectedResourceId}

      <p class="selected-resource">
        {translate(
          currentLanguage,
          'resourceAssociations.selectedResource'
        )}:
        {selectedResourceId}
      </p>

    {/if}

    <button
      type="button"
      class="associate-button"
      disabled={
        !selectedResourceId ||
        savingAssociation ||
        loading
      }
      on:click={handleCreateAssociation}
    >
      {savingAssociation
        ? translate(
            currentLanguage,
            'resourceAssociations.saving'
          )
        : '🔗 ' + translate(
            currentLanguage,
            'resourceAssociations.associate'
          )}
    </button>

    {#if successMessage}

      <p class="association-success">
        {translate(currentLanguage, successMessage)}
      </p>

    {/if}

  </div>

</section>

<style>
  .volume-associations {
    margin-top: 12px;
    padding: 14px;
    border: 1px solid #cccccc;
    border-radius: 10px;
  }

  .association-error {
    color: #c62828;
  }

  .association-form {
    display: flex;
    flex-direction: column;
    gap: 14px;
    margin-top: 20px;
    padding-top: 16px;
    border-top: 1px solid #cccccc;
  }

  .association-form h4 {
    margin: 0 0 4px;
  }

  .association-form label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 14px;
    font-weight: 500;
  }

  .association-form select {
    width: 100%;
    box-sizing: border-box;
    padding: 10px;
    border: 1px solid #cccccc;
    border-radius: 6px;
    font-size: 16px;
    background: transparent;
    color: inherit;
  }

  .association-form select:disabled {
    opacity: 0.5;
  }

  .selected-resource {
    font-size: 13px;
    overflow-wrap: anywhere;
  }

  .associate-button {
    width: 100%;
    padding: 12px;
    border: none;
    border-radius: 8px;
    background: #2563eb;
    color: #ffffff;
    font-size: 15px;
    font-weight: 500;
    cursor: pointer;
  }

  .associate-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .association-success {
    color: #16803c;
    font-size: 14px;
    font-weight: 500;
  }

  .association-item {
    display: flex;
    flex-direction: column;
    gap: 5px;
    padding: 12px;
    margin: 8px 0;
    border: 1px solid #cccccc;
    border-radius: 8px;
  }

  .association-author {
    font-size: 13px;
    opacity: 0.75;
  }

  .association-work {
    font-size: 16px;
    font-weight: 600;
  }

  .association-resource {
    font-size: 14px;
    overflow-wrap: anywhere;
  }

  .remove-association-button {
    align-self: flex-end;
    margin-top: 6px;
    padding: 8px 12px;
    border: 1px solid #cccccc;
    border-radius: 6px;
    background: transparent;
    color: #c62828;
    font-size: 13px;
    cursor: pointer;
  }

  .remove-association-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
</style>
