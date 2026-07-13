/**
 * Base error class for the application that ensures secure serialization.
 * Internal error details and stack traces are kept private to prevent information leakage
 * during serialization (e.g., JSON.stringify), but are accessible via getters for secure logging.
 */
export class AppError extends Error {
  readonly #internalMessage?: string;
  readonly #context?: Record<string, unknown>;

  constructor(message: string, options: { internalMessage?: string; context?: Record<string, unknown> } = {}) {
    super(message);
    this.name = 'AppError';
    this.#internalMessage = options.internalMessage;
    this.#context = options.context;
  }

  /**
   * Getter for internal message, for use in secure server-side logging.
   */
  get internalMessage(): string | undefined {
    return this.#internalMessage;
  }

  /**
   * Getter for internal context, for use in secure server-side logging.
   */
  get context(): Record<string, unknown> | undefined {
    return this.#context;
  }

  /**
   * Custom toJSON method to ensure only safe information is serialized.
   * This prevents accidental leakage of internalMessage, context, or stack traces.
   */
  toJSON() {
    return {
      name: this.name,
      message: this.message,
    };
  }
}
