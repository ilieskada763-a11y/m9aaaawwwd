import { describe, it, expect } from 'vitest';
import { PathValidator } from '../../validators/path_validator';

describe('PathValidator', () => {
  const baseDir = '/tmp/creative-app-base';

  describe('safeResolve', () => {
    it('should resolve simple relative paths within the base directory', () => {
      const resolved = PathValidator.safeResolve(baseDir, 'projects/project1/design.json');
      expect(resolved).not.toBeNull();
      expect(resolved).toBe('/tmp/creative-app-base/projects/project1/design.json');
    });

    it('should accept resolving exactly the base directory', () => {
      const resolved = PathValidator.safeResolve(baseDir, '.');
      expect(resolved).toBe('/tmp/creative-app-base');
    });

    it('should reject path traversal attempting to escape the base directory', () => {
      expect(PathValidator.safeResolve(baseDir, '../etc/passwd')).toBeNull();
      expect(PathValidator.safeResolve(baseDir, 'projects/../../etc/passwd')).toBeNull();
      expect(PathValidator.safeResolve(baseDir, '../../')).toBeNull();
    });

    it('should prevent partial-name directory traversal attacks', () => {
      // If baseDir is /tmp/creative-app-base, a target of /tmp/creative-app-base-secret is traversal
      expect(PathValidator.safeResolve(baseDir, '../creative-app-base-secret')).toBeNull();
    });

    it('should reject paths containing null-byte injections', () => {
      expect(PathValidator.safeResolve(baseDir, 'projects/design.json\0.txt')).toBeNull();
      expect(PathValidator.safeResolve(baseDir, 'projects\0/design.json')).toBeNull();
    });

    it('should reject paths containing percent-encoded path separators or dots', () => {
      expect(PathValidator.safeResolve(baseDir, '%2e%2eprojects/design.json')).toBeNull();
      expect(PathValidator.safeResolve(baseDir, 'projects%2fdesign.json')).toBeNull();
      expect(PathValidator.safeResolve(baseDir, 'projects%5cdesign.json')).toBeNull();
    });

    it('should reject empty or null-like path parameters', () => {
      expect(PathValidator.safeResolve('', 'projects/design.json')).toBeNull();
      expect(PathValidator.safeResolve(baseDir, '')).toBeNull();
    });

    it('should reject backslashes to prevent backslash evasion', () => {
      expect(PathValidator.safeResolve(baseDir, 'projects\\..\\etc\\passwd')).toBeNull();
    });
  });

  describe('isSafePath', () => {
    it('should return true for safe paths', () => {
      expect(PathValidator.isSafePath(baseDir, 'projects/my-project/assets/image.png')).toBe(true);
    });

    it('should return false for unsafe paths', () => {
      expect(PathValidator.isSafePath(baseDir, '../unsafe')).toBe(false);
    });
  });
});
