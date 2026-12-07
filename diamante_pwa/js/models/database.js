const DB_NAME = 'DiamanteSpaDB';
const DB_VERSION = 1;
let databasePromise;

export function abrirBaseDatos() {
  if (databasePromise) return databasePromise;
  databasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('usuarios')) {
        const usuarios = db.createObjectStore('usuarios', { keyPath: 'id', autoIncrement: true });
        usuarios.createIndex('email', 'email', { unique: true });
        usuarios.createIndex('nickname', 'nickname', { unique: true });
      }
      if (!db.objectStoreNames.contains('citas')) {
        const citas = db.createObjectStore('citas', { keyPath: 'id', autoIncrement: true });
        citas.createIndex('usuarioId', 'usuarioId', { unique: false });
        citas.createIndex('fecha', 'fecha', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('No se pudo abrir IndexedDB.'));
    request.onblocked = () => reject(new Error('Cierra otras pestañas de DIAMANTE para actualizar la base de datos.'));
  });
  return databasePromise;
}

export async function ejecutarTransaccion(storeName, mode, operation) {
  const db = await abrirBaseDatos();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, mode);
    const store = transaction.objectStore(storeName);
    let result;
    try { result = operation(store); } catch (error) { reject(error); return; }
    transaction.oncomplete = () => resolve(result?.result);
    transaction.onerror = () => reject(transaction.error || new Error('Error en la operación de datos.'));
    transaction.onabort = () => reject(transaction.error || new Error('La operación fue cancelada.'));
  });
}

export async function obtenerTodos(storeName) {
  const db = await abrirBaseDatos();
  return new Promise((resolve, reject) => {
    const request = db.transaction(storeName, 'readonly').objectStore(storeName).getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function obtenerPorId(storeName, id) {
  const db = await abrirBaseDatos();
  return new Promise((resolve, reject) => {
    const request = db.transaction(storeName, 'readonly').objectStore(storeName).get(Number(id));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
