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
