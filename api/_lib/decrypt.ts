import { createDecipheriv } from 'node:crypto';

/**
 * 토스 사용자 정보 필드 복호화 (AES-256-GCM)
 *
 * 암호문 형식: Base64( IV[12바이트] + Ciphertext + AuthTag[16바이트] )
 * - Key: TOSS_DECRYPT_KEY (Base64 인코딩된 32바이트)
 * - AAD: TOSS_DECRYPT_AAD (UTF-8 평문)
 */
export function decryptTossField(encryptedBase64: string): string {
  const keyBase64 = process.env.TOSS_DECRYPT_KEY;
  const aad = process.env.TOSS_DECRYPT_AAD;
  if (!keyBase64 || !aad) {
    throw new Error('TOSS_DECRYPT_KEY / TOSS_DECRYPT_AAD not set');
  }

  const key = Buffer.from(keyBase64, 'base64');
  if (key.length !== 32) {
    throw new Error(`TOSS_DECRYPT_KEY must be 32 bytes (AES-256), got ${key.length}`);
  }

  const buffer = Buffer.from(encryptedBase64, 'base64');
  if (buffer.length < 12 + 16) {
    throw new Error('Encrypted payload too short');
  }

  const iv = buffer.subarray(0, 12);
  const authTag = buffer.subarray(buffer.length - 16);
  const ciphertext = buffer.subarray(12, buffer.length - 16);

  const decipher = createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAAD(Buffer.from(aad, 'utf-8'));
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return decrypted.toString('utf-8');
}

/** 값이 있으면 복호화, 없으면 null */
export function decryptOptional(encrypted: string | null | undefined): string | null {
  if (!encrypted) return null;
  try {
    return decryptTossField(encrypted);
  } catch {
    return null;
  }
}
