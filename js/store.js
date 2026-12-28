// The device's own storage (IndexedDB). Everything the book knows lives here.
// See docs/PLAN.md section 5.3.

export const DB_NAME = 'family-book';
export const SCHEMA = 1;

let opening = null;

export function openDb() {
  if (!opening) {
    opening = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, SCHEMA);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta');
        if (!db.objectStoreNames.contains('chapters')) db.createObjectStore('chapters', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('stories')) {
          db.createObjectStore('stories', { keyPath: 'id' }).createIndex('chapterId', 'chapterId');
        }
        if (!db.objectStoreNames.contains('versions')) {
          db.createObjectStore('versions', { keyPath: 'n', autoIncrement: true }).createIndex('storyId', 'storyId');
        }
        if (!db.objectStoreNames.contains('photos')) {
          db.createObjectStore('photos', { keyPath: 'id' }).createIndex('storyId', 'storyId');
        }
        if (!db.objectStoreNames.contains('safety')) db.createObjectStore('safety', { autoIncrement: true });
      };
      request.onsuccess = () => {
        const db = request.result;
        // If another window upgrades the layout, let go so it can proceed.
        db.onversionchange = () => { db.close(); opening = null; };
        resolve(db);
      };
      request.onerror = () => { opening = null; reject(request.error); };
    });
  }
  return opening;
}

// Wrap one IndexedDB request in a promise.
export function done(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Run `work` inside one transaction. Resolves only after the browser reports
// the transaction complete, so "saved" is never claimed early.
export async function transact(storeNames, mode, work) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    let tx;
    try {
      tx = db.transaction(storeNames, mode, mode === 'readwrite' ? { durability: 'strict' } : undefined);
    } catch {
      tx = db.transaction(storeNames, mode);
    }
    let result;
    let failure = null;
    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(failure || tx.error);
    tx.onabort = () => reject(failure || tx.error || new Error('The save was stopped.'));
    Promise.resolve()
      .then(() => work(tx))
      .then((value) => { result = value; })
      .catch((error) => {
        failure = error;
        try { tx.abort(); } catch { reject(error); }
      });
  });
}

export function getMeta(key) {
  return transact(['meta'], 'readonly', (tx) => done(tx.objectStore('meta').get(key)));
}

export function setMeta(key, value) {
  return transact(['meta'], 'readwrite', (tx) => done(tx.objectStore('meta').put(value, key)));
}

export function getAll(storeName) {
  return transact([storeName], 'readonly', (tx) => done(tx.objectStore(storeName).getAll()));
}
