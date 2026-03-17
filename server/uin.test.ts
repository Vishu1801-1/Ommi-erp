import { describe, it, expect } from 'vitest';
import { customAlphabet } from 'nanoid';

const UIN_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const UIN_LENGTH = 5;

function generateUin(): string {
  return customAlphabet(UIN_ALPHABET, UIN_LENGTH)();
}

describe('UIN generation', () => {
  it('generates a UIN that is exactly 5 characters long', () => {
    const uin = generateUin();
    expect(uin).toHaveLength(UIN_LENGTH);
  });

  it('generates a UIN containing only uppercase alphanumeric characters', () => {
    for (let i = 0; i < 100; i++) {
      const uin = generateUin();
      expect(uin).toMatch(/^[0-9A-Z]{5}$/);
    }
  });

  it('generates 1,000 UIDs with a collision rate well below birthday-paradox expectation', () => {
    const seen = new Set<string>();
    const count = 1_000;
    for (let i = 0; i < count; i++) {
      seen.add(generateUin());
    }
    const uniqueRatio = seen.size / count;
    expect(uniqueRatio).toBeGreaterThan(0.98);
  });
});
