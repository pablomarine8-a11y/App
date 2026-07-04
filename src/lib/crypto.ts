/**
 * Criptografia do cofre: chave AES-GCM derivada do PIN via PBKDF2.
 * Tudo roda no dispositivo com a WebCrypto API — nada sai do aparelho.
 */

const PBKDF2_ITERATIONS = 310_000

export function randomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length)
  crypto.getRandomValues(bytes)
  return bytes
}

export async function deriveKey(pin: string, salt: Uint8Array): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(pin),
    'PBKDF2',
    false,
    ['deriveKey'],
  )
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

export interface EncryptedPayload {
  iv: Uint8Array
  data: ArrayBuffer
}

export async function encryptBytes(key: CryptoKey, plain: ArrayBuffer): Promise<EncryptedPayload> {
  const iv = randomBytes(12)
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv as BufferSource }, key, plain)
  return { iv, data }
}

export async function decryptBytes(key: CryptoKey, payload: EncryptedPayload): Promise<ArrayBuffer> {
  return crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: payload.iv as BufferSource },
    key,
    payload.data,
  )
}
