import { describe, it, expect } from 'vitest';
import { InputValidator } from '../../validators/input_validator';

describe('InputValidator', () => {
  describe('isSecurePassword', () => {
    it('should accept a secure password meeting all NIST criteria', () => {
      expect(InputValidator.isSecurePassword('P@ssword12345')).toBe(true);
      expect(InputValidator.isSecurePassword('Secure!Pass987')).toBe(true);
    });

    it('should reject passwords that are too short (less than 12 characters)', () => {
      expect(InputValidator.isSecurePassword('P@ss123')).toBe(false);
    });

    it('should reject passwords that are too long (more than 128 characters)', () => {
      const longPassword = 'P@ssword12345'.repeat(10); // 130 characters
      expect(InputValidator.isSecurePassword(longPassword)).toBe(false);
    });

    it('should reject passwords missing uppercase letters', () => {
      expect(InputValidator.isSecurePassword('p@ssword12345')).toBe(false);
    });

    it('should reject passwords missing lowercase letters', () => {
      expect(InputValidator.isSecurePassword('P@SSWORD12345')).toBe(false);
    });

    it('should reject passwords missing digits', () => {
      expect(InputValidator.isSecurePassword('P@sswordXXXXX')).toBe(false);
    });

    it('should reject passwords missing special characters', () => {
      expect(InputValidator.isSecurePassword('Password12345')).toBe(false);
    });
  });

  describe('isValidEmail', () => {
    it('should accept standard valid email formats', () => {
      expect(InputValidator.isValidEmail('user@example.com')).toBe(true);
      expect(InputValidator.isValidEmail('first.last@domain.co.uk')).toBe(true);
    });

    it('should reject empty or null-like email inputs', () => {
      expect(InputValidator.isValidEmail('')).toBe(false);
    });

    it('should reject emails exceeding maximum length (254 characters)', () => {
      const longPart = 'a'.repeat(250);
      expect(InputValidator.isValidEmail(`${longPart}@example.com`)).toBe(false);
    });

    it('should reject emails with more than one @ symbol', () => {
      expect(InputValidator.isValidEmail('user@extra@example.com')).toBe(false);
    });

    it('should reject emails with empty local part', () => {
      expect(InputValidator.isValidEmail('@example.com')).toBe(false);
    });

    it('should reject emails where local part exceeds 64 characters', () => {
      const longLocal = 'a'.repeat(65);
      expect(InputValidator.isValidEmail(`${longLocal}@example.com`)).toBe(false);
    });

    it('should reject emails with invalid local part length / empty domain', () => {
      expect(InputValidator.isValidEmail('user@')).toBe(false);
    });

    it('should reject domain parts without a dot', () => {
      expect(InputValidator.isValidEmail('user@domain')).toBe(false);
    });

    it('should reject domain parts starting or ending with a dot', () => {
      expect(InputValidator.isValidEmail('user@.domain.com')).toBe(false);
      expect(InputValidator.isValidEmail('user@domain.com.')).toBe(false);
    });

    it('should reject emails containing spaces or potentially dangerous characters', () => {
      expect(InputValidator.isValidEmail('user name@example.com')).toBe(false);
      expect(InputValidator.isValidEmail('user;injection@example.com')).toBe(false);
      expect(InputValidator.isValidEmail('user<script>@example.com')).toBe(false);
    });
  });

  describe('isSafeUrl', () => {
    it('should accept valid public HTTP/HTTPS URLs', () => {
      expect(InputValidator.isSafeUrl('https://example.com')).toBe(true);
      expect(InputValidator.isSafeUrl('http://google.com/search?q=test')).toBe(true);
      expect(InputValidator.isSafeUrl('https://sub.domain.co.uk/path/file.html')).toBe(true);
    });

    it('should reject non-HTTP/HTTPS URLs', () => {
      expect(InputValidator.isSafeUrl('ftp://example.com')).toBe(false);
      expect(InputValidator.isSafeUrl('file:///etc/passwd')).toBe(false);
      expect(InputValidator.isSafeUrl('javascript:alert(1)')).toBe(false);
      expect(InputValidator.isSafeUrl('data:text/html,test')).toBe(false);
      expect(InputValidator.isSafeUrl('gopher://example.com')).toBe(false);
    });

    it('should reject malformed URLs or empty inputs', () => {
      expect(InputValidator.isSafeUrl('')).toBe(false);
      expect(InputValidator.isSafeUrl('not-a-url')).toBe(false);
      expect(InputValidator.isSafeUrl('http//missing-colon')).toBe(false);
    });

    it('should reject URLs with custom/dangerous ports', () => {
      expect(InputValidator.isSafeUrl('http://example.com:8080')).toBe(false);
      expect(InputValidator.isSafeUrl('https://example.com:8443')).toBe(false);
      expect(InputValidator.isSafeUrl('http://example.com:80')).toBe(true);
      expect(InputValidator.isSafeUrl('https://example.com:443')).toBe(true);
    });

    it('should reject localhost and loopback IPv4/IPv6 addresses', () => {
      expect(InputValidator.isSafeUrl('http://localhost')).toBe(false);
      expect(InputValidator.isSafeUrl('http://localhost:80')).toBe(false);
      expect(InputValidator.isSafeUrl('http://127.0.0.1')).toBe(false);
      expect(InputValidator.isSafeUrl('http://127.0.0.1:443')).toBe(false);
      expect(InputValidator.isSafeUrl('http://127.1.2.3')).toBe(false);
      expect(InputValidator.isSafeUrl('http://[::1]')).toBe(false);
    });

    it('should reject private IPv4 addresses (RFC 1918)', () => {
      // 10.0.0.0/8
      expect(InputValidator.isSafeUrl('http://10.0.0.1')).toBe(false);
      expect(InputValidator.isSafeUrl('http://10.255.255.255')).toBe(false);

      // 172.16.0.0/12
      expect(InputValidator.isSafeUrl('http://172.16.0.1')).toBe(false);
      expect(InputValidator.isSafeUrl('http://172.31.255.255')).toBe(false);
      expect(InputValidator.isSafeUrl('http://172.15.255.255')).toBe(true); // Boundary check (safe)
      expect(InputValidator.isSafeUrl('http://172.32.0.1')).toBe(true); // Boundary check (safe)

      // 192.168.0.0/16
      expect(InputValidator.isSafeUrl('http://192.168.1.1')).toBe(false);
      expect(InputValidator.isSafeUrl('http://192.169.1.1')).toBe(true); // Boundary check (safe)
    });

    it('should reject link-local or broadcast IPv4 addresses', () => {
      expect(InputValidator.isSafeUrl('http://169.254.169.254')).toBe(false); // Link-local
      expect(InputValidator.isSafeUrl('http://0.0.0.0')).toBe(false); // Broadcast/any
    });

    it('should reject private or link-local IPv6 addresses', () => {
      expect(InputValidator.isSafeUrl('http://[fe80::1]')).toBe(false); // Link-local IPv6
      expect(InputValidator.isSafeUrl('http://[fc00::]')).toBe(false); // Unique Local IPv6
      expect(InputValidator.isSafeUrl('http://[fd00::1]')).toBe(false); // Unique Local IPv6
    });

    it('should reject IPv4-mapped IPv6 addresses mapping to private/loopback IPs', () => {
      // Loopback (::ffff:127.0.0.1 -> ::ffff:7f00:1)
      expect(InputValidator.isSafeUrl('http://[::ffff:127.0.0.1]')).toBe(false);
      expect(InputValidator.isSafeUrl('http://[::ffff:7f00:1]')).toBe(false);

      // Private (::ffff:10.0.0.1 -> ::ffff:a00:1)
      expect(InputValidator.isSafeUrl('http://[::ffff:10.0.0.1]')).toBe(false);
      expect(InputValidator.isSafeUrl('http://[::ffff:a00:1]')).toBe(false);

      // Private (::ffff:192.168.1.1 -> ::ffff:c0a8:101)
      expect(InputValidator.isSafeUrl('http://[::ffff:192.168.1.1]')).toBe(false);
      expect(InputValidator.isSafeUrl('http://[::ffff:c0a8:101]')).toBe(false);

      // Public / Safe (::ffff:8.8.8.8 -> ::ffff:808:808)
      expect(InputValidator.isSafeUrl('http://[::ffff:8.8.8.8]')).toBe(true);
      expect(InputValidator.isSafeUrl('http://[::ffff:808:808]')).toBe(true);
    });

    it('should reject invalid octet IP addresses', () => {
      expect(InputValidator.isSafeUrl('http://256.0.0.1')).toBe(false);
      expect(InputValidator.isSafeUrl('http://1.2.3.4.5')).toBe(false); // Invalid URL
    });
  });
});
