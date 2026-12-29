import { assertNoOverlap, validateOriginalText } from './original-text-data.js';

// Independent of personal notes and imported volumes; no migrations or network.
const DB_NAME = 'great-books-local-original-texts';
const STORE = 'texts';

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('storage'));
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const store = request.result.createObjectStore(STORE, { keyPath: 'id' });
      store.createIndex('workId', 'workId');
    };
    request.onerror = () => reject(new Error('storage'));
    let blocked = false;
    request.onblocked = () => { blocked = true; reject(new Error('storage')); };
    request.onsuccess = () => {
      const db = request.result;
      if (blocked) return db.close();
      db.onversionchange = () => db.close();
      resolve(db);
    };
  });
}

export async function listOriginalTexts(workId) {
  const db = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const request = tx.objectStore(STORE).index('workId').getAll('work.' + workId);
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(new Error('storage'));
      tx.onerror = () => {};
    });
  } finally { db.close(); }
}

export async function addOriginalText(data, workId) {
  validateOriginalText(data, workId);
  const db = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      const store = tx.objectStore(STORE);
      let failure = 'storage';
      tx.onabort = () => reject(new Error(failure));
      tx.onerror = () => {};
      tx.oncomplete = () => resolve(data.id);
      // The overlap check and the write are performed atomically in one transaction.
      const existing = store.index('workId').getAll(data.workId);
      existing.onsuccess = () => {
        try {
          assertNoOverlap(existing.result, data);
          const request = store.add(data);
          request.onerror = () => {
            if (request.error?.name === 'ConstraintError') failure = 'duplicate';
          };
        } catch (error) {
          failure = ['duplicate', 'overlap'].includes(error?.message) ? error.message : 'storage';
          tx.abort();
        }
      };
    });
  } finally { db.close(); }
}
