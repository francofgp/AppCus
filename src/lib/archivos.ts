/**
 * Los archivos (PDF, DWG, imágenes) y las fotos de las credenciales van a IndexedDB: no entran en el localStorage de la demo.
 * En el estado queda solo el nombre, el tipo y el peso.
 */
const DB = 'vitruvio-archivos'
const STORE = 'archivos'

function abrir() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(DB, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function tx<T>(modo: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>) {
  const db = await abrir()
  return new Promise<T>((resolve, reject) => {
    const req = fn(db.transaction(STORE, modo).objectStore(STORE))
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export const guardarBlob = (id: string, blob: Blob) => tx('readwrite', (s) => s.put(blob, id))
export const leerBlob = (id: string) => tx<Blob | undefined>('readonly', (s) => s.get(id))
export const borrarBlob = (id: string) => tx('readwrite', (s) => s.delete(id))

/** Abre el archivo en otra pestaña (el navegador muestra imágenes y PDF; el resto se descarga). */
export async function abrirArchivo(id: string, nombre: string) {
  const blob = await leerBlob(id)
  if (!blob) return false
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.target = '_blank'
  a.rel = 'noreferrer'
  if (!conVistaPrevia(blob.type, nombre)) a.download = nombre
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
  return true
}

export const extension = (nombre: string) => nombre.split('.').pop()?.toUpperCase().slice(0, 4) ?? '?'

/** Imágenes y PDF se ven en el navegador; DWG y el resto se guarda el original. */
export const conVistaPrevia = (mime: string, nombre: string) => mime.startsWith('image/') || mime === 'application/pdf' || /\.pdf$/i.test(nombre)

export const fmtPeso = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`)
