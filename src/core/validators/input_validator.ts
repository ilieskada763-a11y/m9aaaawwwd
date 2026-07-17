/**
 * InputValidator provides safe, non-ReDoS input validation utilities.
 * To avoid Regular Expression Denial of Service (ReDoS) vulnerabilities,
 * we avoid complex, nested, or backtracking regular expressions.
 * Instead, validations are broken down into simple, linear-time checks.
 */
export class InputValidator {
  /**
   * Validates if a password meets secure password policies:
   * - Length: between 12 and 128 characters (NIST SP 800-63B standards)
   * - Contains at least one uppercase letter
   * - Contains at least one lowercase letter
   * - Contains at least one digit
   * - Contains at least one special character (e.g., !@#$%^&*(),.?":{}|<>)
   *
   * To prevent ReDoS, this method uses simple loop-based character analysis
   * instead of a single, complex regular expression.
   */
  static isSecurePassword(password: string): boolean {
    if (password.length < 12 || password.length > 128) {
      return false;
    }

    let hasUpper = false;
    let hasLower = false;
    let hasDigit = false;
    let hasSpecial = false;

    // Define a set of standard special characters to avoid complex regex evaluation
    const specialChars = new Set('!@#$%^&*()_+-=[]{}|;\':",./<>?`~');

    for (let i = 0; i < password.length; i++) {
      const char = password[i];

      if (char >= 'A' && char <= 'Z') {
        hasUpper = true;
      } else if (char >= 'a' && char <= 'z') {
        hasLower = true;
      } else if (char >= '0' && char <= '9') {
        hasDigit = true;
      } else if (specialChars.has(char)) {
        hasSpecial = true;
      }
    }

    return hasUpper && hasLower && hasDigit && hasSpecial;
  }

  /**
   * Validates if an email is in a safe, standard format:
   * - Length: maximum of 254 characters (RFC 5321)
   * - Contains exactly one '@' character
   * - Local part (before '@') is non-empty and does not exceed 64 characters
   * - Domain part (after '@') is non-empty and contains at least one '.'
   * - Safe from ReDoS via simple string splitting and basic character rules.
   */
  static isValidEmail(email: string): boolean {
    if (!email || email.length > 254) {
      return false;
    }

    const parts = email.split('@');
    if (parts.length !== 2) {
      return false;
    }

    const [localPart, domainPart] = parts;

    if (!localPart || localPart.length > 64) {
      return false;
    }

    if (!domainPart || domainPart.length < 3) {
      return false;
    }

    // Domain part must contain at least one dot, and it cannot start or end with a dot
    const dotIndex = domainPart.indexOf('.');
    if (dotIndex === -1 || domainPart.startsWith('.') || domainPart.endsWith('.')) {
      return false;
    }

    // Basic character checks to ensure no shell injections or dangerous symbols
    const invalidLocalChars = /[\s()<>[\]\\,;:"']/; // Safe, simple character class
    if (invalidLocalChars.test(localPart)) {
      return false;
    }

    const invalidDomainChars = /[\s()<>[\]\\,;:"']/; // Safe, simple character class
    if (invalidDomainChars.test(domainPart)) {
      return false;
    }

    return true;
  }
}
