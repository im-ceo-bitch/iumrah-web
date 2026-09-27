import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
const source = readFileSync(new URL('../lib/seo/catalog.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 } }).outputText;
const { groupPackages, windowDates, descriptors, eligiblePackage } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`);
const now = new Date('2026-12-31T12:00:00Z');
const sample = {
  id: '1234567890', status: 'ready', originCode: 'XYZ', originCity: 'New city', destinationCode: 'MED',
  startDate: '2027-01-15', endDate: '2027-01-22', outbound: { departureAt: '2027-01-15T10:00:00Z' },
  pricePerPerson: 1000, totalPackagePrice: 2000, makkahHotelId: 'hotel/A&B', hotelName: 'A < B',
  madinahHotelId: 'hotel-MED', hotelSecondaryName: 'Medina hotel', outboundOfferId: 'out', inboundOfferId: 'back',
};
assert.deepEqual(windowDates(now), { start: '2026-12-31', end: '2027-02-28' });
assert.equal(eligiblePackage(sample, now), true);
const groups = groupPackages([sample, sample], now);
assert.equal(groups.get('').items.length, 1);
for (const key of ['from-xyz', 'from-xyz/via-med', 'from-xyz/month-2027-01', 'in-makkah', 'in-madinah']) assert.ok(groups.has(key), key);
assert.equal([...groups.values()].filter((g) => g.descriptor.kind === 'hotel').length, 2);
assert.notEqual(descriptors(sample).find((p) => p.kind === 'hotel').key, descriptors({ ...sample, makkahHotelId: 'hotel-A&B' }).find((p) => p.kind === 'hotel').key);
for (const patch of [
  { pricePerPerson: 0 }, { totalPackagePrice: null }, { status: 'calculating' }, { id: 'technical-id' },
  { startDate: '2026-12-30' }, { startDate: '2027-03-01' }, { endDate: '2027-01-14' },
  { outbound: { departureAt: '2026-12-31T09:00:00Z' } }, { makkahHotelId: null },
]) assert.equal(groupPackages([{ ...sample, ...patch }], now).size, 0, JSON.stringify(patch));
assert.equal(groupPackages([sample], new Date('2027-01-16')).size, 0);
console.log('SEO tests passed: dynamic origins, all page families, deduplication, exact rolling window, expired departures, invalid prices, hotel ID collisions.');
