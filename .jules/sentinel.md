# Sentinel Security Journal

## 2025-07-13 - [Security Baseline Missing]
**Vulnerability:** Absence of basic security configurations, specifically `.gitignore` and secure error handling mechanisms.
**Learning:** Initial architectural foundations may overlook "secure-by-default" configurations in favor of structure, creating immediate risks of secret leakage and information disclosure.
**Prevention:** Integrate a security baseline (gitignore, secure error base classes, linting) as the very first step of any new project or architectural foundation.

## 2025-07-13 - [Observability vs. Security in Error Handling]
**Vulnerability:** Potential loss of critical debugging information if security measures are too aggressive.
**Learning:** Implementing `AppError` with purely private fields protected data from serialization but also made it inaccessible for internal logs.
**Prevention:** Use private fields (`#`) combined with a custom `toJSON` to prevent leakage during serialization, while providing public getters to ensure internal observability is maintained.
