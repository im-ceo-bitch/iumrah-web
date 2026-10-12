# iumrah Web — CI hotfix for cumulative Flights and TR/ID/MS update

This is a replacement for the REJECTED `iumrah-update-ios-flights-web-20261012.zip`, not an incremental patch that requires the rejected ZIP.

Observed GitHub Actions failure (2026-10-12): `npm run lint` failed in `components/generator/FinalPackageStep.tsx` (`react-hooks/refs`, tier indicator JSX incorrectly passed through a text translation function). The workflow then removed the rejected ZIP from `main`.

Corrections in this replacement release:
- Remove non-text translation wrapper around the tier-indicator JSX array.
- Import `SiteLocale` where it is referenced in the generator booking payload.
- Pass the active `locale` argument to two `savingsMoney()` calls.
- Fix memo dependencies for the generator meal summary; stabilize the focused comparison option with useMemo.

Local validations on the cumulative files:
- Flight parity regression: 17 checks passed.
- 7 selectable locales; TR/ID/MS translation overlays: passed consistency tests.
- TypeScript transpilation/parser check: 181 source files, 0 syntax errors.
- ZIP structural and checksum tests: passed. ZIP entries are repository-root-relative, compatible with installer allowlist.

LIMITATIONS: npm install is blocked in the local environment by DNS/network restrictions, so complete ESLint, type-check, Next.js build and Cloudflare OpenNext build have NOT been executed here. The GitHub workflow must complete all four before deployment. Arabic (`ar`) is NOT included in this release.
