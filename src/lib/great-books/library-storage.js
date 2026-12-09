
// Great Books & Great Ideas
// Local library storage
// Browser-based IndexedDB storage

// --------------------------------
// DATABASE CONFIGURATION
// --------------------------------

const DB_NAME = 'great-books-local-library';
const DB_VERSION = 1;

const VOLUMES_STORE = 'volumes';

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
// DELETE A LOCAL VOLUME
// --------------------------------

export function deleteVolume(volumeId) {
  return runVolumeTransaction(
    'readwrite',
    store => store.delete(volumeId)
  );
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

