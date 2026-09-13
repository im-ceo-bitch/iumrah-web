# iumrah Visual QA Protocol

Every visual update must go through this loop before it is treated as ready:

1. Build only one page or one coherent component family.
2. Render it in a real browser.
3. Capture/inspect 390, 430, 768 and 1440px widths.
4. Critique it visually, not only technically.
5. Correct issues and render again.
6. Only then package the update.

## Visual review checklist

### Composition
- Is there one obvious focal point above the fold?
- Does the page have enough negative space?
- Are section heights and rhythm intentional rather than repetitive?
- Do card sizes form a deliberate composition instead of a template grid?

### Typography
- Is the title readable without feeling oversized?
- Are line lengths controlled?
- Is there a clear hierarchy between metadata, body, card title and display text?
- Are text baselines aligned across related cards?

### Components
- Are radii from the approved scale only?
- Do primary CTAs look clearly primary?
- Are Cupertino/SF-style symbols used consistently?
- Are shadows subtle and consistent?
- Are glass effects reserved for floating controls/navigation only?

### Color
- Is the dominant screen mostly neutral?
- Does every accent color have a semantic reason?
- Is contrast sufficient in both bright and dim displays?
- Are there any accidental gradients or oversaturated areas?

### Mobile
- No horizontal overflow.
- 20px outer gutter is preserved.
- Tap targets are at least 44px.
- Nothing conflicts with safe areas.
- Cards do not become visually cramped when stacked.
- Footer remains legible and intentionally spaced.

### Desktop
- Content does not stretch excessively beyond the 1280px frame.
- Hero composition uses the extra width rather than simply scaling text.
- Large empty areas look deliberate.
- Footer alignment follows the same grid as the page.

### Final sanity check
- Does this look like the same product as the previously approved page?
- Is there any generic SaaS/AI-template treatment?
- Is there any element that exists only because “it looks cool”?
- Would removing one decoration improve the composition? If yes, remove it.
