# Security policy

## Reporting a problem

If you find a security issue in this site or repository, please email **asmitnayan@gmail.com** with the
details and steps to reproduce. Please don't open a public issue for it. I aim to reply within 3 days and to
fix confirmed issues within 14 days.

## Scope

- The site at https://asmitnayan.me and this repository's build and CI setup.
- The site is static: it has no backend, accounts, forms, cookies or analytics, and loads nothing from
  third parties. Reports about missing headers on a host that can't send them (such as GitHub Pages) are
  known limitations.

## What's in place

- Strict Content-Security-Policy without `unsafe-inline`, plus HSTS, frame, referrer, permissions and
  cross-origin headers.
- Exact dependency versions with a lockfile, `npm audit` in CI and weekly Dependabot updates.
- GitHub Actions pinned to commit SHAs with read-only permissions.
- A post-build check (`npm run verify`) that blocks inline code, third-party resources, unsafe links and
  secret-looking strings from shipping.
