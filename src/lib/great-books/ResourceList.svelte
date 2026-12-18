
<script>
  import {
    getResourcesBySection,
    RIGHTS_STATUS,
    canOpenExternalResource
  } from './resource-catalog.js';

  import { translate } from '#lib/i18n/index.js';
  import { onMount } from 'svelte';

  import {
    getResourceLinksByResource,
    getVolumeMetadata
  } from './library-storage.js';

  export let currentLanguage = 'en';
  export let workId = null;
  export let sectionId = null;

  export let onOpenLocalVolume = () => {};

  // --------------------------------
  // LOCAL RESOURCE AVAILABILITY
  // --------------------------------

  let localVolumesByResource = {};
  let localAvailabilityLoading = false;
  let localAvailabilityError = '';

  let componentMounted = false;
  let availabilityRequestId = 0;

  $: sectionResources =
    getResourcesBySection(workId, sectionId);

  // --------------------------------
  // FIND ASSOCIATED LOCAL VOLUMES
  // --------------------------------

  async function refreshLocalAvailability(resourceList) {
    const requestId = ++availabilityRequestId;

    localAvailabilityLoading = true;
    localAvailabilityError = '';
    localVolumesByResource = {};

    try {
      const localVolumes = await getVolumeMetadata();

      const volumesById = new Map(
        localVolumes.map(volume => [
          volume.id,
          volume
        ])
      );

      const entries = await Promise.all(
        resourceList.map(async resource => {
          const links =
            await getResourceLinksByResource(
              resource.id
            );

          const availableVolumes = links
            .filter(link =>
              volumesById.has(link.volumeId)
            )
            .map(link => ({
              linkId: link.id,
              volumeId: link.volumeId,
              locator: link.locator,
              title: volumesById.get(
                link.volumeId
              ).title
            }));

          return [
            resource.id,
            availableVolumes
          ];
        })
      );

      if (
        componentMounted &&
        requestId === availabilityRequestId
      ) {
        localVolumesByResource =
          Object.fromEntries(entries);
      }

    } catch (error) {
      if (
        componentMounted &&
        requestId === availabilityRequestId
      ) {
        localAvailabilityError = error.message;
      }

    } finally {
      if (
        componentMounted &&
        requestId === availabilityRequestId
      ) {
        localAvailabilityLoading = false;
      }
    }
  }

  // --------------------------------
  // RESOURCE RIGHTS
  // --------------------------------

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

  // --------------------------------
  // COMPONENT INITIALIZATION
  // --------------------------------

  onMount(() => {
    componentMounted = true;

    return () => {
      componentMounted = false;
      availabilityRequestId++;
    };
  });

  $: if (componentMounted) {
    refreshLocalAvailability(sectionResources);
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

      <!-- LOCAL RESOURCE AVAILABILITY -->

      <div class="local-availability">

        {#if localAvailabilityLoading}

          <p class="local-status">
            {translate(
              currentLanguage,
              'resourceAssociations.checkingAvailability'
            )}
          </p>

        {:else if localAvailabilityError}

          <p class="local-error">
            {translate(
              currentLanguage,
              'resourceAssociations.availabilityError'
            )}
            {localAvailabilityError}
          </p>

        {:else if localVolumesByResource[resource.id]?.length}

          <p class="local-available">
            ✓ {translate(
              currentLanguage,
              'resourceAssociations.availableLocally'
            )}
          </p>

          {#each localVolumesByResource[resource.id] as localVolume (localVolume.linkId)}

            <button
              type="button"
              class="local-volume"
              on:click={() => onOpenLocalVolume(localVolume.volumeId)}
            >
              <span class="local-volume-heading">
                <strong>📖 {localVolume.title}</strong>
                <span class="local-volume-arrow">❯</span>
              </span>

              {#if localVolume.locator}

                <span class="local-locator">
                  {localVolume.locator}
                </span>

              {/if}

            </button>

          {/each}

        {:else}

          <p class="local-status">
            {translate(
              currentLanguage,
              'resourceAssociations.noLocalVolume'
            )}
          </p>

        {/if}

      </div>

      <!-- EXTERNAL RESOURCE ACCESS -->

      {#if canOpenExternalResource(resource)}

        <a
          class="resource-link"
          href={resource.access.location}
          target="_blank"
          rel="noopener noreferrer"
        >
          ↗ {translate(
            currentLanguage,
            'resources.openResource'
          )}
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

  .local-availability {
    margin-top: 16px;
    padding-top: 12px;
    border-top: 1px solid #cccccc;
  }

  .local-status {
    font-size: 13px;
    color: #777777;
    margin: 4px 0;
  }

  .local-available {
    font-size: 14px;
    font-weight: 500;
    color: #16803c;
    margin: 4px 0 10px;
  }

  .local-volume {
    display: flex;
    flex-direction: column;
    gap: 5px;
    padding: 12px;
    margin-top: 8px;
    background: #ffffff;
    border: 1px solid #cccccc;
    border-radius: 8px;
    font-size: 15px;
    overflow-wrap: anywhere;
  }

  .local-locator {
    font-size: 13px;
    color: #666666;
  }

  .local-error {
    font-size: 13px;
    color: #c62828;
  }

  button.local-volume {
    width: 100%;
    box-sizing: border-box;
    text-align: left;
    font-family: inherit;
    color: #111111;
    cursor: pointer;
  }

  button.local-volume:hover {
    background: #e8e8e8;
  }

  .local-volume-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    width: 100%;
  }

  .local-volume-arrow {
    color: #666666;
    flex-shrink: 0;
  }
</style>
