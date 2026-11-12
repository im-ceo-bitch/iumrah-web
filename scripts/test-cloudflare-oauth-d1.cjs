const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { repairConfig } = require('./repair-cloudflare-oauth-d1.cjs');
const old = 'f3c66b45-09a6-477a-97e7-04223c27e0ca';
const mainDb = { binding: 'DB', database_name: 'iumrah-web-db', database_id: '96b5d203-ffc0-4ee8-8c64-b0dca8ae4e64' };
const broken = { binding: 'IUMRAH_MCP_OAUTH_DB', database_name: 'iumrah-mcp-oauth', database_id: old, preview_database_id: old };
const valid = { ...broken, database_id: 'different-valid-id', preview_database_id: 'different-preview-id' };
const settings = { name: 'iumrah-web', main: '.open-next/worker.js', assets: { binding: 'ASSETS', directory: '.open-next/assets' }, routes: [{ pattern: 'iumrah.app', custom_domain: true }], compatibility_date: '2026-07-20', compatibility_flags: ['nodejs_compat'], vars: { TEST_VALUE: 'keep' }, secrets: { required: ['IUMRAH_SESSION_SECRET'] }, d1_databases: [mainDb, broken], env: { production: { d1_databases: [broken] }, staging: { d1_databases: [valid] } } };
const expected = JSON.parse(JSON.stringify(settings));
for (const db of [expected.d1_databases[1], expected.env.production.d1_databases[0]]) {
  delete db.database_id;
  delete db.preview_database_id;
}
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'iumrah-d1-config-test-'));
try {
  const file = path.join(dir, 'wrangler.jsonc');
  fs.writeFileSync(file, '// test JSONC with trailing comma\n' + JSON.stringify(settings, null, 2).replace(/\n}$/, ',\n}'));
  assert.equal(repairConfig(file), true);
  assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')), expected);
  assert.equal(repairConfig(file), false);
  assert.equal(repairConfig(path.join(dir, 'missing.jsonc')), false);
  fs.writeFileSync(file, '{ invalid JSON');
  assert.throws(() => repairConfig(file), /Invalid Wrangler JSONC/);
  console.log('Cloudflare OAuth D1 repair: JSONC, binding isolation, environments, settings preservation, idempotency and invalid input passed.');
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
