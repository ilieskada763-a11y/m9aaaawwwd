import { describe, it, expect } from 'vitest';
import { AppError } from '../../error_handling/app_error';

describe('AppError', () => {
  it('should not leak internal message or context during JSON serialization', () => {
    const publicMessage = 'Something went wrong';
    const internalMessage = 'Detailed DB error: connection timeout';
    const errorCode = 'DATABASE_ERROR';
    const context = { userId: '12345', query: 'SELECT * FROM users' };

    const error = new AppError(publicMessage, errorCode, internalMessage, context);

    // Act
    const serialized = JSON.parse(JSON.stringify(error));

    // Assert
    expect(serialized.message).toBe(publicMessage);
    expect(serialized.code).toBe(errorCode);
    expect(serialized.internalMessage).toBeUndefined();
    expect(serialized.context).toBeUndefined();

    // Verify internal access still works (for server-side logging)
    expect(error.internalMessage).toBe(internalMessage);
    expect(error.context).toEqual(context);
  });

  it('should use public message as internal message if not specified', () => {
    const publicMessage = 'General error';
    const error = new AppError(publicMessage, 'GENERIC_ERROR');

    expect(error.internalMessage).toBe(publicMessage);
  });
});
