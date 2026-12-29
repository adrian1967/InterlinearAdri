import { validateStudy } from './study-data.js';

// Deliberately separate from the existing local-volume database.
// No network or server calls, and no existing database migration.
const DB_NAME = 'great-books-local-studies';
const STORE = 'studies';

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('storage'));
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE, { keyPath: 'id' });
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

async function transaction(mode, action) {
  const db = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const request = action(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(new Error(request.error?.name === 'ConstraintError' ? 'duplicate' : 'storage'));
      tx.onerror = () => {}; // the abort handler reports the final outcome
    });
  } finally {
    db.close();
  }
}

export function listStudies() {
  return transaction('readonly', store => store.getAll());
}

export function addStudy(study, workId = null) {
  validateStudy(study, workId);
  // add, not put: an existing study can never be silently overwritten.
  return transaction('readwrite', store => store.add(study));
}
