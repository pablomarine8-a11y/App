/**
 * Armazenamento do cofre em IndexedDB. Só blobs criptografados tocam o disco:
 * a foto em claro existe apenas em memória, enquanto o cofre está aberto.
 */
import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { decryptBytes, deriveKey, encryptBytes, randomBytes } from './crypto'

const VERIFIER_TEXT = 'alcova-vault-ok'

interface VaultMeta {
  id: 'meta'
  salt: Uint8Array
  verifierIv: Uint8Array
  verifier: ArrayBuffer
}

export interface VaultPhotoRecord {
  id: string
  createdAt: number
  mimeType: string
  iv: Uint8Array
  data: ArrayBuffer
}

interface VaultSchema extends DBSchema {
  meta: { key: string; value: VaultMeta }
  photos: { key: string; value: VaultPhotoRecord }
}

let dbPromise: Promise<IDBPDatabase<VaultSchema>> | null = null

function db() {
  if (!dbPromise) {
    dbPromise = openDB<VaultSchema>('alcova-vault', 1, {
      upgrade(database) {
        database.createObjectStore('meta', { keyPath: 'id' })
        database.createObjectStore('photos', { keyPath: 'id' })
      },
    })
  }
  return dbPromise
}

export async function vaultExists(): Promise<boolean> {
  return (await (await db()).get('meta', 'meta')) !== undefined
}

export async function createVault(pin: string): Promise<CryptoKey> {
  const salt = randomBytes(16)
  const key = await deriveKey(pin, salt)
  const { iv, data } = await encryptBytes(key, new TextEncoder().encode(VERIFIER_TEXT).buffer as ArrayBuffer)
  await (await db()).put('meta', { id: 'meta', salt, verifierIv: iv, verifier: data })
  return key
}

/** Retorna a chave se o PIN estiver correto; null caso contrário. */
export async function unlockVault(pin: string): Promise<CryptoKey | null> {
  const meta = await (await db()).get('meta', 'meta')
  if (!meta) return null
  const key = await deriveKey(pin, meta.salt)
  try {
    const plain = await decryptBytes(key, { iv: meta.verifierIv, data: meta.verifier })
    return new TextDecoder().decode(plain) === VERIFIER_TEXT ? key : null
  } catch {
    return null
  }
}

export async function addPhoto(key: CryptoKey, file: File): Promise<VaultPhotoRecord> {
  const { iv, data } = await encryptBytes(key, await file.arrayBuffer())
  const record: VaultPhotoRecord = {
    id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: Date.now(),
    mimeType: file.type || 'image/jpeg',
    iv,
    data,
  }
  await (await db()).put('photos', record)
  return record
}

export async function listPhotos(): Promise<VaultPhotoRecord[]> {
  const all = await (await db()).getAll('photos')
  return all.sort((a, b) => b.createdAt - a.createdAt)
}

export async function deletePhoto(id: string): Promise<void> {
  await (await db()).delete('photos', id)
}

export async function decryptPhotoToUrl(key: CryptoKey, record: VaultPhotoRecord): Promise<string> {
  const plain = await decryptBytes(key, { iv: record.iv, data: record.data })
  return URL.createObjectURL(new Blob([plain], { type: record.mimeType }))
}
