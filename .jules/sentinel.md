## 2025-07-09 - Establishing a 'Secure by Default' Baseline via .gitignore
**Vulnerability:** Potential exposure of sensitive data (secrets, API keys, environment variables) and internal IDE/system metadata.
**Learning:** In a new project, the absence of a comprehensive `.gitignore` creates a high risk of accidental leakage of sensitive information during development. Relying on manual exclusion is error-prone.
**Prevention:** Always implement a robust `.gitignore` as a first-order security priority to establish a 'secure by default' baseline, explicitly excluding environment files (`.env*`), private keys (`*.key`, `*.pem`), and internal configuration directories.
