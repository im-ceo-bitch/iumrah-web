// Server-side regression tests for the common Hotel First / Flight First D+3 rule.
// Run: node scripts/test-storefront-three-day-policy.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import Module from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const root = resolve(dirname(new URL(import.meta.url).pathname), '..');

function loadTS(path, mocks = {}, extra = '') {
  const filename = resolve(root, path);
  const source = readFileSync(filename, 'utf8') + extra;
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    reportDiagnostics: true,
  });
  assert.equal(compiled.diagnostics.filter((d) => d.category === ts.DiagnosticCategory.Error).length, 0,
    `${path} transpilation failed`);
  const loadedModule = new Module(filename);
  loadedModule.filename = filename;
  loadedModule.paths = Module._nodeModulePaths(dirname(filename));
  loadedModule.require = (id) => id in mocks ? mocks[id] : require(id);
  loadedModule._compile(compiled.outputText, filename);
  return loadedModule.exports;
}

const policy = loadTS('lib/storefront-date-policy.ts');
const at = (stamp) => new Date(stamp);
assert.equal(policy.earliestStorefrontDepartureDay(at('2026-10-14T18:59:59Z')), '2026-10-17');
assert.equal(policy.earliestStorefrontDepartureDay(at('2026-10-14T19:00:00Z')), '2026-10-18');
assert.equal(policy.earliestStorefrontDepartureDay(at('2026-12-31T19:00:00Z')), '2027-01-04');
assert.equal(policy.earliestStorefrontDepartureDay(at('2028-02-28T19:00:00Z')), '2028-03-03');
assert.equal(policy.nextStorefrontBusinessMidnight(at('2026-10-14T18:59:59Z')).toISOString(), '2026-10-14T19:00:00.000Z');
assert.equal(policy.storefrontDepartureIsEligible('2026-10-17', at('2026-10-14T19:00:00Z')), false);
assert.equal(policy.storefrontDepartureIsEligible('2026-10-18', at('2026-10-14T19:00:00Z')), true);
assert.equal(policy.storefrontGenerationIsOutdated('2026-10-14T18:59:59Z', at('2026-10-14T19:00:00Z')), true);
console.log('PASS: Tashkent D+3 boundary, midnight UTC offset, leap year and rollover');

const today = policy.storefrontBusinessToday();
const before = policy.addStorefrontCalendarDays(today, 2);
const threshold = policy.addStorefrontCalendarDays(today, 3);
const later = policy.addStorefrontCalendarDays(today, 8);
const inboundFor = (day, gap = 5) => policy.addStorefrontCalendarDays(day, gap);
const option = (id, day, paired = true) => ({
  id, priority: 1, currency: 'USD', perTravelerFare: 300,
  outbound: { origin: 'TAS', destination: 'JED', departure_at: `${day}T10:00:00+05:00` },
  inbound: paired ? { origin: 'JED', destination: 'TAS', departure_at: `${inboundFor(day)}T10:00:00+03:00` } : null,
});
const flights = [option('before', before), option('on', threshold), option('after', later)];
const packageLib = loadTS('lib/storefront-packages.ts', {
  '@/lib/storefront-date-policy': policy,
  '@/lib/web-package': {
    fetchPublishedOneWayFlightOptions: async () => flights,
    fetchCuratedRecommendations: async () => [],
  },
}, '\nexports.__testCandidates = candidatesForOrigins; exports.__testHotelOutbound = hotelFirstOutboundCandidates;');
const candidates = await packageLib.__testCandidates(['TAS']);
assert.deepEqual(candidates.map((item) => item.key), ['storefront-complete:on','storefront-complete:after']);
console.log('PASS: Flight First candidate generation excludes departures before D+3');

const optionsForHotel = [
  option('early', before, false), option('eligible', threshold, false),
  option('future', later, false),
  ...[4, 7, 12].flatMap((offset, index) => [
    { id: `return-${index}`, priority: 1, currency:'USD', perTravelerFare: 300,
      outbound: { origin:'JED', destination:'TAS', departure_at:`${policy.addStorefrontCalendarDays(threshold,offset)}T10:00:00+03:00` }, inbound:null }
  ]),
];
const hotelCandidates = packageLib.__testHotelOutbound(optionsForHotel, 'TAS', 'Makkah', 12);
assert.equal(hotelCandidates.some((row) => row.id === 'early'), false);
console.log('PASS: Hotel First candidate generation excludes departures before D+3');

function completePackage(date, mode = 'flight-first') {
  return {
    id: '1234567890', status: 'ready', entryMode: mode, flightFirstEngineVersion: 6,
    pricePerPerson: 900, totalPackagePrice: 1800, hotelName: 'Test Hotel', imageUrl: 'https://example.org/hotel.jpg',
    providerItineraryId: 'test-fare', outboundOfferId:'out', inboundOfferId:'return',
    outbound:{ arrivalAt:`${date}T20:00:00Z` }, inbound:{ arrivalAt:`${inboundFor(date)}T20:00:00Z` },
    startDate: date,
  };
}
const cacheRow = (day, generatedAt = new Date().toISOString()) => ({
  cache_key: 'storefront:flight-first:daily',
  payload_json: JSON.stringify([completePackage(day)]),
  generated_at: generatedAt,
  expires_at: new Date(Date.now()+3600000).toISOString(),
  item_count: 1, is_complete: 1,
});
let row = cacheRow(before);
const db = {
  batch: async () => [],
  prepare: (query) => ({
    bind() { return this; },
    async first() { return /SELECT cache_key, payload_json/.test(query) ? row : null; },
    async run() { return {}; },
    async all() { return { results: [] }; },
  }),
};
const cache = loadTS('lib/storefront-cache.ts', {
  '@opennextjs/cloudflare': { getCloudflareContext: () => ({ env: { DB: db } }) },
  '@/lib/storefront-packages': { FLIGHT_FIRST_ENGINE_VERSION: 6, HOTEL_FIRST_ENGINE_VERSION: 8 },
  '@/lib/storefront-date-policy': policy,
});
assert.equal(await cache.readStorefrontCache('flight-first'), null,
  'old departure dates must not be returned from an existing D1 JSON cache');
row = cacheRow(threshold);
assert.equal((await cache.readStorefrontCache('flight-first')).items[0].startDate, threshold);
const next = await cache.readStorefrontCache('flight-first');
assert.equal(next.isExpired, false);
row = cacheRow(threshold, new Date(Date.now()-2*86400000).toISOString());
assert.equal((await cache.readStorefrontCache('flight-first')).isExpired, true,
  'new business day must invalidate the cache even within its 24-hour TTL');
assert.equal(await cache.createStorefrontPackageSnapshot(completePackage(before)), null,
  'noncompliant snapshots cannot be created');
const oldWritten = await cache.writeStorefrontCache({ mode: 'flight-first', items: [completePackage(before)] });
assert.equal(oldWritten, false, 'D1 publishing must reject a noncompliant generated package');
console.log('PASS: D1 catalog reads, cache publishing, and snapshot creation enforce D+3');
console.log('All Flight First and Hotel First D+3 policy checks passed.');
