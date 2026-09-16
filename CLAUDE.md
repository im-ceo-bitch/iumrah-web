@AGENTS.md

## Iumrah public UI — v9

The current public contract is Design Guard v9. Home, Flights and Hotels share the canonical six-video `PlatformMediaNav` and its three-way switcher. All functional icons must use the self-contained Cupertino/SF-style `Symbol` vectors; never use a remote icon font, inline page SVG or third-party icon package. Public fields/cards/type/radii are frozen by `design/public-ui-policy.json`; do not weaken the guard or add exceptions to make page CSS pass. Configurator web geometry follows the native iOS presentation, and Hotels pricing remains server-owned full-package pricing.
