# Sentinel Security Journal

This journal documents critical security learnings and vulnerability patterns discovered in the codebase.

## 2026-07-14 - Initializing Security Foundation
**Vulnerability:** Lack of foundational security configuration (no .gitignore, no secure error handling).
**Learning:** Initial project setup often overlooks "secure by default" configurations, leading to potential secret leakage and verbose error exposure.
**Prevention:** Establish a security baseline early in the project lifecycle, including comprehensive ignore rules and standardized secure error handling.

## 2026-07-18 - SSRF Prevention and Safe URL Validation
**Vulnerability:** Risks of Server-Side Request Forgery (SSRF) and Regular Expression Denial of Service (ReDoS) when validating URLs.
**Learning:** Using complex custom regular expressions to validate URLs is highly prone to ReDoS, whereas using a standard WHATWG URL parser is secure-by-default against ReDoS. Furthermore, validating protocol and port, and explicitly banning localhost, loopback, private IP ranges (RFC 1918), and link-local ranges prevents SSRF vulnerabilities.
**Prevention:** Implement an iterative, non-backtracking validation routine using `new URL()` and octet boundaries to securely identify and block internal IP ranges and unauthorized protocols/ports.

## 2026-07-22 - Platform-Agnostic Path Traversal Prevention
**Vulnerability:** Directory traversal attacks, null-byte injection, backslash evasion, and percent-encoded path traversals when handling custom user-supplied file paths (assets, designs, templates).
**Learning:** Standard path resolution libraries (like Node's `path` module) are platform-specific and can require environmental typings. Re-implementing segment-based verification provides a fully portable, dependency-free, and secure-by-default path resolution mechanism suitable for multi-environment (browser, desktop, server) runtime environments.
**Prevention:** Normalize all separators, explicitly parse and count segments to reject parent directory pops beyond base boundaries, block backslashes on non-Windows formats, and prohibit null-bytes and percent-encoded traversal chars before any file operations.
