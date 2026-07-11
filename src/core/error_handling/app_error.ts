/**
 * A secure base class for application-specific errors.
 * Uses private fields and a custom toJSON method to prevent internal details
 * from being leaked during serialization (e.g., when sending to a client or logging).
 */
export class AppError extends Error {
  public readonly publicMessage: string;
  public readonly code: string;
  #internalDetail?: any;

  /**
   * @param publicMessage A safe message to be displayed to the user.
   * @param code A unique error code for identification.
   * @param internalDetail Sensitive information for internal logging only.
   */
  constructor(publicMessage: string, code: string, internalDetail?: any) {
    super(publicMessage);
    this.name = 'AppError';
    this.publicMessage = publicMessage;
    this.code = code;
    this.#internalDetail = internalDetail;

    // Standard practice for custom errors in environments that support it
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppError);
    }
  }

  /**
   * Custom serialization to ensure only safe fields are exposed.
   * Note: JSON.stringify calls this method if it exists.
   */
  public toJSON() {
    return {
      name: this.name,
      message: this.publicMessage,
      code: this.code,
    };
  }

  /**
   * Provides access to internal details for secure logging purposes only.
   */
  public getInternalDetail(): any {
    return this.#internalDetail;
  }
}
