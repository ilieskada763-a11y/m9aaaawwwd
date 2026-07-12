/**
 * Custom error class for the application.
 * Designed to prevent sensitive data leakage during serialization.
 */
export class AppError extends Error {
  public readonly code: string;
  public readonly isOperational: boolean;

  /**
   * Internal message for logging purposes.
   * Marked as private to prevent it from being serialized by default.
   */
  private readonly internalMessage: string;

  constructor(
    message: string,
    code: string = 'INTERNAL_ERROR',
    internalMessage: string = '',
    isOperational: boolean = true
  ) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.internalMessage = internalMessage || message;
    this.isOperational = isOperational;

    // Ensure the stack trace is captured (in V8 environments)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  /**
   * Custom toJSON implementation to ensure sensitive data is not leaked
   * when the error is serialized (e.g., via JSON.stringify).
   */
  public toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      // internalMessage is NOT included here
    };
  }
}
