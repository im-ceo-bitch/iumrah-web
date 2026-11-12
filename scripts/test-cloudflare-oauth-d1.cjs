const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { repairConfig } = require('./repair-cloudflare-oauth-d1.cjs');
const mainId = '96b5d203-ffc0-4ee8-8c64-b0dca8ae4e64';
const old = 'f3c66b45-09a6-477a-97e7-04223c27e0ca';
const oauthId = '12345678-1234-4321-abcd-123456789012'; // test fixture only
const db = { binding: 'DB', database_name: 'iumrah-web-db' };
const oauth = { binding: 'IUMRAH_MCP_OAUTH_DB', database_name: 'iumrah-mcp-oauth', database_id: old, preview_database_id: old };
const settings = { name: 'iumrah-web', main: '.open-next/worker.js', assets: { binding: 'ASSETS', directory: '.open-next/assets' }, routes: [{ pattern: 'iumrah.uz', custom_domain: true }], compatibility_flags: ['nodejs_compat'], vars: { KEEP: 'yes' }, d1_databases: [db, oauth], env: { staging: { d1_databases: [db, oauth] } } };
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'iumrah-d1-test-'));
const file = path.join(dir, 'wrangler.jsonc');
const write = (value = settings) => fs.writeFileSync(file, '// JSONC\n' + JSON.stringify(value, null, 2).replace(/\n}$/, ',\n}'));
const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
const lookup = () => [{ name: 'iumrah-mcp-oauth', uuid: oauthId }, { name: 'unrelated', uuid: 'bad' }];
try {
  write();
  assert.equal(repairConfig(file, { listDatabases: () => { throw Error('offline called remote'); } }), true);
  assert.equal(read().d1_databases[0].database_id, mainId);
  assert.equal(read().d1_databases[1].database_id, old);
  assert.equal(repairConfig(file, { strict: true, listDatabases: lookup }), true);
  const expected = JSON.parse(JSON.stringify(settings));
  expected.d1_databases[0].database_id = mainId;
  expected.d1_databases[1].database_id = oauthId;
  delete expected.d1_databases[1].preview_database_id;
  assert.deepEqual(read(), expected);
  assert.equal(repairConfig(file, { strict: true, listDatabases: () => { throw Error('should not query'); } }), false);
  // Missing both IDs, as seen in the latest deploy log.
  const missing = JSON.parse(JSON.stringify(settings));
  delete missing.d1_databases[1].database_id;
  write(missing);
  assert.equal(repairConfig(file, { strict: true, listDatabases: lookup }), true);
  assert.deepEqual(read(), expected);
  // Manual build variable avoids requiring D1 list access.
  write();
  assert.equal(repairConfig(file, { strict: true, env: { IUMRAH_MCP_OAUTH_D1_ID: oauthId }, listDatabases: () => { throw Error('should not query'); } }), true);
  assert.deepEqual(read(), expected);
  // Missing or inaccessible OAuth DB must not cause resource creation or partial writes.
  for (const listDatabases of [() => [], () => { throw Error('denied'); }, () => [{ name: 'iumrah-mcp-oauth', uuid: old }]]) {
    write(); const before = fs.readFileSync(file, 'utf8');
    assert.throws(() => repairConfig(file, { strict: true, listDatabases }), /Existing D1 binding unresolved/);
    assert.equal(fs.readFileSync(file, 'utf8'), before);
  }
  write(); assert.throws(() => repairConfig(file, { strict: true, env: { IUMRAH_MCP_OAUTH_D1_ID: mainId } }), /Refusing to share/);
  write(); assert.throws(() => repairConfig(file, { strict: true, env: { CLOUDFLARE_ACCOUNT_ID: 'other' } }), /Different Cloudflare account/);
  const production = { ...settings, env: { ...settings.env, production: { d1_databases: [db, oauth] } } };
  write(production); repairConfig(file, { strict: true, listDatabases: lookup });
  assert.equal(read().env.production.d1_databases[1].database_id, oauthId);
  assert.deepEqual(read().env.staging, settings.env.staging);
  fs.writeFileSync(file, '{ invalid'); assert.throws(() => repairConfig(file), /Invalid Wrangler JSONC/);
  console.log('Existing D1 repair tests passed: offline, production, both missing, lookup, manual ID, fail closed, isolation, named environment, idempotency.');
} finally { fs.rmSync(dir, { recursive: true, force: true }); }
