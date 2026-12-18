# Contributing

Thanks for helping improve NetCheck Crosscheck.

## Before opening an issue or pull request

- Keep the app static and dependency-free unless a change has a clear, documented need.
- Preserve the rule that every external service result is a third-party clue, not an authoritative verdict.
- Do not add automatic IP lookups, remote scraping, proxies, CAPTCHA bypasses, or CORS workarounds.
- Do not collect or store account credentials, payment details, or personally identifying diagnostic logs.
- Never include a real public IP, account data, or payment data in issues, screenshots, commits, or test fixtures. Use documentation-range addresses such as `203.0.113.0/24`.
- Keep user-facing strings and documentation available in Simplified Chinese, English, and Japanese when the change affects shared concepts.

## Verify locally

Node.js 18 or later is required for the tests and build:

```bash
npm test
npm run build
```

The application itself has no third-party runtime dependencies. Please describe the change, its user impact, and any privacy implications in your pull request.
