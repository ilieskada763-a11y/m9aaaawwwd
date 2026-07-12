import { describe, it, expect } from 'vitest';
import { AppError } from '../../error_handling/app_error';

describe('AppError', () => {
  it('should not include internalMessage in JSON serialization', () => {
    const internalMsg = 'Secret internal details';
    const publicMsg = 'A public error occurred';
    const error = new AppError(publicMsg, 'ERR_CODE', internalMsg);

    const json = JSON.parse(JSON.stringify(error));

    expect(json.message).toBe(publicMsg);
    expect(json.code).toBe('ERR_CODE');
    expect(json.internalMessage).toBeUndefined();
  });

  it('should capture stack trace if available', () => {
    const error = new AppError('Test error');
    expect(error.stack).toBeDefined();
  });
});
