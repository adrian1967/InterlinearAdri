
<script>

import {
  getResourcesBySection,
  RIGHTS_STATUS,
  canOpenExternalResource
} from './resource-catalog.js';

  import { translate } from '$lib/i18n';

  export let currentLanguage = 'en';
  export let workId = null;
  export let sectionId = null;

  $: sectionResources =
    getResourcesBySection(workId, sectionId);

  function getRightsLabel(status) {
    switch (status) {
      case RIGHTS_STATUS.PUBLIC_DOMAIN:
        return 'resources.publicDomain';

      case RIGHTS_STATUS.OPEN_LICENSE:
        return 'resources.openLicense';

      case RIGHTS_STATUS.RESTRICTED:
        return 'resources.restricted';

      default:
        return 'resources.unverified';
    }
  }
</script>

<section class="resource-list">

  {#each sectionResources as resource (resource.id)}

    <article class="resource-card">

      <div class="resource-heading">
        <span class="resource-icon">📄</span>

        <strong>
          {resource.titles[currentLanguage]
            ?? resource.titles.en
            ?? resource.id}
        </strong>
      </div>

      <div class="resource-type">
        {translate(
          currentLanguage,
          'resources.types.' + resource.type
        )}
      </div>

      <div class="rights-status">
        {translate(
          currentLanguage,
          getRightsLabel(resource.rights?.status)
        )}
      </div>

      {#if resource.edition}
        <div class="edition">
          {resource.edition}
        </div>
      {/if}

{#if canOpenExternalResource(resource)}

  <a
    class="resource-link"
    href={resource.access.location}
    target="_blank"
    rel="noopener noreferrer"
  >
    ↗ {translate(currentLanguage, 'resources.openResource')}
  </a>

{/if}

    </article>

  {:else}

    <p class="empty-message">
      {translate(
        currentLanguage,
        'resources.noResources'
      )}
    </p>

  {/each}

</section>

<style>
  .resource-list {
    display: grid;
    gap: 12px;
    margin-top: 30px;
    text-align: left;
  }

  .resource-card {
    padding: 20px;
    border-radius: 12px;
    background: #f0f0f0;
    color: #111;
  }

  .resource-heading {
    display: flex;
    align-items: center;
    gap: 14px;
    font-size: 20px;
  }

  .resource-icon {
    font-size: 24px;
  }

  .resource-type {
    margin-top: 8px;
    margin-left: 42px;
    font-size: 15px;
    color: #666;
  }

  .rights-status {
    margin-top: 6px;
    margin-left: 42px;
    font-size: 14px;
    font-style: italic;
    color: #666;
  }

  .edition {
    margin-top: 6px;
    margin-left: 42px;
    font-size: 14px;
  }

  .empty-message {
    text-align: center;
    font-style: italic;
    color: #777;
  }


.resource-link {
  display: block;
  margin-top: 16px;
  padding: 12px 16px;
  border: 1px solid #ccc;
  border-radius: 8px;
  background: #fff;
  color: #333;
  font-size: 16px;
  text-align: center;
  text-decoration: none;
  cursor: pointer;
}

.resource-link:hover {
  background: #e8e8e8;
}


</style>
