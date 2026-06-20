import { describe, it, expect } from '@jest/globals';
import bcrypt from 'bcryptjs';

describe('HashUtil', () => {
  it('should hash a password', async () => {
    const password = 'Test@1234';
    const hash = await bcrypt.hash(password, 12);
    expect(hash).toBeDefined();
    expect(hash).not.toBe(password);
    expect(hash.length).toBeGreaterThan(50);
  });

  it('should compare passwords correctly', async () => {
    const password = 'Test@1234';
    const hash = await bcrypt.hash(password, 10);

    const isMatch = await bcrypt.compare(password, hash);
    expect(isMatch).toBe(true);

    const isNotMatch = await bcrypt.compare('WrongPassword1!', hash);
    expect(isNotMatch).toBe(false);
  });

  it('should produce different hashes for same password', async () => {
    const password = 'Test@1234';
    const hash1 = await bcrypt.hash(password, 10);
    const hash2 = await bcrypt.hash(password, 10);
    expect(hash1).not.toBe(hash2);
  });
});
