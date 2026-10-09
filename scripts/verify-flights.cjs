/** Focused regression tests for the native-to-web flight discovery port.
 * Run after npm ci: node scripts/verify-flights.cjs
 */
// Dynamic ESM imports keep this CommonJS entrypoint compatible with the
// repository's @typescript-eslint/no-require-imports rule.
async function main() {
const assert = (await import('node:assert/strict')).default;
const { readFileSync } = await import('node:fs');
const { resolve } = await import('node:path');
const Module = (await import('node:module')).default;
const ts = (await import('typescript')).default;
function load(source) {
  const file = resolve(__dirname, '..', source);
  const output = ts.transpileModule(readFileSync(file, 'utf8'), { fileName: file, compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText;
  const mod = new Module(file, module);
  mod.filename = file;
  mod.paths = Module._nodeModulePaths(resolve(__dirname, '..'));
  mod._compile(output, file);
  return mod.exports;
}
const { isLowFare, visibleDateOffers, isDirect, rankOffers } = load('lib/flights/discovery.ts');
const { flightTicketHref, parseFlightTicket } = load('lib/flights/ticket-url.ts');
const prices = [471, 598, 458, 433, 582, 546, 459, 398, 443, 491, 602, 461];
assert.equal(isLowFare(398, prices), true, 'lowest observed fare green');
assert.equal(isLowFare(433, prices), true, 'lower 28% green');
assert.equal(isLowFare(458, prices), true, '28% cutoff green');
assert.equal(isLowFare(459, prices), false, 'above cutoff stays neutral');
assert.equal(isLowFare(200, []), false, 'missing price data not fabricated');
function offer(id, price, returnAt = null, transfers = 0, returnTransfers = null) {
  return { id, origin: 'TAS', destination: 'JED', originAirport: 'TAS', destinationAirport: 'JED', price, airlineCode: 'HY', flightNumber: '100', departureAt: '2026-10-16T09:30:00Z', returnAt, returnAirlineCode: returnAt ? 'HY' : null, returnFlightNumber: returnAt ? '101' : null, transfers, returnTransfers, durationMinutes: 320, returnDurationMinutes: returnAt ? 350 : null, bookingUrl: null };
}
const directOneWay = offer('cheap', 135);
const fullRoundTrip = offer('return', 600, '2026-10-23T22:20:00Z', 0, 0);
const connection = offer('transfer', 88, null, 1);
assert.equal(isDirect(directOneWay), true);
const unfiltered = visibleDateOffers([connection, fullRoundTrip, directOneWay], [], '2026-10-16', false);
assert.equal(unfiltered.length, 3, 'one-way offers remain visible during round trip search');
const direct = visibleDateOffers([connection, fullRoundTrip, directOneWay], [], '2026-10-16', true);
assert.deepEqual(direct.map(o => o.id), ['cheap', 'return'], 'direct-only retains real one-way direct and verified round-trip direct');
assert.equal(rankOffers([fullRoundTrip, directOneWay])[0].id, 'cheap');
assert.equal(rankOffers([directOneWay, connection])[0].id, 'transfer', 'cheapest connecting flight should not be pushed below expensive direct flights');
const calendarFallback = { ...offer('calendar', 110), date: '2026-10-16' };
assert.deepEqual(visibleDateOffers([], [calendarFallback], '2026-10-16', true).map(o => o.id), ['calendar'], 'calendar cached cheapest fare is available as ticket');
const outbound = flightTicketHref(directOneWay, 2, 1, 0, 'usd');
assert.ok(outbound.startsWith('/flights/ticket?ticket='), 'full page route');
assert.deepEqual(parseFlightTicket(new URL(outbound, 'https://iumrah.uz').searchParams.get('ticket'))?.offer, directOneWay, 'share URL survives refresh');
assert.equal(parseFlightTicket('{bad'), null, 'malformed ticket rejected');
assert.equal(parseFlightTicket(JSON.stringify({ offer: { ...directOneWay, price: -1 } })), null, 'invalid fares rejected');
console.log('PASS: 15 flight search, price-color, direct-filter, fallback, and ticket URL checks');

}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
