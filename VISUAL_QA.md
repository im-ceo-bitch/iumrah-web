# Iumrah Visual QA Checklist

Use this checklist after every meaningful UI change. Do not approve a screen from source code alone.

## Viewports

Render/check at minimum:

- 390px — standard phone
- 430px — large phone
- 768px — tablet
- 1024px — small desktop
- 1440px — desktop

## 1. Product consistency

- Does the screen use the same typography scale as neighbouring screens?
- Are control heights and radii from the system?
- Are cards from the same visual family?
- Is the same semantic action represented the same way elsewhere?
- Did this change create a new visual variant that should not exist?

## 2. Hierarchy

- Can a user identify the page purpose in under two seconds?
- Is there one obvious primary action?
- Is secondary information visually secondary?
- Are labels, values and supporting text clearly distinguishable?
- Is any decorative element competing with the task?

## 3. Spacing / composition

- Are related elements closer than unrelated sections?
- Does the page follow the spacing scale?
- Are left/right edges aligned to a consistent grid?
- Are there accidental large empty zones or crowded groups?
- Is whitespace doing useful hierarchy work rather than merely making the page tall?

## 4. Type

- No meaningful text below 12px.
- Form controls are 16px on mobile.
- Headlines do not wrap awkwardly at 390/430px.
- Line length is comfortable.
- Weight/tracking does not create fake “premium” styling.

## 5. Cards / surfaces

- Is a card actually necessary?
- Are nested cards justified?
- Is radius consistent with hierarchy?
- Is elevation consistent with surface role?
- Are image ratios/crops aligned in a grid?

## 6. Interaction

- Hover exists where appropriate on pointer devices.
- Pressed state gives immediate feedback.
- Focus-visible is obvious.
- Disabled state is unambiguous.
- Loading prevents repeated action.
- Selected state is not communicated by color alone.
- Error state explains recovery.

## 7. Mobile

- No horizontal page overflow.
- No desktop grid simply squeezed into phone width.
- Touch targets are at least 44px.
- Sticky CTA does not conflict with BottomNav.
- Safe-area inset is respected.
- Sheets remain reachable and scroll correctly.
- Keyboard/focus does not hide the active input/CTA.

## 8. Accessibility

- Semantic heading order is valid.
- Form labels are real labels.
- Icon-only buttons have accessible names.
- Active navigation exposes current state.
- Contrast is sufficient.
- Reduced-motion preference is respected.

## 9. Final comparison

Place the result mentally or literally next to a high-quality consumer product reference such as Tripsy, Tangem or Apple.

Ask:

1. Is Iumrah more visually noisy?
2. Are its proportions less controlled?
3. Does it have more arbitrary cards/pills/effects?
4. Is the product itself less visible than the decoration?
5. Does any area look like a generic AI-generated layout?

If yes, the task is not finished.

## Shared shell / navigation checks

- Bottom navigation remains fully visible above iPhone safe-area insets.
- No page content is hidden behind the floating navigation at 390px, 430px, 768px or desktop widths.
- All four navigation destinations maintain comfortable touch targets.
- Active state is clear without adding a second heavy card/shadow.
- Labels do not overflow at 320–390px widths.
- Keyboard focus and skip-to-content are visible.
- Feature CSS must not override `.bottom-nav-*` or shell clearance.


## Home migration checks

- Hero has exactly one visually dominant CTA.
- Product preview, not decorative photography, is the primary hero visual.
- Category colors remain small scanning cues and do not become section backgrounds.
- No generic three-card feature grid is introduced.
- Device/product preview remains decorative for accessibility; the meaningful journey content is repeated once in the semantic route section.
- Home has no horizontal overflow at 390 / 430 / 768 / 1024 / 1440px.
- Hero headline remains readable without oversized mobile typography.
- Route timeline recomposes on mobile rather than compressing the desktop layout.
- Care messaging remains readable and does not become a nested-card stack.
- Closing photography keeps sufficient text contrast and does not dominate the whole page.
- BottomNav clearance remains owned by `AppShell`; Home does not add page-specific dock padding.


## Marketing page axis check

For public storytelling pages, verify at 390, 430, 768, 1024 and 1440px that:

- hero and every major narrative section share the same centered text axis unless a documented content reason requires otherwise;
- section headline scale remains visibly stronger than transactional UI;
- supporting copy remains centered and constrained to the approved measure;
- functional product mockups can be internally left-aligned without pulling the section heading off-axis;
- a section does not switch to a split left-copy layout merely for variety.


## Immersive Home hero QA

At 390 / 430 / 768 / 1024 / 1440px verify:

- floating header remains inside page padding, does not collide with iPhone safe area, and never exceeds the viewport;
- logo and circular utility/menu controls share the same optical center and feel like one capsule;
- hero H1 is the first visual priority and remains readable over the photograph;
- supporting copy contrast is lower than the H1 but still comfortably readable;
- Primary orange and Secondary charcoal CTAs have equal geometry, 44px+ touch targets, visible pressed/focus states, and no text wrapping;
- mobile CTA pair remains side-by-side when space allows and stacks below 391px;
- menu panel stays inside the viewport and its primary CTA uses the shared Button primitive;
- product preview enters from the bottom of the hero without horizontal overflow or accidental card stacking;
- no decorative floating icons or generic gradient blobs are reintroduced;
- later Home storytelling sections keep their established centered narrative axis.

## Home v4 visual acceptance

- Video story rail is edge-to-edge with no rounded card shell and measures 50% of the viewport height in normal portrait layouts.
- Exactly three approved native story videos are present and horizontally snap; only the active story plays.
- `Iumrah Platform / Flights` switch sits immediately below the story rail and `/flights` opens the existing package storefront.
- Audience cards preserve the native pastel identity but every functional icon container is circular.
- Services use the native app imagery for Transfer, Ziyarat, eSIM, Flights and Care.
- Configurator and Care cards use the native app hero images, equal 34px-token geometry and equal 540px mobile height.
- Product cards remain visually complete but non-interactive placeholders.
- No page-local icon package, raw SVG, random card radius or alternate header is introduced.
## Iumrah Home v6 — carousel media contract

- The Home hero carousel uses exactly six approved iOS-origin story videos: `story-01.mp4` through `story-06.mp4`.
- The carousel starts muted so browser autoplay remains reliable; the only audio control is the canonical circular Cupertino speaker button over the video stage.
- The sound control is 44×44, circular, shadowless, glass-backed, and must use `Symbol` (`speaker` / `speakerSlash`).
- Removing a registered story asset or changing the sound-control geometry must block `design:check`.
## Public UI v10 — Cupertino QA

For every public route, verify that no empty squares/private-use glyphs appear at any viewport width. Account email/password/code fields must show the semantic envelope/lock/number symbols. Privacy/Refund section markers must be vector Symbols, not Unicode characters. The App Store button must show the vector Apple mark. Home, Flights and Hotels must show the same six-video rail, circular 44×44 sound control and identical `Iumrah Platform / Flights / Hotels` segmented navigation. Any regression must fail `npm run design:check` before visual review.
