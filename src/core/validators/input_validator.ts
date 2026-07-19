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

  /**
   * Validates if a URL is safe to fetch or redirect to:
   * - Must be a well-formed absolute URL.
   * - Protocol must be either 'http:' or 'https:'.
   * - Port must be a standard HTTP/HTTPS port (80, 443) or omitted.
   * - Hostname must NOT be 'localhost' or an IP-like representation of loopback (e.g., 127.0.0.1, [::1]).
   * - Hostname must NOT be a private IPv4/IPv6 address to prevent Server-Side Request Forgery (SSRF).
   *   - Private IPv4 ranges: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16.
   *   - Link-local IPv4 range: 169.254.0.0/16.
   *   - Loopback IPv4: 127.0.0.0/8.
   *   - IPv6 Local/Private ranges: Unique Local Address (fc00::/7), Link-local (fe80::/10), Loopback (::1).
   *   - IPv4-mapped IPv6 address range (::ffff:0:0/96) mapping to private/loopback IPs.
   *
   * To prevent ReDoS, this method relies on the standard WHATWG `URL` parser and simple,
   * non-backtracking string/number checks rather than complex custom regular expressions.
   */
  static isSafeUrl(urlStr: string): boolean {
    if (!urlStr || urlStr.length > 2048) {
      return false;
    }

    let url: URL;
    try {
      url = new URL(urlStr);
    } catch {
      return false;
    }

    // Restrict to safe protocols
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return false;
    }

    // Only allow standard HTTP/HTTPS ports if a port is explicitly specified
    if (url.port && url.port !== '80' && url.port !== '443') {
      return false;
    }

    const hostname = url.hostname.toLowerCase();

    // Reject localhost
    if (hostname === 'localhost') {
      return false;
    }

    const isSafeIpv4 = (o1: number, o2: number, o3: number, o4: number): boolean => {
      if (o1 > 255 || o2 > 255 || o3 > 255 || o4 > 255) {
        return false;
      }
      // 127.0.0.0/8 (Loopback)
      if (o1 === 127) return false;
      // 10.0.0.0/8 (Private)
      if (o1 === 10) return false;
      // 172.16.0.0/12 (Private)
      if (o1 === 172 && o2 >= 16 && o2 <= 31) return false;
      // 192.168.0.0/16 (Private)
      if (o1 === 192 && o2 === 168) return false;
      // 169.254.0.0/16 (Link-local)
      if (o1 === 169 && o2 === 254) return false;
      // 0.0.0.0/8 (Broadcast/any)
      if (o1 === 0) return false;
      return true;
    };

    // If IPv6 address, check for loopback, link-local, unique local, and IPv4-mapped ranges
    if (hostname.startsWith('[') && hostname.endsWith(']')) {
      const ip = hostname.slice(1, -1);
      if (ip === '::1' || ip === '0:0:0:0:0:0:0:1') {
        return false;
      }
      // Link-local (fe80::/10) starts with fe8, fe9, fea, feb
      if (
        ip.startsWith('fe8') ||
        ip.startsWith('fe9') ||
        ip.startsWith('fea') ||
        ip.startsWith('feb')
      ) {
        return false;
      }
      // Unique Local Addresses (fc00::/7) start with fc or fd
      if (ip.startsWith('fc') || ip.startsWith('fd')) {
        return false;
      }

      // IPv4-mapped IPv6 addresses (::ffff:0:0/96)
      if (ip.startsWith('::ffff:')) {
        const remaining = ip.slice(7);
        let mappedIp = '';
        if (remaining.includes('.')) {
          mappedIp = remaining;
        } else {
          const hexParts = remaining.split(':');
          if (hexParts.length === 2) {
            const high = parseInt(hexParts[0], 16);
            const low = parseInt(hexParts[1], 16);
            if (!isNaN(high) && !isNaN(low)) {
              const octet1 = (high >> 8) & 0xff;
              const octet2 = high & 0xff;
              const octet3 = (low >> 8) & 0xff;
              const octet4 = low & 0xff;
              mappedIp = `${octet1}.${octet2}.${octet3}.${octet4}`;
            }
          }
        }

        if (mappedIp) {
          const ipv4Regex = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/;
          const match = mappedIp.match(ipv4Regex);
          if (match) {
            const o1 = parseInt(match[1], 10);
            const o2 = parseInt(match[2], 10);
            const o3 = parseInt(match[3], 10);
            const o4 = parseInt(match[4], 10);
            if (!isSafeIpv4(o1, o2, o3, o4)) {
              return false;
            }
          } else {
            return false;
          }
        }
      }
      return true;
    }

    // Check IPv4 addresses and generic hostnames
    // Parse IPv4 components if it looks like an IP address
    const ipv4Regex = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/;
    const match = hostname.match(ipv4Regex);
    if (match) {
      const octet1 = parseInt(match[1], 10);
      const octet2 = parseInt(match[2], 10);
      const octet3 = parseInt(match[3], 10);
      const octet4 = parseInt(match[4], 10);

      if (octet1 > 255 || octet2 > 255 || octet3 > 255 || octet4 > 255) {
        return false;
      }

      // 127.0.0.0/8 (Loopback)
      if (octet1 === 127) {
        return false;
      }

      // 10.0.0.0/8 (Private)
      if (octet1 === 10) {
        return false;
      }

      // 172.16.0.0/12 (Private)
      if (octet1 === 172 && octet2 >= 16 && octet2 <= 31) {
        return false;
      }

      // 192.168.0.0/16 (Private)
      if (octet1 === 192 && octet2 === 168) {
        return false;
      }

      // 169.254.0.0/16 (Link-local)
      if (octet1 === 169 && octet2 === 254) {
        return false;
      }

      // 0.0.0.0/8 (Broadcast/any)
      if (octet1 === 0) {
        return false;
      }
    }

    return true;
  }
}
