const DATABASE_NAME = 'campusflow-documents'
const STORE_NAME = 'documents'
const DATABASE_VERSION = 1

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION)
    request.onupgradeneeded = () => {
      const database = request.result
      const store = database.createObjectStore(STORE_NAME, { keyPath: 'id' })
      store.createIndex('studentId', 'studentId', { unique: false })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error('Could not open document storage.'))
  })
}

async function runDocumentStore(mode, action) {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, mode)
    const store = transaction.objectStore(STORE_NAME)
    let result

    try {
      result = action(store)
    } catch (error) {
      database.close()
      reject(error)
      return
    }

    transaction.oncomplete = () => {
      database.close()
      resolve(result?.result)
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error || new Error('Document storage request failed.'))
    }
    transaction.onabort = () => {
      database.close()
      reject(transaction.error || new Error('Document storage request was cancelled.'))
    }
  })
}

export function saveDocument(document) {
  return runDocumentStore('readwrite', (store) => store.put(document))
}

export function getAllDocuments() {
  return runDocumentStore('readonly', (store) => store.getAll())
}

export function deleteDocument(id) {
  return runDocumentStore('readwrite', (store) => store.delete(id))
}
