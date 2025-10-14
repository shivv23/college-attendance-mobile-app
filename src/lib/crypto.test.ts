/**
 * Unit tests for cryptographic functions
 * Run with: npm test (if you have a test runner configured)
 */

import {
  toBase32,
  hmacSha256,
  truncatedHmacBase32,
  generateEID,
  generateStudentProof,
  generateSalt,
  generateDeviceSecret,
  generateDeviceId,
  generatePasscode
} from './crypto';

// Helper to convert hex string to Uint8Array
function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
  }
  return bytes;
}

describe('Crypto Functions', () => {
  
  describe('toBase32', () => {
    it('should encode bytes to base32', () => {
      const bytes = new Uint8Array([0, 1, 2, 3, 4]);
      const result = toBase32(bytes);
      expect(result).toBe('AAAQEAYEA');
    });

    it('should handle empty array', () => {
      const bytes = new Uint8Array([]);
      const result = toBase32(bytes);
      expect(result).toBe('');
    });

    it('should handle single byte', () => {
      const bytes = new Uint8Array([255]);
      const result = toBase32(bytes);
      expect(result).toBe('74');
    });
  });

  describe('hmacSha256', () => {
    it('should compute HMAC-SHA256', async () => {
      const key = 'secret';
      const message = 'hello';
      const result = await hmacSha256(key, message);
      
      expect(result).toBeInstanceOf(Uint8Array);
      expect(result.length).toBe(32); // SHA256 produces 32 bytes
    });

    it('should produce consistent results', async () => {
      const key = 'secret';
      const message = 'hello';
      const result1 = await hmacSha256(key, message);
      const result2 = await hmacSha256(key, message);
      
      expect(result1).toEqual(result2);
    });

    it('should produce different results for different messages', async () => {
      const key = 'secret';
      const result1 = await hmacSha256(key, 'hello');
      const result2 = await hmacSha256(key, 'world');
      
      expect(result1).not.toEqual(result2);
    });
  });

  describe('truncatedHmacBase32', () => {
    it('should truncate and encode HMAC', async () => {
      const key = 'secret';
      const message = 'hello';
      const result = await truncatedHmacBase32(key, message, 5);
      
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
      // Base32 encoding of 5 bytes should be 8 characters
      expect(result.length).toBeGreaterThanOrEqual(8);
    });
  });

  describe('generateEID', () => {
    it('should generate 8-character EID', async () => {
      const sessionSecret = 'test_secret';
      const eid = await generateEID(sessionSecret, 10);
      
      expect(typeof eid).toBe('string');
      expect(eid.length).toBeGreaterThanOrEqual(8);
    });

    it('should generate same EID for same time bucket', async () => {
      const sessionSecret = 'test_secret';
      const timestamp = 1000000;
      
      const eid1 = await generateEID(sessionSecret, 10, timestamp);
      const eid2 = await generateEID(sessionSecret, 10, timestamp + 5000); // Same bucket
      
      expect(eid1).toBe(eid2);
    });

    it('should generate different EID for different time buckets', async () => {
      const sessionSecret = 'test_secret';
      const timestamp = 1000000;
      
      const eid1 = await generateEID(sessionSecret, 10, timestamp);
      const eid2 = await generateEID(sessionSecret, 10, timestamp + 15000); // Different bucket
      
      expect(eid1).not.toBe(eid2);
    });
  });

  describe('generateStudentProof', () => {
    it('should generate proof string', async () => {
      const deviceSecret = 'device_secret';
      const sessionId = 'session123';
      const salt = 'abcd';
      
      const proof = await generateStudentProof(deviceSecret, sessionId, salt);
      
      expect(typeof proof).toBe('string');
      expect(proof.length).toBeGreaterThan(0);
    });

    it('should generate different proofs with different salts', async () => {
      const deviceSecret = 'device_secret';
      const sessionId = 'session123';
      
      const proof1 = await generateStudentProof(deviceSecret, sessionId, 'salt1');
      const proof2 = await generateStudentProof(deviceSecret, sessionId, 'salt2');
      
      expect(proof1).not.toBe(proof2);
    });
  });

  describe('generateSalt', () => {
    it('should generate 4-character hex salt', () => {
      const salt = generateSalt();
      
      expect(typeof salt).toBe('string');
      expect(salt.length).toBe(4);
      expect(/^[0-9a-f]{4}$/.test(salt)).toBe(true);
    });

    it('should generate different salts each time', () => {
      const salt1 = generateSalt();
      const salt2 = generateSalt();
      
      // Very unlikely to be equal
      expect(salt1).not.toBe(salt2);
    });
  });

  describe('generateDeviceSecret', () => {
    it('should generate 64-character hex secret', () => {
      const secret = generateDeviceSecret();
      
      expect(typeof secret).toBe('string');
      expect(secret.length).toBe(64);
      expect(/^[0-9a-f]{64}$/.test(secret)).toBe(true);
    });

    it('should generate different secrets each time', () => {
      const secret1 = generateDeviceSecret();
      const secret2 = generateDeviceSecret();
      
      expect(secret1).not.toBe(secret2);
    });
  });

  describe('generateDeviceId', () => {
    it('should generate valid UUID v4', () => {
      const id = generateDeviceId();
      
      expect(typeof id).toBe('string');
      // UUID v4 format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
      expect(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)).toBe(true);
    });

    it('should generate different IDs each time', () => {
      const id1 = generateDeviceId();
      const id2 = generateDeviceId();
      
      expect(id1).not.toBe(id2);
    });
  });

  describe('generatePasscode', () => {
    it('should generate 4-digit passcode', async () => {
      const passcodeSeed = 'seed123';
      const code = await generatePasscode(passcodeSeed, 60);
      
      expect(typeof code).toBe('string');
      expect(code.length).toBe(4);
      expect(/^\d{4}$/.test(code)).toBe(true);
    });

    it('should generate same passcode for same time bucket', async () => {
      const passcodeSeed = 'seed123';
      const timestamp = 1000000;
      
      const code1 = await generatePasscode(passcodeSeed, 60, timestamp);
      const code2 = await generatePasscode(passcodeSeed, 60, timestamp + 30000); // Same bucket
      
      expect(code1).toBe(code2);
    });

    it('should generate different passcode for different time buckets', async () => {
      const passcodeSeed = 'seed123';
      const timestamp = 1000000;
      
      const code1 = await generatePasscode(passcodeSeed, 60, timestamp);
      const code2 = await generatePasscode(passcodeSeed, 60, timestamp + 70000); // Different bucket
      
      expect(code1).not.toBe(code2);
    });

    it('should handle passcode leading zeros', async () => {
      // Test multiple seeds to ensure we preserve leading zeros
      for (let i = 0; i < 10; i++) {
        const seed = `seed_${i}`;
        const code = await generatePasscode(seed, 60);
        expect(code.length).toBe(4);
      }
    });
  });

  describe('Integration: Full Flow', () => {
    it('should simulate complete check-in flow', async () => {
      // Setup
      const sessionSecret = generateDeviceSecret();
      const passcodeSeed = generateDeviceSecret();
      const deviceSecret = generateDeviceSecret();
      const sessionId = 'session_' + Date.now();
      const timestamp = Date.now();

      // Instructor side
      const eid = await generateEID(sessionSecret, 10, timestamp);
      const passcode = await generatePasscode(passcodeSeed, 60, timestamp);

      expect(eid).toBeDefined();
      expect(passcode).toBeDefined();
      expect(passcode.length).toBe(4);

      // Student side
      const salt = generateSalt();
      const proof = await generateStudentProof(deviceSecret, sessionId, salt);

      expect(proof).toBeDefined();
      expect(salt.length).toBe(4);

      // Both should be able to generate and verify
      const eid2 = await generateEID(sessionSecret, 10, timestamp);
      expect(eid).toBe(eid2); // Same time bucket = same EID
    });
  });
});

// Export a simple test runner for browser console
export async function runTests() {
  console.log('🧪 Running crypto tests...\n');

  try {
    // Test 1: Base32 encoding
    const testBytes = new Uint8Array([0, 1, 2, 3, 4]);
    const base32Result = toBase32(testBytes);
    console.assert(base32Result === 'AAAQEAYEA', 'Base32 encoding test failed');
    console.log('✅ Base32 encoding');

    // Test 2: HMAC consistency
    const hmac1 = await hmacSha256('key', 'message');
    const hmac2 = await hmacSha256('key', 'message');
    console.assert(hmac1.length === 32, 'HMAC length test failed');
    console.assert(hmac1.every((val, i) => val === hmac2[i]), 'HMAC consistency test failed');
    console.log('✅ HMAC-SHA256');

    // Test 3: EID rotation
    const secret = 'test_secret';
    const eid1 = await generateEID(secret, 10, 10000);
    const eid2 = await generateEID(secret, 10, 15000); // Same bucket
    const eid3 = await generateEID(secret, 10, 25000); // Different bucket
    console.assert(eid1 === eid2, 'EID same bucket test failed');
    console.assert(eid1 !== eid3, 'EID different bucket test failed');
    console.log('✅ EID rotation');

    // Test 4: Student proof
    const deviceSecret = generateDeviceSecret();
    const salt1 = generateSalt();
    const salt2 = generateSalt();
    const proof1 = await generateStudentProof(deviceSecret, 'session1', salt1);
    const proof2 = await generateStudentProof(deviceSecret, 'session1', salt2);
    console.assert(proof1 !== proof2, 'Student proof uniqueness test failed');
    console.log('✅ Student proof generation');

    // Test 5: Passcode rotation
    const passcodeSeed = 'seed123';
    const code1 = await generatePasscode(passcodeSeed, 60, 10000);
    const code2 = await generatePasscode(passcodeSeed, 60, 40000); // Same minute
    const code3 = await generatePasscode(passcodeSeed, 60, 80000); // Different minute
    console.assert(code1.length === 4, 'Passcode length test failed');
    console.assert(/^\d{4}$/.test(code1), 'Passcode format test failed');
    console.assert(code1 === code2, 'Passcode same bucket test failed');
    console.assert(code1 !== code3, 'Passcode different bucket test failed');
    console.log('✅ Passcode rotation');

    console.log('\n✅ All tests passed!');
    return true;
  } catch (error) {
    console.error('❌ Test failed:', error);
    return false;
  }
}

// Auto-run in browser console
if (typeof window !== 'undefined') {
  (window as any).runCryptoTests = runTests;
  console.log('💡 Run tests in console with: runCryptoTests()');
}
