import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

// The live D1 binding is unavailable locally. Exercise the sync contract against a small
// in-memory adapter: new hotels, partial upstream failures, deactivation, hidden records.
const rows = new Map();
const db = {
  prepare(sql) {
    return {
      sql, args: [], bind(...args) { this.args = args; return this; },
      async run() {
        if (sql.startsWith('INSERT INTO seo_hotel_registry')) {
          const [id, city, payload, active, updatedAt, seen] = this.args;
          const current = rows.get(id);
          rows.set(id, { hotel_id: id, city, payload_json: payload, active, updated_at: !current || current.payload_json !== payload || current.active !== active || current.city !== city ? updatedAt : current.updated_at, last_seen: seen });
        } else if (sql.startsWith('UPDATE seo_hotel_registry')) {
          const [updatedAt, city, seen] = this.args;
          for (const row of rows.values()) if (row.city === city && row.last_seen !== seen && row.active) {
            row.active = 0; row.updated_at = updatedAt;
          }
        }
        return {};
      },
      async all() { return { results: [...rows.values()].filter(row => row.active).map(({hotel_id, payload_json, updated_at})=>({hotel_id,payload_json,updated_at})) }; },
    };
  },
  async batch(statements) { return Promise.all(statements.map(statement => statement.run())); },
};
const src = readFileSync(new URL('../lib/seo/hotels.ts', import.meta.url), 'utf8');
const js = ts.transpileModule(src, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText;
const exports = {};
vm.runInNewContext(js, { exports, Buffer, Date, URL, AbortSignal, fetch, console,
  require(name) {
    // The SEO module now imports language-specific copy. Supply real JSON
    // through the in-memory test's CommonJS import shim.
    if (/^@\/data\/web-(tr|id|ms)-overrides\.json$/.test(name)) {
      const locale = name.match(/^@\/data\/web-(tr|id|ms)-overrides\.json$/)[1];
      return { default: JSON.parse(readFileSync(new URL(`../data/web-${locale}-overrides.json`, import.meta.url), 'utf8')) };
    }
    if (name === 'react') return { cache: (fn) => fn };
    if (name.endsWith('storefront-cache')) return { getStorefrontDb: () => db };
    if (name === '@/lib/backend-server') return { BACKEND_ORIGIN: 'https://iumrah-backend.helloiumrah.workers.dev', backendFetch: fetch };
    throw new Error(`Unexpected dependency: ${name}`);
  },
});
const { syncSeoHotels, loadSeoHotels, hotelToken, decodeHotelToken, seoImageUrl } = exports;
const first = { id: 'makkah/فندق&1', name: 'Hotel One', city: 'Makkah', stars: 4, rating: null };
const second = { id: 'hotel-2', name: 'Hotel Two', city: 'Makkah', stars: 5, rating: 4.5 };
const disabled = { id: 'hotel-disabled', name: 'Disabled', city: 'Makkah', status: 'deleted' };
assert.equal(decodeHotelToken(hotelToken(first.id)), first.id);
assert.equal(decodeHotelToken('not-hex'), null);
assert.equal(seoImageUrl('javascript:alert(1)'), null);
assert.equal(seoImageUrl('https://example.com/p.jpg'), 'https://example.com/p.jpg');
await syncSeoHotels('Makkah', [first, second, disabled], true);
assert.equal((await loadSeoHotels()).size, 2, 'disabled hotels must not be indexable');
await syncSeoHotels('Makkah', [second], false);
assert.equal((await loadSeoHotels()).size, 2, 'partial upstream responses must not remove hotels');
// Snapshot IDs are millisecond UTC timestamps; ensure these successive
// synthetic syncs use distinct IDs rather than racing in the same millisecond.
await new Promise((resolve) => setTimeout(resolve, 3));
await syncSeoHotels('Makkah', [second], true);
assert.equal((await loadSeoHotels()).size, 1, 'removed hotels must disappear after a complete sync');
assert.equal((await loadSeoHotels()).has(first.id), false);
const medinaSupplier = { id: 'madinah-other-spelling', name: 'Madina Hotel', city: 'Medina', stars: 4, rating: null };
await syncSeoHotels('Madinah', [medinaSupplier], true);
assert.equal((await loadSeoHotels()).get(medinaSupplier.id)?.hotel.city, 'Madinah', 'supplier city aliases must be normalized');
console.log('Hotel SEO tests passed: unicode tokens, safe image URLs, new hotels, disabled records, partial-response safety, complete-snapshot removal, supplier city normalization.');
