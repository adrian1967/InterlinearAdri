
<script>
  import {
    saveVolume,
    getVolume,
    getVolumeIds,
    deleteVolume
  } from './library-storage.js';

import { runResourceLinksTests } from './resource-links-test.js';


  let results = [];
  let running = false;

  async function runTests() {
    results = [];
    running = true;

    const testId = 'test-' + crypto.randomUUID();

    const testVolume = {
      id: testId,
      title: 'Test Volume',
      fileName: 'test-volume.txt',
      content: 'Great Books - Local storage test.',
      importedAt: new Date().toISOString()
    };

    try {
      await saveVolume(testVolume);

      results = [
        ...results,
        'PASS - Volume saved'
      ];

      const storedVolume =
        await getVolume(testId);

      if (
        storedVolume?.content !== testVolume.content ||
        storedVolume?.title !== testVolume.title
      ) {
        throw new Error('Stored content mismatch.');
      }

      results = [
        ...results,
        'PASS - Volume retrieved correctly'
      ];

      const volumeIds = await getVolumeIds();

      if (!volumeIds.includes(testId)) {
        throw new Error('Volume identifier not found.');
      }

      results = [
        ...results,
        'PASS - Volume identifier found'
      ];

      await deleteVolume(testId);

      const deletedVolume =
        await getVolume(testId);

      if (deletedVolume !== undefined) {
        throw new Error('Volume deletion failed.');
      }

      results = [
        ...results,
        'PASS - Volume deleted',
        'ALL TESTS PASSED'
      ];

    } catch (error) {
      results = [
        ...results,
        'FAIL - ' + error.message
      ];

    } finally {
      running = false;
    }
  }


let resourceLinksTestRunning = false;
let resourceLinksTestResults = [];

async function handleResourceLinksTests() {
  if (resourceLinksTestRunning) return;

  resourceLinksTestRunning = true;
  resourceLinksTestResults = [];

  try {
    resourceLinksTestResults =
      await runResourceLinksTests();

  } catch (error) {
    resourceLinksTestResults = [
      {
        name: 'Unexpected error: ' + error.message,
        passed: false
      }
    ];

  } finally {
    resourceLinksTestRunning = false;
  }
}


</script>

<section class="storage-test">

  <h2>Local Library Storage Test</h2>

  <button
    type="button"
    on:click={runTests}
    disabled={running}
  >
    {running ? 'Testing...' : 'Run storage tests'}
  </button>

  {#each results as result}

    <p
      class:success={result.startsWith('PASS') ||
        result === 'ALL TESTS PASSED'}
      class:failure={result.startsWith('FAIL')}
    >
      {result}
    </p>

  {/each}

</section>


<section style="margin-top: 20px;">

  <h3>Local Resource Links Test</h3>

  <button
    type="button"
    disabled={resourceLinksTestRunning}
    on:click={handleResourceLinksTests}
  >
    {resourceLinksTestRunning
      ? 'Running tests...'
      : 'Run resource links tests'}
  </button>

  {#if resourceLinksTestResults.length > 0}

    <p>
      <strong>
        {resourceLinksTestResults.filter(
          result => result.passed
        ).length}
        /
        {resourceLinksTestResults.length}
        tests passed
      </strong>
    </p>

    {#each resourceLinksTestResults as result}
      <p style:color={result.passed ? '#16803c' : '#c62828'}>
        {result.passed ? 'PASS' : 'FAIL'}
        — {result.name}
      </p>
    {/each}

  {/if}

</section>


<style>
  .storage-test {
    margin-top: 30px;
    padding: 20px;
    border: 1px solid #ccc;
    border-radius: 12px;
    text-align: left;
  }

  button {
    padding: 12px 20px;
    border-radius: 8px;
    cursor: pointer;
  }

  .success {
    color: #16803c;
  }

  .failure {
    color: #c62828;
  }
</style>
