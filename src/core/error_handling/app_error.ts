/**
 * A secure error class that prevents sensitive data leakage.
 * Uses private fields and custom toJSON to control exposure.
 */
export class AppError extends Error {
  readonly #internalMessage?: string;
  readonly #context?: Record<string, unknown>;
  readonly code: string;
  readonly isPublic: boolean;

  constructor(params: {
    message: string;
    internalMessage?: string;
    code?: string;
    context?: Record<string, unknown>;
    isPublic?: boolean;
  }) {
    super(params.message);
    this.#internalMessage = params.internalMessage;
    this.#context = params.context;
    this.code = params.code || 'INTERNAL_ERROR';
    this.isPublic = params.isPublic ?? false;
    Object.setPrototypeOf(this, AppError.prototype);
    if (Error.captureStackTrace) Error.captureStackTrace(this, AppError);
  }

  /** Internal message for server-side logging. Not exposed in toJSON(). */
  get internalMessage(): string | undefined { return this.#internalMessage; }

  /** Internal context for server-side logging. Not exposed in toJSON(). */
  get context(): Record<string, unknown> | undefined { return this.#context; }

  /** Prevents leaking stack traces or internal messages to clients. */
  toJSON() {
    return {
      message: this.isPublic ? this.message : 'An unexpected error occurred.',
      code: this.code,
    };
  }
}
