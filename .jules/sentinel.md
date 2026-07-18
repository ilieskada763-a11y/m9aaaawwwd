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
