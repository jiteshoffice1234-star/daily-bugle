# Security Policy

## Reporting
Open a GitHub issue in this repository, or contact the maintainer through the
Contact page on the site. Please include reproduction steps.

## Scope and posture
- No secrets live in this repository. All credentials are GitHub Actions secrets
  or local `.env` (git-ignored). `.env.example` documents the expected names.
- The admin desk is a password gate on a static deployment (SHA-256 hash baked at
  build). It guards monitoring and links only; article edits happen through
  GitHub, which enforces real authentication. Do not put sensitive data in the admin.
- The pipeline treats all fetched web content as untrusted data and never executes
  instructions found inside it. Generated article URLs are restricted to the
  source's own link.
- Newsletter form input is only forwarded to the configured provider endpoint.

## Supported versions
The `main` branch is the only supported line.
