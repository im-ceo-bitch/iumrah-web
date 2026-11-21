"use strict";
// Guard against reintroducing the legacy /flights homepage and its private
// published-flight catalogue as the primary public search experience.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = (name) => fs.readFileSync(name, 'utf8');
const route = read('app/flights/page.tsx');
const hotels = read('components/hotels/HotelsPage.tsx');
const header = read('components/site/SiteHeader.tsx');
const api = read('app/api/flights/data/route.ts');
const hotelApi = read('app/discovery-data/[kind]/route.ts');
assert.match(route, /redirect\(`\/hotels\?\$\{query\}`\)/, 'legacy /flights must redirect to unified page');
assert.match(route, /mode:\s*"flights"/, 'flight mode must survive redirect');
assert.doesNotMatch(route, /FlightsPage/, 'old FlightsPage must never be rendered');
assert.match(header, /href:\s*"\/hotels\?mode=flights"/, 'nav must open unified catalogue');
assert.match(header, /iumrah-discovery-set-mode/, 'nav must switch mode without remount');
assert.match(hotels, /providerFlights\(/, 'flight browse must use supplier fares');
assert.match(hotels, /\/api\/flights\/data\?/, 'flight browse must use web Aviasales Data API');
assert.match(hotels, /flightTicketHref\(f\.offer/, 'flight cards must open actual ticket detail');
assert.doesNotMatch(hotels, /api\([^)]*"flights"/, 'legacy recommendations cannot feed the flight board');
assert.doesNotMatch(hotels, /recommendationId|publishedIsPair|catalogSource/, 'old flight identities cannot leak into the new board');
assert.doesNotMatch(hotels, /discovery-data\/flights/, 'calendar must not query the legacy DB');
assert.match(hotels, /FlightDatesSheet/, 'date editor must use independent provider-neutral controls');
assert.match(hotels, /flightMonths\(\)/, 'cached monthly data must be used before exact dates');
assert.match(hotels, /flightDay,ctrl\.signal/, 'specific selected day must trigger provider search');
assert.match(api, /\/api\/package\/flights\/data/, 'data proxy must use the PackageEngine Data API');
assert.match(hotelApi, /\/api\/package\/nuitee\/hotels/, 'hotel browse must keep Nuitee API');
assert.match(read('app/hotels/detail/page.tsx'), /HotelDetail/, 'hotel detail cannot be replaced with legacy card');
console.log('PASS: /flights retired, canonical Hotels/Flights header, Aviasales fare/detail flow, Nuitee hotels');
