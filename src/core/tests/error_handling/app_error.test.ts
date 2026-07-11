import { describe, it, expect } from 'vitest';
import { AppError } from '../../error_handling/app_error';

describe('AppError', () => {
  it('should not expose internal details when serialized to JSON', () => {
    const internalSecret = 'SECRET_DATA';
    const error = new AppError('Public message', 'ERR_CODE', internalSecret);

    const json = JSON.stringify(error);
    const parsed = JSON.parse(json);

    expect(parsed.message).toBe('Public message');
    expect(parsed.code).toBe('ERR_CODE');
    expect(json).not.toContain(internalSecret);
    expect(parsed.internalDetail).toBeUndefined();
    expect(parsed.stack).toBeUndefined();
  });

  it('should allow access to internal details via explicit getter for logging', () => {
    const internalSecret = 'SECRET_DATA';
    const error = new AppError('Public message', 'ERR_CODE', internalSecret);

    expect(error.getInternalDetail()).toBe(internalSecret);
  });
});
