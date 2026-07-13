import { describe, it, expect } from 'vitest';
import { AppError } from '../../error_handling/app_error';

describe('AppError', () => {
  it('should not include internalMessage, context or stack in JSON serialization', () => {
    const error = new AppError('Public message', {
      internalMessage: 'Sensitive internal detail',
      context: { userId: '123' },
    });

    const json = JSON.parse(JSON.stringify(error));

    expect(json.message).toBe('Public message');
    expect(json.name).toBe('AppError');
    expect(json.internalMessage).toBeUndefined();
    expect(json.stack).toBeUndefined();
    expect(json.context).toBeUndefined();
  });

  it('should allow internal access to sensitive fields via getters', () => {
    const error = new AppError('Public message', {
      internalMessage: 'Sensitive internal detail',
      context: { userId: '123' },
    });

    expect(error.internalMessage).toBe('Sensitive internal detail');
    expect(error.context).toEqual({ userId: '123' });
  });

  it('should maintain the message property', () => {
    const error = new AppError('Test error');
    expect(error.message).toBe('Test error');
  });
});
