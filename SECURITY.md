# Security guidance

This public static portfolio follows the applicable OWASP Top 10 and ASVS guidance for browser security, validation and dependency management. It has no server routes, authentication, cookies, analytics, database or form submissions. Email links use the visitor's mail client. Assume all profile data, assets and generated files are public.

## Controls

- Astro hashes generated scripts and styles at build time. The document CSP limits resource loading to the same origin and allows data images. It blocks objects, base URL changes and form submissions. Vercel adds frame protection, HSTS, MIME protection, referrer and permissions policies. Use HTTPS and verify actual responses with curl after deploying. Reproduce the headers when using a different host.
- Keep external links HTTPS, render plain text through framework escaping and review SVG files before inclusion. Never insert unsanitized HTML. Keep secrets outside the repository and public environment variables.
- Commit the lockfile, review Dependabot changes and use npm ci. Keep the css-select, css-what and domutils overrides until SVGO accepts fixed versions. Test SVG processing and rerun the build and npm audit after changes.
- Git hooks check staged formatting, lint, secrets, commit subjects and pre-push verification. CI checks the build, browser behavior, high and critical advisories, history and CodeQL. Enable code scanning on the GitHub repository and require successful checks in branch protection. Git hooks and local Codex hooks alone cannot enforce these policies.
- If adding accounts, forms or storage, reassess access control, server validation, CSRF protection, abuse limits, retention and logging before shipping.

## Reporting

Report vulnerabilities privately to the repository owner using GitHub private vulnerability reporting when enabled. Include affected revisions and reproduction details without personal data or credentials. Revoke exposed secrets immediately and review their use before cleaning history.
