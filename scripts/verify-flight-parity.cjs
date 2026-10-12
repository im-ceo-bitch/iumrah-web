#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */
/* Focused tests for the public web port of iOS FlightDiscoveryOfferDetailView.
 * Run with: node scripts/verify-flight-parity.cjs (after npm ci).
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
function load(relative) {
  const file = path.join(root, relative);
  const source = fs.readFileSync(file, 'utf8');
  const compiled = ts.transpileModule(source, { fileName:file, compilerOptions: { target:ts.ScriptTarget.ES2022, module:ts.ModuleKind.CommonJS } });
  const m = new Module(file, module);
  m.filename = file;
  m.paths = Module._nodeModulePaths(path.dirname(file));
  m._compile(compiled.outputText, file);
  return m.exports;
}
const { verifiedItinerary, layoverMinutes } = load('lib/flights/verified-itinerary.ts');
const { arrivalTime, mergeCalendarFares, visibleDateOffers } = load('lib/flights/discovery.ts');
const legA = { originAirport: 'TAS', destinationAirport:'DXB', departureAt:'2026-11-01T09:00:00+05:00', arrivalAt:'2026-11-01T10:30:00+04:00', airlineCode:'FZ', flightNumber:'FZ100' };
const legB = { originAirport: 'DXB', destinationAirport:'JED', departureAt:'2026-11-01T12:00:00+04:00', arrivalAt:'2026-11-01T13:00:00+03:00', airlineCode:'FZ', flightNumber:'FZ200' };
const confirmed = verifiedItinerary([legA,legB],'TAS','JED',1);
assert.equal(confirmed.length,2);
assert.equal(layoverMinutes(legA,legB),90);
assert.equal(verifiedItinerary([legA,legB],'TAS','MED',1),null);
assert.equal(verifiedItinerary([legA,legB],'TAS','JED',0),null);
assert.equal(verifiedItinerary([legA,{...legB,originAirport:'DOH'}],'TAS','JED',1),null);
assert.equal(verifiedItinerary([legA,{...legB,departureAt:'2026-11-01T09:00:00+04:00'}],'TAS','JED',1),null);
assert.equal(verifiedItinerary(null,'TAS','JED',1),null);
assert.equal(verifiedItinerary(Array(9).fill(legA),'TAS','JED',8),null);
assert.equal(arrivalTime('2026-11-01T09:00:00+05:00', 300, 'JED'), '12:00'); // 04:00Z + 5h = 09:00Z; Saudi 12:00
assert.equal(arrivalTime('2026-11-01T09:00:00+05:00', 300, 'MED'), '12:00');
assert.equal(arrivalTime('2026-11-01T09:00:00+05:00', 300, 'TAS'), '14:00');
assert.equal(arrivalTime('2026-11-01T09:00:00', 300, 'JED'),'—');
assert.equal(arrivalTime('2026-11-01T09:00:00+05:00', 300, '???'),'—');
const offer = {id:'actual',origin:'TAS',destination:'JED',departureAt:'2026-11-02T09:00:00Z',price:190,returnAt:null,transfers:0,airlineCode:'HY'};
const cached = mergeCalendarFares([], [offer], 'TAS','JED','2026-11',false);
assert.equal(cached.length,1);
assert.equal(cached[0].price,190);
assert.equal(mergeCalendarFares([], [{...offer,origin:'SKD'}], 'TAS','JED','2026-11',false).length,0);
assert.equal(mergeCalendarFares([], [{...offer,transfers:1}], 'TAS','JED','2026-11',true).length,0);
assert.equal(mergeCalendarFares([], [{...offer,returnAt:'2026-11-12T00:00:00Z'}], 'TAS','JED','2026-11',false).length,0);
assert.equal(visibleDateOffers([offer],cached,'2026-11-02',false).length,1);
console.log('Flight parity tests: 17 checks passed.');
