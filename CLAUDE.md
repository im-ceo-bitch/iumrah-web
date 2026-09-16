@AGENTS.md

## Home page composition contract — v5

The public `/` route is frozen to the native-Iumrah web composition: 50dvh six-video rail, Platform/Flights switch, audience, Services, Configurator/Care, interactive Configurator + Advisor products, marketing/trust blocks, FAQ, About and the shared black App Store footer. Home content cards are flat (`box-shadow: none`). Product and About routes are registered in the v5 Design Guard. Use only Cupertino `Symbol` icons and canonical public tokens.
## Iumrah Home v6 — carousel media contract

- The Home hero carousel uses exactly six approved iOS-origin story videos: `story-01.mp4` through `story-06.mp4`.
- The carousel starts muted so browser autoplay remains reliable; the only audio control is the canonical circular Cupertino speaker button over the video stage.
- The sound control is 44×44, circular, shadowless, glass-backed, and must use `Symbol` (`speaker` / `speakerSlash`).
- Removing a registered story asset or changing the sound-control geometry must block `design:check`.
## Public UI v10 — global Cupertino icon and shared media contract

- `components/design/Symbol.tsx` is the **only** owner of functional public-web icons. It uses self-contained vector geometry so Safari/Chrome never depend on a private-use icon font.
- Private-use-area glyphs (`U+E000–U+F8FF`), text-symbol icon maps, remote Cupertino icon fonts, inline page SVG icons and third-party icon libraries are forbidden. `npm run design:check` must block them.
- Account fields use semantic symbols (`envelope`, `lock`, `numberCircle`, `person`) and Apple actions use the vector `apple` symbol; never use the `` text glyph.
- Privacy and Refund use canonical `SymbolName` values; do not use Unicode glyphs such as `⌾`, `◉`, `✈`, `◆`, `♥`, `↶` or `↗`.
- Home, Flights and Hotels must render the single shared `PlatformMediaNav`. It owns the same six-video carousel, 44×44 circular sound control and the three-way `Iumrah Platform / Flights / Hotels` switch. Page-local clones are forbidden.
- Any new public icon is added to `Symbol.tsx` first, documented in the contract if it changes semantics, and then consumed by pages. A page must never invent its own icon source.
