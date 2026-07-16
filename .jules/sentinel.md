# Sentinel Security Journal

## 2025-07-16 - Secure Error Handling Foundation
**Vulnerability:** Information leakage through verbose error messages and stack traces.
**Learning:** Default error serialization often includes sensitive internal data (stack traces, database query details, internal messages) which can be exploited by attackers to gain knowledge about the system's architecture and vulnerabilities.
**Prevention:** Implement a custom `AppError` class that uses private fields for sensitive data and overrides `toJSON()` to ensure only safe, localized messages are exposed to clients.
