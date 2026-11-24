/** Run after npm ci: node scripts/test-ui-regressions.cjs
 * Focused regressions for flight timezones, four-language formatting, room titles,
 * and storefront package publication. No Next.js runtime or network required.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const cache = new Map();
function load(relative) {
  if (cache.has(relative)) return cache.get(relative);
  const file = path.join(root, relative + '.ts');
  const source = fs.readFileSync(file, 'utf8');
  const output = ts.transpileModule(source, {
    fileName: file,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    reportDiagnostics: true,
  });
  const errors = (output.diagnostics ?? []).filter(item => item.category === ts.DiagnosticCategory.Error);
  assert.equal(errors.length, 0, `${relative}: ${errors.map(item => ts.flattenDiagnosticMessageText(item.messageText, '\n')).join('; ')}`);
  const loadedModule = { exports: {} };
  cache.set(relative, loadedModule.exports);
  const importer = name => {
    if (!name.startsWith('@/')) throw new Error(`Unexpected runtime dependency ${name}`);
    return load(name.slice(2));
  };
  new Function('require', 'module', 'exports', output.outputText)(importer, loadedModule, loadedModule.exports);
  return loadedModule.exports;
}
const flight = load('lib/flights/validity');
const dates = load('lib/ui-dates');
const rooms = load('lib/ui-room-name');
const storefront = load('lib/storefront-validity');
const now = Date.parse('2026-10-16T18:30:00.000Z'); // 23:30 in Tashkent
assert.equal(flight.departureInstant('2026-10-16T23:00:00', 'TAS'), Date.parse('2026-10-16T18:00:00Z'));
assert.equal(flight.isBookableDeparture('2026-10-16T23:00:00', 'TAS', now), false, 'departed at 23:00 Tashkent');
assert.equal(flight.isBookableDeparture('2026-10-16T23:00:00+05:00', 'TAS', now), false);
assert.equal(flight.isBookableDeparture('2026-10-17T12:00:00', 'TAS', now), true);
assert.equal(flight.departureInstant('2026-10-17T13:00:00', 'JED'), Date.parse('2026-10-17T10:00:00Z'));
assert.equal(flight.departureInstant('2026-10-32T13:00:00', 'JED'), null);
assert.equal(flight.departureInstant('2026-10-17T13:00:00', 'UNKNOWN'), null);
assert.equal(flight.departureInstant('2026-10-17T13:00:00+01:00', 'UNKNOWN'), Date.parse('2026-10-17T12:00:00Z'));
assert.equal(flight.isBookableDeparture('2026-10-20T13:00:00', 'UNKNOWN', now), true);
assert.equal(flight.departureInstant('2026-10-17T13:00:00.123456', 'TAS'), Date.parse('2026-10-17T08:00:00Z'));
assert.equal(storefront.earliestPackageDate(Date.parse('2026-10-17T01:00:00Z')), '2026-10-20');
assert.equal(storefront.earliestPackageDate(Date.parse('2026-10-16T19:00:00Z')), '2026-10-20');
const template = { startDate: '2026-10-20', entryMode: 'hotel-first', originCode: 'TAS', hotelFirstAnchorHotelId: 'H1', outbound: { origin: 'TAS', departureAt: '2026-10-20T16:00:00' }, inbound: { origin: 'JED', departureAt: '2026-10-24T12:00:00' } };
const trio = ['short', 'balanced', 'extended'].map((variant, index) => ({ ...template, id: `pkg-${index}`, hotelFirstVariant: variant }));
assert.equal(storefront.currentStorefrontItems(trio, Date.parse('2026-10-17T06:00:00Z')).length, 3);
assert.equal(storefront.currentStorefrontItems(trio.slice(0, 2), Date.parse('2026-10-17T06:00:00Z')).length, 0);
assert.equal(storefront.currentStorefrontItems(trio.map(item => ({ ...item, startDate: '2026-10-19' })), Date.parse('2026-10-17T06:00:00Z')).length, 0);
for (const locale of ['uz', 'uz-Latn-UZ', 'uz-Cyrl', 'uz-Cyrl-UZ']) {
  const formatted = dates.localizedDate('2026-10-23', locale, { day: 'numeric', month: 'short', year: 'numeric' });
  assert.ok(!/M10|2026 M10/i.test(formatted), `${locale}: ${formatted}`);
  assert.ok(/23/.test(formatted), `${locale}: missing day`);
}
for (const [count, word] of [[1, 'день'], [2, 'дня'], [4, 'дня'], [5, 'дней'], [11, 'дней'], [21, 'день'], [22, 'дня']]) {
  assert.equal(dates.daysWord(count, 'ru'), word);
}
for (const [count, word] of [[1, 'ночь'], [2, 'ночи'], [5, 'ночей'], [21, 'ночь']]) {
  assert.equal(dates.nightsWord(count, 'ru'), word);
}
const room = rooms.customerRoomName('IUM-HOTEL-EXPEDIA-89778443:DOUBLE', 'IUM-HOTEL-EXPEDIA-89778443:DOUBLE', 'ru', null, 2);
assert.equal(room.includes('IUM-'), false);
assert.ok(room.includes('Двухместный номер') && room.includes('2 гостей'));
console.log('PASS: expired TAS/JED flights, airport offsets, Tashkent D+3, atomic hotel packages, UZ month names, RU declensions, customer room names');
// Native booking-created experience regressions (no browser or backend required).
require('./test-booking-created-experience.cjs');

require("./test-account-trip-access.cjs");
