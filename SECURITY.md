# Security Policy

## Reporting a vulnerability

Please **do not** open a public issue for security problems.
Report them privately through [GitHub private vulnerability reporting](https://github.com/ai-bots-db/ai-bots-db/security/advisories/new).

We aim to acknowledge reports within 3 days and to fix confirmed issues as quickly as possible.

## What counts

- Bugs in the packages that could let a request bypass detection or verification (for example IP parsing errors).
- Generated server configs that are unsafe or broken.
- Data poisoning: an entry that would cause legitimate traffic to be blocked or malicious traffic to be trusted.

## Important limitation

User-agent strings are trivially spoofed. Treat user-agent matching as identification, not authentication.
Use `verifyIP` / `check()` (official IP ranges), reverse DNS or Web Bot Auth signatures when trust matters.
