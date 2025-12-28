/**
 * IndexedDB utility for storing large amounts of data
 */

const DB_NAME = "expense-tracker-db";
const DB_VERSION = 1;
const STORE_NAME = "transactions";

export async function initDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const objectStore = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        objectStore.createIndex("date", "date", { unique: false });
        objectStore.createIndex("type", "type", { unique: false });
        objectStore.createIndex("category", "category", { unique: false });
      }
    };
  });
}

export async function saveToIndexedDB(data: any[]): Promise<void> {
  try {
    const db = await initDB();
    const transaction = db.transaction([STORE_NAME], "readwrite");
    const store = transaction.objectStore(STORE_NAME);

    // Clear existing data
    await store.clear();

    // Add new data
    for (const item of data) {
      await store.add(item);
    }

    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  } catch (error) {
    console.error("IndexedDB save error:", error);
    throw error;
  }
}

export async function loadFromIndexedDB(): Promise<any[]> {
  try {
    const db = await initDB();
    const transaction = db.transaction([STORE_NAME], "readonly");
    const store = transaction.objectStore(STORE_NAME);

    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error("IndexedDB load error:", error);
    return [];
  }
}

export async function clearIndexedDB(): Promise<void> {
  try {
    const db = await initDB();
    const transaction = db.transaction([STORE_NAME], "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    await store.clear();
  } catch (error) {
    console.error("IndexedDB clear error:", error);
  }
}

