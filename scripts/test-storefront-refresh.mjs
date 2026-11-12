// Regression tests for Cloudflare storefront refresh orchestration.
// Run: node scripts/test-storefront-refresh.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const Module = require('node:module');
const scriptRoot = resolve(dirname(new URL(import.meta.url).pathname), '..');
const input = readFileSync(resolve(scriptRoot, 'app/api/storefront/packages/route.ts'), 'utf8');

function fixture({ nonePriced = false } = {}) {
  let cache = null;
  let cursor = null;
  const pending = [];
  const calls = [];
  const inputToItem = (origin, number) => ({
    id: `000000000${number}`, originCode: origin,
    providerItineraryId: `${origin}-${number}`,
    outboundOfferId: `out-${number}`, inboundOfferId: `in-${number}`,
    startDate: '2026-10-16', pricePerPerson: 1500,
  });
  const results = nonePriced ? [{
    items: [], candidateCount: 8, failedCandidateCount: 8,
    nextCandidateOffset: 8, complete: true,
  }] : [
    { items: [inputToItem('TAS', 1), inputToItem('SKD', 2)], candidateCount: 24, failedCandidateCount: 6, nextCandidateOffset: 8, complete: false },
    { items: [inputToItem('TAS', 3)], candidateCount: 24, failedCandidateCount: 7, nextCandidateOffset: 16, complete: false },
    { items: [inputToItem('TAS', 4)], candidateCount: 24, failedCandidateCount: 7, nextCandidateOffset: 24, complete: true },
  ];
  const cacheFns = {
    readStorefrontCache: async () => cache,
    writeStorefrontCache: async (value) => {
      cache = {
        items: value.items, isComplete: Boolean(value.isComplete),
        isExpired: false, refreshRecommended: !value.isComplete,
        generatedAt: '2026-10-12', expiresAt: '2026-10-13',
      };
      return true;
    },
    readFlightRefreshProgress: async () => cursor,
    writeFlightRefreshProgress: async (nextOffset, candidateCount) => {
      cursor = { nextOffset, candidateCount };
      return true;
    },
  };
  const stubs = {
    '@/lib/backend-server': { backendTarget: { origin: 'https://iumrah-backend.helloiumrah.workers.dev', fetch } },
    '@/lib/storefront-validity': { currentStorefrontItems: items => items },
    '@opennextjs/cloudflare': { getCloudflareContext: () => ({ ctx: { waitUntil: promise => pending.push(promise) } }) },
    'next/server': { NextResponse: { json: (value, init) => ({ status: init?.status ?? 200, body: value }) } },
    '@/lib/storefront-cache': cacheFns,
    '@/lib/storefront-packages': {
      STORE_ORIGINS: ['TAS', 'SKD'],
      buildPricedStorefrontPackagesDetailed: async (options) => {
        calls.push(options.candidateOffset);
        return results[Math.min(results.length - 1, Math.floor(options.candidateOffset / 8))];
      },
      buildHotelFirstStorefrontPackagesDetailed: async () => ({items:[],expectedPackageCount:0, expectedHotelKeys:[], nextHotelOffset:0}),
    },
  };
  const js = ts.transpileModule(input, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    reportDiagnostics: true,
  });
  assert.equal(js.diagnostics.filter(d => d.category === ts.DiagnosticCategory.Error).length, 0);
  const file = resolve(scriptRoot, 'app/api/storefront/packages/route.ts');
  const mod = new Module(file);
  mod.filename = file;
  mod.paths = Module._nodeModulePaths(dirname(file));
  mod.require = (id) => stubs[id] ?? require(id);
  mod._compile(js.outputText, file);
  const request = (query) => ({ nextUrl: { searchParams: new URLSearchParams(query) } });
  return {
    GET: mod.exports.GET,
    POST: mod.exports.POST,
    request,
    calls,
    async flush() { while (pending.length) await Promise.all(pending.splice(0)); },
    get progress() { return cursor; },
    get cache() { return cache; },
  };
}

async function testInitialTASResponse() {
  const f = fixture();
  const response = await f.GET(f.request('mode=flight-first&origins=TAS'));
  assert.equal(response.status, 200);
  assert.equal(response.body.itemCount, 1);
  assert.equal(response.body.totalItemCount, 2);
  assert.equal(response.body.nextRefreshCursor, 8);
  assert.deepEqual(f.calls, [0]);
  assert.equal(f.progress.nextOffset, 8);
  console.log('PASS: first TAS request returns real published priced items');
}

async function testMobileGETAdvancesWithoutPOST() {
  const f = fixture();
  const req = f.request('mode=flight-first&origins=TAS');
  await f.GET(req);
  const snapshot = await f.GET(req);
  assert.equal(snapshot.body.nextRefreshCursor, 8);
  await f.flush();
  assert.equal(f.progress.nextOffset, 16);
  const updated = await f.GET(req);
  assert.equal(updated.body.itemCount, 2);
  await f.flush();
  assert.equal(f.progress.nextOffset, 24);
  const complete = await f.GET(req);
  assert.equal(complete.body.complete, true);
  assert.equal(complete.body.itemCount, 3);
  assert.deepEqual(f.calls, [0,8,16]);
  console.log('PASS: iOS/Android GET requests advance incomplete server cache');
}

async function testBrowserPOSTResumesFromServerCursor() {
  const f = fixture();
  await f.GET(f.request('mode=flight-first'));
  let response = await f.POST({ json: async () => ({mode:'flight-first', cursor:0}) });
  assert.equal(response.body.nextRefreshCursor, 16);
  response = await f.POST({ json: async () => ({mode:'flight-first', cursor:0}) });
  assert.equal(response.body.complete, true);
  assert.equal(response.body.nextRefreshCursor, 24);
  assert.deepEqual(f.calls, [0,8,16]);
  console.log('PASS: browser retries cannot roll back refresh progress');
}

function testFairCandidateOrdering() {
  const source = readFileSync(resolve(scriptRoot, 'lib/storefront-packages.ts'), 'utf8');
  const from = source.indexOf('function orderStorefrontCandidates(');
  const to = source.indexOf('async function candidatesForOrigins(', from);
  assert.ok(from >= 0 && to > from);
  const snippet = source.slice(from, to);
  const js = ts.transpileModule(snippet, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;
  const order = new Function('STORE_ORIGINS', `${js}; return orderStorefrontCandidates;`)(['TAS', 'SKD', 'FEG']);
  const items = [
    ...Array.from({length: 7}, (_, i) => ({originCode:'SKD', startDate:'2026-10-12', key:`s${i}`})),
    ...Array.from({length: 7}, (_, i) => ({originCode:'TAS', startDate:'2026-10-13', key:`t${i}`})),
    ...Array.from({length: 7}, (_, i) => ({originCode:'FEG', startDate:'2026-10-14', key:`f${i}`})),
  ];
  const sorted = order(items);
  assert.deepEqual(sorted.slice(0, 6).map(x => x.originCode), ['TAS','SKD','FEG','TAS','SKD','FEG']);
  assert.deepEqual(order(items), sorted, 'candidate offsets must be deterministic');
  assert.equal(sorted.length, items.length);
  console.log('PASS: the first candidate batch includes multiple departure origins');
}

async function testNoPricesReturnTerminalStatus() {
  const f = fixture({nonePriced:true});
  const response = await f.GET(f.request('mode=flight-first&origins=TAS'));
  assert.equal(response.status, 503);
  assert.equal(response.body.error, 'STOREFRONT_NO_PRICED_PACKAGES');
  assert.equal(response.body.cacheState, 'unavailable');
  assert.equal(response.body.refreshRecommended, false);
  const repeat = await f.GET(f.request('mode=flight-first&origins=TAS'));
  assert.equal(repeat.body.error, response.body.error);
  assert.deepEqual(f.calls, [0], 'exhausted candidates must not be priced again');
  console.log('PASS: exhausted supplier quotes show an explicit error, not endless loading');
}

testFairCandidateOrdering();
await testNoPricesReturnTerminalStatus();
await testInitialTASResponse();
await testMobileGETAdvancesWithoutPOST();
await testBrowserPOSTResumesFromServerCursor();
console.log('All storefront refresh regression tests passed.');
