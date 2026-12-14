/**
 * 환자 개인정보 보호를 위한 클라이언트 측 암호화(Web Crypto AES-GCM) 및 마스킹 유틸리티
 */

const TEXT_ENCODER = new TextEncoder();
const TEXT_DECODER = new TextDecoder();

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveAesKey(passphrase: string): Promise<CryptoKey> {
  const rawMaterial = await crypto.subtle.importKey(
    'raw',
    TEXT_ENCODER.encode(passphrase || 'medi-bridge-default-local-key'),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: TEXT_ENCODER.encode('medi-bridge-patient-pii-salt-v1'),
      iterations: 10000,
      hash: 'SHA-256',
    },
    rawMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptSensitiveText(plainText: string, passphrase: string): Promise<string> {
  if (!plainText) return '';
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    // Fallback for non-secure contexts
    return `b64:${toBase64(TEXT_ENCODER.encode(plainText))}`;
  }
  const key = await deriveAesKey(passphrase);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    TEXT_ENCODER.encode(plainText)
  );
  return `aesgcm:${toBase64(iv)}:${toBase64(new Uint8Array(encrypted))}`;
}

export async function decryptSensitiveText(cipherText: string, passphrase: string): Promise<string> {
  if (!cipherText) return '';
  if (cipherText.startsWith('b64:')) {
    return TEXT_DECODER.decode(fromBase64(cipherText.slice(4)));
  }
  if (!cipherText.startsWith('aesgcm:') || typeof crypto === 'undefined' || !crypto.subtle) {
    return cipherText;
  }
  const parts = cipherText.split(':');
  if (parts.length !== 3) return cipherText;
  try {
    const iv = fromBase64(parts[1]);
    const payload = fromBase64(parts[2]);
    const key = await deriveAesKey(passphrase);
    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
      key,
      payload.buffer as ArrayBuffer
    );
    return TEXT_DECODER.decode(decrypted);
  } catch {
    return '[복호화 키 불일치]';
  }
}

export async function createPiiIntegrityDigest(payload: Record<string, string>): Promise<string> {
  if (typeof crypto === 'undefined' || !crypto.subtle) return 'LOCAL-SHA-UNAVAILABLE';
  const raw = TEXT_ENCODER.encode(JSON.stringify(payload));
  const hashBuffer = await crypto.subtle.digest('SHA-256', raw);
  return Array.from(new Uint8Array(hashBuffer))
    .slice(0, 8)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
}

export function maskPhone(phone: string, shouldMask: boolean): string {
  if (!shouldMask || !phone) return phone;
  const cleaned = phone.replace(/\s+/g, '');
  if (cleaned.length <= 4) return '****';
  return `${cleaned.slice(0, 3)}-****-${cleaned.slice(-4)}`;
}

export function maskAddress(address: string, shouldMask: boolean): string {
  if (!shouldMask || !address) return address;
  const parts = address.trim().split(' ');
  if (parts.length <= 2) return `${parts[0]} ***`;
  return `${parts[0]} ${parts[1]} *** (암호화 보호)`;
}

export function maskBirthDate(birthDate: string, shouldMask: boolean): string {
  if (!shouldMask || !birthDate) return birthDate;
  return `${birthDate.slice(0, 4)}-**-**`;
}

export function maskName(name: string, shouldMask: boolean): string {
  if (!shouldMask || !name) return name;
  const parts = name.trim().split(' ');
  return parts
    .map((part) => (part.length <= 1 ? '*' : `${part[0]}${'*'.repeat(Math.min(part.length - 1, 3))}`))
    .join(' ');
}
