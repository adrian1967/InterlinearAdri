
// Great Books & Great Ideas
// Local library storage
// Browser-based IndexedDB storage

// --------------------------------
// DATABASE CONFIGURATION
// --------------------------------

const DB_NAME = 'great-books-local-library';

const DB_VERSION = 2;

const VOLUMES_STORE = 'volumes';
const RESOURCE_LINKS_STORE = 'resource-links';

// --------------------------------
// OPEN LOCAL DATABASE
// --------------------------------

export function openLibraryDatabase() {
  return new Promise((resolve, reject) => {

    if (typeof indexedDB === 'undefined') {
      reject(
        new Error('IndexedDB is not available.')
      );
      return;
    }

    const request = indexedDB.open(
      DB_NAME,
      DB_VERSION
    );

    
request.onupgradeneeded = () => {
  const database = request.result;

  if (
    !database.objectStoreNames.contains(
      VOLUMES_STORE
    )
  ) {
    database.createObjectStore(
      VOLUMES_STORE,
      { keyPath: 'id' }
    );
  }

  if (
    !database.objectStoreNames.contains(
      RESOURCE_LINKS_STORE
    )
  ) {
    const resourceLinksStore =
      database.createObjectStore(
        RESOURCE_LINKS_STORE,
        { keyPath: 'id' }
      );

    resourceLinksStore.createIndex(
      'resourceId',
      'resourceId',
      { unique: false }
    );

    resourceLinksStore.createIndex(
      'volumeId',
      'volumeId',
      { unique: false }
    );
  }
};


    request.onsuccess = () => {
      const database = request.result;

      database.onversionchange = () => {
        database.close();
      };

      resolve(database);
    };

    request.onerror = () => {
      reject(request.error);
    };

    request.onblocked = () => {
      reject(
        new Error('Library database is blocked.')
      );
    };

  });
}

// --------------------------------
// LOCAL LIBRARY TRANSACTIONS
// --------------------------------

async function runVolumeTransaction(mode, operation) {
  const database = await openLibraryDatabase();

  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(
        VOLUMES_STORE,
        mode
      );

      const store = transaction.objectStore(
        VOLUMES_STORE
      );

      let result;

      transaction.oncomplete = () => {
        resolve(result);
      };

      transaction.onerror = () => {
        reject(transaction.error);
      };

      transaction.onabort = () => {
        reject(
          transaction.error ??
          new Error('Library transaction aborted.')
        );
      };

      const request = operation(store);

      request.onsuccess = () => {
        result = request.result;
      };

      request.onerror = () => {
        reject(request.error);
      };
    });

  } finally {
    database.close();
  }
}

// --------------------------------
// SAVE A LOCAL VOLUME
// --------------------------------

export function saveVolume(volume) {
  if (
    !volume ||
    typeof volume.id !== 'string' ||
    !volume.id.trim()
  ) {
    return Promise.reject(
      new Error('Invalid volume identifier.')
    );
  }

  return runVolumeTransaction(
    'readwrite',
    store => store.put(volume)
  );
}

// --------------------------------
// RETRIEVE A LOCAL VOLUME
// --------------------------------

export function getVolume(volumeId) {
  return runVolumeTransaction(
    'readonly',
    store => store.get(volumeId)
  );
}

// --------------------------------
// LIST LOCAL VOLUME IDENTIFIERS
// --------------------------------

export function getVolumeIds() {
  return runVolumeTransaction(
    'readonly',
    store => store.getAllKeys()
  );
}


// --------------------------------
// DELETE A VOLUME AND ITS LINKS
// --------------------------------

export async function deleteVolume(volumeId) {
  const database = await openLibraryDatabase();

  try {
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(
        [VOLUMES_STORE, RESOURCE_LINKS_STORE],
        'readwrite'
      );

      const volumesStore =
        transaction.objectStore(VOLUMES_STORE);

      const linksStore =
        transaction.objectStore(RESOURCE_LINKS_STORE);

      transaction.oncomplete = () => {
        resolve();
      };

      transaction.onerror = () => {
        reject(transaction.error);
      };

      transaction.onabort = () => {
        reject(
          transaction.error ??
          new Error('Volume deletion aborted.')
        );
      };

      const cursorRequest = linksStore
        .index('volumeId')
        .openCursor(IDBKeyRange.only(volumeId));

      cursorRequest.onsuccess = () => {
        const cursor = cursorRequest.result;

        if (cursor) {
          cursor.delete();
          cursor.continue();
        } else {
          volumesStore.delete(volumeId);
        }
      };
    });

  } finally {
    database.close();
  }
}


// --------------------------------
// LIST LOCAL VOLUME METADATA
// --------------------------------

export async function getVolumeMetadata() {
  const database = await openLibraryDatabase();

  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(
        VOLUMES_STORE,
        'readonly'
      );

      const store = transaction.objectStore(
        VOLUMES_STORE
      );

      const volumes = [];

      const request = store.openCursor();

      request.onsuccess = () => {
        const cursor = request.result;

        if (!cursor) return;

        const volume = cursor.value;

        volumes.push({
          id: volume.id,
          title: volume.title,
          fileName: volume.fileName,
          size: volume.size ?? 0,
          importedAt: volume.importedAt
        });

        cursor.continue();
      };

      transaction.oncomplete = () => {
        resolve(volumes);
      };

      transaction.onerror = () => {
        reject(transaction.error);
      };

      transaction.onabort = () => {
        reject(
          transaction.error ??
          new Error('Metadata retrieval aborted.')
        );
      };
    });

  } finally {
    database.close();
  }
}

// --------------------------------
// RENAME A LOCAL VOLUME
// --------------------------------

export async function renameVolume(
  volumeId,
  newTitle
) {
  if (
    typeof newTitle !== 'string' ||
    !newTitle.trim()
  ) {
    throw new Error('Invalid volume title.');
  }

  const volume = await getVolume(volumeId);

  if (!volume) {
    throw new Error('Volume not found.');
  }

  const updatedVolume = {
    ...volume,
    title: newTitle.trim(),
    updatedAt: new Date().toISOString()
  };


  await saveVolume(updatedVolume);

  return updatedVolume;
}


// --------------------------------
// CREATE A LOCAL RESOURCE LINK
// --------------------------------

export async function saveResourceLink(
  resourceId,
  volumeId,
  locator = null
) {
  if (
    typeof resourceId !== 'string' ||
    !resourceId.trim() ||
    typeof volumeId !== 'string' ||
    !volumeId.trim()
  ) {
    throw new Error('Invalid resource or volume identifier.');
  }

  const database = await openLibraryDatabase();

  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(
        [VOLUMES_STORE, RESOURCE_LINKS_STORE],
        'readwrite'
      );

      const volumesStore =
        transaction.objectStore(VOLUMES_STORE);

      const linksStore =
        transaction.objectStore(RESOURCE_LINKS_STORE);

      let link = {
        id: crypto.randomUUID(),
        resourceId: resourceId,
        volumeId: volumeId,
        locator: locator,
        createdAt: new Date().toISOString()
      };

      let validationError = null;

      transaction.oncomplete = () => {
        resolve(link);
      };

      transaction.onerror = () => {
        reject(transaction.error);
      };

      transaction.onabort = () => {
        reject(
          validationError ??
          transaction.error ??
          new Error('Resource link transaction aborted.')
        );
      };

      const volumeRequest =
        volumesStore.getKey(volumeId);

      volumeRequest.onsuccess = () => {
        if (volumeRequest.result === undefined) {
          validationError =
            new Error('Local volume not found.');

          transaction.abort();
          return;
        }

const existingLinksRequest = linksStore
  .index('resourceId')
  .getAll(resourceId);

existingLinksRequest.onsuccess = () => {
  const existingLink =
    existingLinksRequest.result.find(
      item =>
        item.volumeId === volumeId &&
        item.locator === locator
    );

  if (existingLink) {
    link = existingLink;
  } else {
    linksStore.add(link);
  }
};


      };
    });

  } finally {
    database.close();
  }
}


// --------------------------------
// RETRIEVE RESOURCE LINKS BY INDEX
// --------------------------------

async function getResourceLinksByIndex(
  indexName,
  value
) {
  const database = await openLibraryDatabase();

  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(
        RESOURCE_LINKS_STORE,
        'readonly'
      );

      const store = transaction.objectStore(
        RESOURCE_LINKS_STORE
      );

      const index = store.index(indexName);

      let results = [];

      const request = index.getAll(value);

      request.onsuccess = () => {
        results = request.result;
      };

      request.onerror = () => {
        reject(request.error);
      };

      transaction.oncomplete = () => {
        resolve(results);
      };

      transaction.onerror = () => {
        reject(transaction.error);
      };

      transaction.onabort = () => {
        reject(
          transaction.error ??
          new Error('Resource link retrieval aborted.')
        );
      };
    });

  } finally {
    database.close();
  }
}

// --------------------------------
// FIND LINKS BY RESOURCE
// --------------------------------

export function getResourceLinksByResource(resourceId) {
  return getResourceLinksByIndex(
    'resourceId',
    resourceId
  );
}

// --------------------------------
// FIND LINKS BY VOLUME
// --------------------------------

export function getResourceLinksByVolume(volumeId) {
  return getResourceLinksByIndex(
    'volumeId',
    volumeId
  );
}

// --------------------------------
// DELETE A RESOURCE LINK
// --------------------------------

export async function deleteResourceLink(linkId) {
  const database = await openLibraryDatabase();

  try {
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(
        RESOURCE_LINKS_STORE,
        'readwrite'
      );

      const store = transaction.objectStore(
        RESOURCE_LINKS_STORE
      );

      transaction.oncomplete = () => {
        resolve();
      };

      transaction.onerror = () => {
        reject(transaction.error);
      };

      transaction.onabort = () => {
        reject(
          transaction.error ??
          new Error('Resource link deletion aborted.')
        );
      };

      store.delete(linkId);
    });

  } finally {
    database.close();
  }
}
