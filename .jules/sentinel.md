## 2024-05-22 - Missing .gitignore in Architecture Foundation
**Vulnerability:** The project skeleton lacked a .gitignore file, risking accidental commitment of environment secrets and local development artifacts.
**Learning:** Foundational architectural templates must include security configurations like .gitignore from day one to ensure "secure by default" development.
**Prevention:** Always initialize new repositories or architectural scaffolds with a comprehensive .gitignore covering common secret files and environment variables.
