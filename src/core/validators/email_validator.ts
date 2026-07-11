/**
 * Input validator for email addresses.
 */
export class EmailValidator {
  private static readonly EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /**
   * Validates if the given string is a valid email address.
   *
   * @param email The string to validate.
   * @returns true if valid, false otherwise.
   */
  public static isValid(email: string): boolean {
    if (!email || email.length > 255) {
      return false;
    }
    return this.EMAIL_REGEX.test(email);
  }
}
