/**
 * PathValidator provides secure path resolution and validation utilities
 * to protect against path traversal and null-byte injection vulnerabilities.
 */
export class PathValidator {
  /**
   * Safely resolves a relative path against a trusted base directory.
   * Ensures that the resolved path is strictly within the base directory.
   *
   * To remain highly portable and avoid external or environment-specific type dependencies,
   * this implementation uses platform-agnostic normalization.
   *
   * @param baseDir The path of the trusted root/base directory.
   * @param relativePath The user-supplied relative path to resolve.
   * @returns The fully resolved, normalized safe path, or `null` if traversal or injection is detected.
   */
  static safeResolve(baseDir: string, relativePath: string): string | null {
    if (!baseDir || !relativePath) {
      return null;
    }

    // Prevent null byte injection (e.g. filename.png\0.txt)
    if (relativePath.includes('\0') || baseDir.includes('\0')) {
      return null;
    }

    // Prevent backslash evasion on POSIX-like/web environments
    // To be secure-by-default, we reject backslashes in relative paths
    if (relativePath.includes('\\')) {
      return null;
    }

    // Prevent encoded path traversal evasion (e.g. %2e%2e%2f -> ../)
    if (
      relativePath.toLowerCase().includes('%2e') ||
      relativePath.toLowerCase().includes('%2f') ||
      relativePath.toLowerCase().includes('%5c')
    ) {
      return null;
    }

    // Normalize separators and split paths into segments
    const baseSegments = baseDir.replace(/\\/g, '/').split('/').filter(Boolean);
    const relativeSegments = relativePath.split('/').filter(Boolean);

    // Resolve segments
    const resolvedSegments = [...baseSegments];

    for (const segment of relativeSegments) {
      if (segment === '.') {
        continue;
      }
      if (segment === '..') {
        // Traversal attempt!
        // If we try to pop beyond baseSegments, traversal occurred.
        if (resolvedSegments.length <= baseSegments.length) {
          return null;
        }
        resolvedSegments.pop();
      } else {
        resolvedSegments.push(segment);
      }
    }

    // Ensure resolved path starts exactly with the same segments as base
    if (resolvedSegments.length < baseSegments.length) {
      return null;
    }

    for (let i = 0; i < baseSegments.length; i++) {
      if (resolvedSegments[i] !== baseSegments[i]) {
        return null;
      }
    }

    // Reconstruct normalized path
    const isAbsolute = baseDir.startsWith('/') || /^[a-zA-Z]:[/\\]/.test(baseDir);
    const prefix = isAbsolute ? (baseDir.startsWith('/') ? '/' : '') : '';

    if (/^[a-zA-Z]:[/\\]/.test(baseDir)) {
      const driveMatch = baseDir.match(/^([a-zA-Z]:)/);
      const drive = driveMatch ? driveMatch[1] + '/' : '';
      const pathPart = resolvedSegments.slice(1).join('/');
      return drive + pathPart;
    }

    return prefix + resolvedSegments.join('/');
  }

  /**
   * Checks if a relative path is safe (i.e., does not traverse outside the base directory).
   *
   * @param baseDir The base directory to check against.
   * @param relativePath The path to validate.
   * @returns `true` if the path is safe, `false` otherwise.
   */
  static isSafePath(baseDir: string, relativePath: string): boolean {
    return this.safeResolve(baseDir, relativePath) !== null;
  }
}
