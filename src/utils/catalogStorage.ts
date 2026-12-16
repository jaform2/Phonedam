import { Phone } from '../types/phone';

const DB_NAME = 'phonedambd_catalog_db';
const DB_VERSION = 1;
const STORE_NAME = 'catalog_state';
const CUSTOM_PHONES_KEY = 'imported_phones_v1';
const LEGACY_LOCALSTORAGE_KEY = 'phonedambd_imported_phones';

function openCatalogDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function loadImportedPhonesFromStorage(): Promise<Phone[]> {
  // Check and migrate legacy localStorage records if present
  let legacyPhones: Phone[] = [];
  try {
    const legacyRaw = localStorage.getItem(LEGACY_LOCALSTORAGE_KEY);
    if (legacyRaw) {
      const parsed = JSON.parse(legacyRaw);
      if (Array.isArray(parsed)) {
        legacyPhones = parsed as Phone[];
      }
    }
  } catch {
    // Ignore legacy storage errors
  }

  try {
    const db = await openCatalogDb();
    const stored = await new Promise<Phone[] | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(CUSTOM_PHONES_KEY);
      req.onsuccess = () => resolve(req.result as Phone[] | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();

    if (Array.isArray(stored) && stored.length > 0) {
      return stored;
    }

    if (legacyPhones.length > 0) {
      await saveImportedPhonesToStorage(legacyPhones);
      try {
        localStorage.removeItem(LEGACY_LOCALSTORAGE_KEY);
      } catch {
        // Ignore cleanup errors
      }
      return legacyPhones;
    }
    return [];
  } catch {
    return legacyPhones;
  }
}

export async function saveImportedPhonesToStorage(phones: Phone[]): Promise<void> {
  try {
    const db = await openCatalogDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      if (phones.length === 0) {
        store.delete(CUSTOM_PHONES_KEY);
      } else {
        store.put(phones, CUSTOM_PHONES_KEY);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Fallback to localStorage only for small datasets
    try {
      if (phones.length === 0) {
        localStorage.removeItem(LEGACY_LOCALSTORAGE_KEY);
      } else if (phones.length <= 200) {
        localStorage.setItem(LEGACY_LOCALSTORAGE_KEY, JSON.stringify(phones));
      }
    } catch {
      // Ignore quota exceeded fallback
    }
  }
}

export async function clearImportedPhonesFromStorage(): Promise<void> {
  try {
    localStorage.removeItem(LEGACY_LOCALSTORAGE_KEY);
  } catch {
    // Ignore errors
  }
  await saveImportedPhonesToStorage([]);
}
