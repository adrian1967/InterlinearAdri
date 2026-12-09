
<script>
  import { onMount } from 'svelte';

  import {
    getResourceLinksByVolume,
    saveResourceLink,
    deleteResourceLink
  } from './library-storage.js';

  export let volumeId;
  
// export let currentLanguage = 'en';


  let resourceLinks = [];
  let loading = false;
  let errorMessage = '';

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

  <h4>Resource associations</h4>

  {#if loading}
    <p>Loading...</p>

  {:else if errorMessage}
    <p class="association-error">
      {errorMessage}
    </p>

  {:else}
    <p>
      Associations: {resourceLinks.length}
    </p>

    {#each resourceLinks as link (link.id)}
      <p>{link.resourceId}</p>
    {:else}
      <p>No resource associations yet.</p>
    {/each}

  {/if}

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
</style>
