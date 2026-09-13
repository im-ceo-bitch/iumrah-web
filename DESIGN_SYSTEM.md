# iumrah Design System — Constitution v0.1

This document is the visual contract for iumrah Web. Public pages may evolve, but they must not invent a second visual language.

## 1. Product character

iumrah should feel like a premium Apple-platform product that happens to serve Umrah travel — not like a tour agency template, religious portal, generic SaaS dashboard, or AI landing page.

Reference qualities:
- Tripsy: calm product storytelling, large editorial typography, feature-led sections, Apple-first polish.
- Tangem: strong product confidence, restrained composition, deliberate hierarchy, clear ecosystem presentation.
- Apple HIG: legibility, direct manipulation, system iconography, generous spacing, obvious hierarchy.

Religious identity comes from content, photography, language, and service intent. Do not use decorative crescents, mosque ornaments, gold-on-black luxury clichés, or Islamic geometric patterns as a shortcut for identity.

## 2. Core visual rules

### Canvas
- Primary canvas: `#F5F5F7`
- Primary surface: `#FFFFFF`
- Elevated secondary surface: `#F1F1F3`
- Ink: `#0D0D0F`
- Secondary text: `#6E6E73`
- Quiet text: `#929299`
- Divider: `rgba(15, 15, 17, 0.08)`

### System accents
Use accents to communicate category, not decoration.
- Blue: `#0A84FF` — flights / primary navigation / interactive travel state
- Green: `#30B77A` — Care / confirmed / assistance
- Orange: `#FF9F0A` — transfer / attention / time-sensitive
- Purple: `#7B61FF` — planning / guided intelligence
- Red: `#FF453A` — destructive or urgent only

A screen should normally use one dominant accent and at most two supporting category accents.

### Typography
Use the native system font stack. Never bundle or redistribute SF Pro font files.

Desktop:
- Display XL: 72/74, weight 720, tracking -0.055em
- Display L: 56/60, weight 710, tracking -0.045em
- Section title: 40/44, weight 700, tracking -0.035em
- Card title: 24/29, weight 680, tracking -0.025em
- Body: 17/26, weight 450
- Small: 13/18, weight 600

Mobile:
- Display XL: 44/46
- Display L: 38/41
- Section title: 31/35
- Card title: 22/27
- Body: 16/24

Avoid all-caps except short metadata labels (max 2–3 words).

### Layout
- Desktop page max width: 1280px
- Reading width: 760px
- Section vertical spacing: 136–160px desktop / 88–104px mobile
- Standard grid gap: 20px
- Dense product UI gap: 12px
- Outer mobile gutter: 20px
- Outer desktop gutter: 32px

### Radius scale
Only these radii are allowed unless a component has an explicit exception:
- 14px — compact controls
- 18px — buttons / inputs
- 28px — standard cards
- 40px — hero / cinematic cards
- 999px — pills

Do not mix arbitrary 16/22/26/32/36px radii on the same page.

### Shadows
Shadows should create depth, not decoration.
- Soft: `0 12px 32px rgba(17, 18, 22, .055)`
- Elevated: `0 24px 60px rgba(17, 18, 22, .085)`
- Floating control: `0 10px 28px rgba(17, 18, 22, .12)`

Never use heavy black shadows or glow effects around every card.

## 3. Iconography

- UI icons use the shared `Symbol` component only.
- Do not use emoji as interface icons.
- Do not draw fake SF Symbols with text characters (`→`, `◆`, `✈`, `●`) when the element is an icon control.
- On the web, use the Cupertino icon layer. On native iOS, use `Image(systemName:)`.
- Icon tile sizes: 40 / 48 / 56px. Icon itself: 18–24px.
- Category icons may sit on a pale tint of their category color.

## 4. Cards

Every card must have a reason to exist. Choose one of four card families:
1. Product surface — white, elevated, content-led.
2. Tinted feature — quiet category tint, little or no shadow.
3. Media card — full-bleed photography with controlled text overlay.
4. Utility row — compact, white/transparent, minimal elevation.

Do not put a card inside a card unless the inner surface is representing an actual product control.

## 5. Buttons

Primary:
- Black background, white label.
- Minimum 48px height.
- 18px radius.
- Never use glass for a primary CTA.

Secondary:
- White or `#EBEBEF`, dark label.
- Same geometry as primary.

Icon-only controls:
- 40–44px square/circle.
- Can use blur/glass only when floating over media or maps.

## 6. Photography

- Photography should feel documentary and premium, not stock-agency advertising.
- Prefer quiet daylight, architectural scale, human context, natural color.
- Avoid saturated gold filters and fake luxury treatments.
- Crop intentionally around the composition; do not force every image to center.
- Media cards use one focal point and one text block, not dense overlays.

## 7. Motion

- Default transition: 180–240ms.
- Product transitions: spring-like, small distance, low overshoot.
- Hover lift: max 2–3px.
- Avoid large parallax, constant floating animations, or decorative motion.
- Respect `prefers-reduced-motion`.

## 8. Forbidden patterns

Do not ship:
- generic purple/blue AI gradients;
- neon glows;
- excessive Liquid Glass;
- glass primary CTA buttons;
- emoji UI;
- arbitrary icon libraries mixed together;
- centered text in every section;
- giant feature grids with identical cards;
- five competing accent colors in one viewport;
- fake “luxury” black/gold styling;
- excessive badges, pills, and uppercase labels;
- new visual tokens invented on a single page.

## 9. Approval rule

A new public page is not considered finished until it has been visually reviewed at:
- 390px wide iPhone viewport
- 430px wide iPhone viewport
- 768px tablet viewport
- 1440px desktop viewport

The approved Home page becomes the canonical reference for all subsequent iumrah Web surfaces.
