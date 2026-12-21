// Dated, public market evidence, not platform analytics or addressable sales.
// Keep measurement definitions and dates beside the source URLs.
export const marketEvidence = Object.freeze({
  international: Object.freeze({
    unit: 'million', audience: 'Umrah performers from outside Saudi Arabia',
    actual: Object.freeze([
      Object.freeze({ year: 2023, value: 13.56 }),
      Object.freeze({ year: 2024, value: 16.92 }),
      Object.freeze({ year: 2025, value: 18.03 }),
    ]),
    target: Object.freeze({ year: 2030, value: 30 }),
    report: 'vision-report', targetSource: 'vision-kpi',
  }),
  uzbekistan: Object.freeze({
    pilgrims: Object.freeze({ year: 2024, lowerBound: 800000, reported: '2025-02-19', source: 'uz-president' }),
    licensedOrganizers: Object.freeze({ count: 14, asOf: '2026-12-03', source: 'uz-licensed' }),
    tourismTravel: Object.freeze({ year: 2025, count: 366251, reported: '2026-02-02', source: 'uz-stat' }),
  }),
  directUmrah: Object.freeze({ published: '2026-12-10', source: 'nusuk' }),
});

export const marketSources = Object.freeze({
  'vision-report': Object.freeze({ url: 'https://www.vision2030.gov.sa/media/ecdjfopq/vision2030_annual_report_2025_en.pdf', date: '2025' }),
  'vision-kpi': Object.freeze({ url: 'https://www.vision2030.gov.sa/en/explore/key-performance-indicator', date: '2030' }),
  'uz-president': Object.freeze({ url: 'https://www.president.uz/en/lists/view/7891', date: '2025-02-19' }),
  'uz-licensed': Object.freeze({ url: 'https://gov.uz/en/religions/news/view/256409', date: '2026-12-03' }),
  'uz-stat': Object.freeze({ url: 'https://stat.uz/en/press-center/news-of-committee/66643-2025-jilda-366-mingdan-zijod-zbekistonliklar-saudiya-arabistoniga-safar-ilgan-4', date: '2026-02-02' }),
  'nusuk': Object.freeze({ url: 'https://www.spa.gov.sa/en/N2748406', date: '2026-12-10' }),
  'uz-registry': Object.freeze({ url: 'https://gov.uz/en/religions/pages/umra-tadbirlarini-tashkil-etish-va-otkazish-faoliyati-uchun-litsenziyaga-ega-bolgan-tadbirkorlik-subyektlari-royxati', date: null }),
});

export const formatNumber = (locale, value, options={}) =>
  new Intl.NumberFormat(locale === 'ar' ? 'ar-u-nu-latn' : locale, options).format(value);
