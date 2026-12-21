// Explicit public asset allowlist. No arbitrary path forwarding to the booking application.
export const projectMedia = Object.freeze({
  '/project-assets/wordmark.png': { path: '/iumrah-logo-brand-black.png', type: 'image/png' },
  '/project-assets/kaaba.jpeg': { path: '/iumrah/configurator-trip-summary-kaaba.jpeg', type: 'image/jpeg' },
  '/project-assets/founder-makkah.jpeg': { path: '/iumrah/about/born-in-makkah.jpeg', type: 'image/jpeg' },
  '/project-assets/app-icon.png': { path: '/iumrah/brand-mark.png', type: 'image/png' },
  '/project-assets/apple.png': { path: '/store-logos/apple.png', type: 'image/png' },
  '/project-assets/google-play.png': { path: '/store-logos/google-play.png', type: 'image/png' },
});
