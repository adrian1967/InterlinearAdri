
import {
  saveVolume,
  getVolume,
  deleteVolume,
  saveResourceLink,
  getResourceLinksByResource,
  getResourceLinksByVolume,
  deleteResourceLink
} from './library-storage.js';

export async function runResourceLinksTests() {
  const results = [];
  const prefix = 'test-' + crypto.randomUUID();

  const volume1 = prefix + '-volume-1';
  const volume2 = prefix + '-volume-2';

  const resourceA = prefix + '-resource-a';
  const resourceB = prefix + '-resource-b';
  const resourceC = prefix + '-resource-c';

  function check(name, condition) {
    results.push({
      name,
      passed: Boolean(condition)
    });
  }

  try {
    await saveVolume({
      id: volume1,
      title: 'Test Volume 1',
      fileName: 'test-volume-1.html',
      content: '<p>Test content 1</p>',
      size: 21,
      importedAt: new Date().toISOString()
    });

    await saveVolume({
      id: volume2,
      title: 'Test Volume 2',
      fileName: 'test-volume-2.html',
      content: '<p>Test content 2</p>',
      size: 21,
      importedAt: new Date().toISOString()
    });

    const linkA = await saveResourceLink(
      resourceA, volume1
    );

    check(
      'Create resource link',
      linkA.resourceId === resourceA &&
      linkA.volumeId === volume1
    );

    await saveResourceLink(resourceB, volume1);
    await saveResourceLink(resourceA, volume2);
    await saveResourceLink(resourceC, volume2);

    const volumeLinks =
      await getResourceLinksByVolume(volume1);

    check(
      'Multiple resources in one volume',
      volumeLinks.length === 2
    );

    const resourceLinks =
      await getResourceLinksByResource(resourceA);

    check(
      'One resource in multiple volumes',
      resourceLinks.length === 2
    );

    check(
      'Retrieve links by resource',
      resourceLinks.every(
        link => link.resourceId === resourceA
      )
    );

    check(
      'Retrieve links by volume',
      volumeLinks.every(
        link => link.volumeId === volume1
      )
    );

    const duplicate = await saveResourceLink(
      resourceA, volume1
    );

    const afterDuplicate =
      await getResourceLinksByVolume(volume1);

    check(
      'Prevent duplicate links',
      duplicate.id === linkA.id &&
      afterDuplicate.length === 2
    );

    const locatedLink = await saveResourceLink(
      resourceA, volume1, 'chapter-2'
    );

    const afterLocator =
      await getResourceLinksByVolume(volume1);

    check(
      'Allow different locators',
      locatedLink.id !== linkA.id &&
      afterLocator.length === 3
    );

    let missingVolumeRejected = false;

    try {
      await saveResourceLink(
        resourceA,
        prefix + '-missing-volume'
      );
    } catch (error) {
      missingVolumeRejected =
        error.message === 'Local volume not found.';
    }

    check(
      'Reject missing volume',
      missingVolumeRejected
    );

    await deleteResourceLink(linkA.id);

    const remainingLinks =
      await getResourceLinksByVolume(volume1);

    const preservedVolume =
      await getVolume(volume1);

    check(
      'Delete link without deleting volume',
      Boolean(preservedVolume) &&
      remainingLinks.length === 2 &&
      !remainingLinks.some(
        link => link.id === linkA.id
      )
    );

    await deleteVolume(volume1);

    const deletedVolume =
      await getVolume(volume1);

    const deletedVolumeLinks =
      await getResourceLinksByVolume(volume1);

    const preservedVolumeLinks =
      await getResourceLinksByVolume(volume2);

    check(
      'Cascade deletion preserves other volumes',
      !deletedVolume &&
      deletedVolumeLinks.length === 0 &&
      preservedVolumeLinks.length === 2 &&
      Boolean(await getVolume(volume2))
    );

  } catch (error) {
    results.push({
      name: 'Unexpected error: ' + error.message,
      passed: false
    });

  } finally {
    for (const volumeId of [volume1, volume2]) {
      try {
        await deleteVolume(volumeId);
      } catch (error) {
        results.push({
          name: 'Cleanup error: ' + error.message,
          passed: false
        });
      }
    }
  }

  return results;
}
