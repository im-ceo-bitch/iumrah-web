# iumrah Web — clean design foundation

This repository intentionally removes the previous public UI and frontend architecture.

## Preserved
- `app/api/**` backend routes
- booking/chat/staff auth storage
- Gemini/Tavily/package/pricing backend logic
- airport data/search
- Cloudflare/OpenNext configuration

## New design-only frontend
- `/`
- `/plan`
- `/journey`
- `/care`

These four pages are intentionally disconnected from product logic. They exist only to approve the new iumrah visual language before rebuilding the product architecture.


## Icon system

The clean-slate preview uses Flutter's CupertinoIcons font for the web UI via the shared `components/design/Symbol.tsx` adapter. The visible glyphs are real Cupertino icon glyphs (SF-Symbol-style naming/codepoints), not emoji or Unicode stand-ins. The font is loaded from the Flutter `cupertino_icons` asset through jsDelivr for this design preview. For production, pin/vendor the exact font asset or replace selected web glyphs with approved exported assets. Native iOS should continue to use `Image(systemName:)` / SF Symbols directly.
