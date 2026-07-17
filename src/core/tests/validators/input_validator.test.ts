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
});
