/**
 * AppError is a custom error class designed for secure error handling.
 * It uses private fields to store sensitive information that should not be
 * exposed when the error is serialized (e.g., via JSON.stringify).
 */
export class AppError extends Error {
  readonly #internalMessage: string;
  readonly #context?: Record<string, unknown>;
  readonly code: string;

  constructor(
    message: string,
    code: string,
    internalMessage?: string,
    context?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.#internalMessage = internalMessage || message;
    this.#context = context;

    // Ensure the prototype is correctly set
    Object.setPrototypeOf(this, AppError.prototype);
  }

  /**
   * Getter for internal message. Use this for server-side logging.
   */
  get internalMessage(): string {
    return this.#internalMessage;
  }

  /**
   * Getter for error context. Use this for server-side logging.
   */
  get context(): Record<string, unknown> | undefined {
    return this.#context;
  }

  /**
   * Custom toJSON method to ensure only safe properties are serialized.
   * This prevents leaking internalMessage and context to the client.
   */
  toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
    };
  }
}
