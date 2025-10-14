/**
 * Cryptographic utilities for attendance system
 * Implements HMAC-SHA256 and base32 encoding
 */

// Base32 alphabet (RFC 4648)
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

/**
 * Convert bytes to base32 string
 */
export function toBase32(bytes: Uint8Array): string {
  let bits = 0;
  let value = 0;
  let output = '';

  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i];
    bits += 8;

    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }

  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }

  return output;
}

/**
 * Compute HMAC-SHA256 and return specified number of bytes
 */
export async function hmacSha256(key: string | Uint8Array, message: string | Uint8Array): Promise<Uint8Array> {
  const keyData = typeof key === 'string' ? new TextEncoder().encode(key) : key;
  const msgData = typeof message === 'string' ? new TextEncoder().encode(message) : message;

  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign('HMAC', cryptoKey, msgData);
  return new Uint8Array(signature);
}

/**
 * Truncate HMAC output to specified bytes and encode as base32
 */
export async function truncatedHmacBase32(
  key: string | Uint8Array,
  message: string | Uint8Array,
  outputBytes: number
): Promise<string> {
  const hmac = await hmacSha256(key, message);
  const truncated = hmac.slice(0, outputBytes);
  return toBase32(truncated);
}

/**
 * Generate Ephemeral ID (EID) for instructor
 * EID = base32(truncate(HMAC(session_secret, floor(now/interval)), 5))
 */
export async function generateEID(
  sessionSecret: string,
  intervalSeconds: number = 10,
  timestamp?: number
): Promise<string> {
  const now = timestamp ?? Date.now();
  const bucket = Math.floor(now / 1000 / intervalSeconds).toString();
  return truncatedHmacBase32(sessionSecret, bucket, 5);
}

/**
 * Generate student proof
 * proof = base32(truncate(HMAC(device_secret, session_id || salt), 6))
 */
export async function generateStudentProof(
  deviceSecret: string,
  sessionId: string,
  salt: string
): Promise<string> {
  const message = sessionId + salt;
  return truncatedHmacBase32(deviceSecret, message, 6);
}

/**
 * Generate random salt (2 bytes = 4 hex chars)
 */
export function generateSalt(): string {
  const bytes = new Uint8Array(2);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Generate device secret (32 bytes = 64 hex chars)
 */
export function generateDeviceSecret(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Generate device ID (UUID v4)
 */
export function generateDeviceId(): string {
  return crypto.randomUUID();
}

/**
 * Generate 4-digit passcode from seed and time bucket
 */
export async function generatePasscode(
  passcodeSeed: string,
  intervalSeconds: number = 60,
  timestamp?: number
): Promise<string> {
  const now = timestamp ?? Date.now();
  const bucket = Math.floor(now / 1000 / intervalSeconds).toString();
  const hmac = await hmacSha256(passcodeSeed, bucket);
  
  // Take first 4 bytes and convert to 4-digit number
  const num = (hmac[0] << 24) | (hmac[1] << 16) | (hmac[2] << 8) | hmac[3];
  const code = (Math.abs(num) % 10000).toString().padStart(4, '0');
  return code;
}
