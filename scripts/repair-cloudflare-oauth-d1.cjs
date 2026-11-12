/* Bind existing production D1 resources, never auto-create or merge databases. */
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const ts = require('typescript');

const ACCOUNT = 'c773a3908d44d06095342849b9ef61f8';
const MAIN_ID = '96b5d203-ffc0-4ee8-8c64-b0dca8ae4e64'; // Cloudflare deploy log, 2026-11-11
const INVALID_OAUTH_ID = 'f3c66b45-09a6-477a-97e7-04223c27e0ca';
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const SPECS = {
  DB: { name: 'iumrah-web-db', variable: 'IUMRAH_WEB_D1_ID', known: MAIN_ID },
  IUMRAH_MCP_OAUTH_DB: { name: 'iumrah-mcp-oauth', variable: 'IUMRAH_MCP_OAUTH_D1_ID', invalid: INVALID_OAUTH_ID },
};

function listExistingDatabases(file, env) {
  const pkgPath = path.join(__dirname, '..', 'node_modules', 'wrangler', 'package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  const bin = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin.wrangler;
  const cli = path.resolve(path.dirname(pkgPath), bin);
  // Read-only lookup; never invoke d1 create. Do not print credentials or raw command output.
  const raw = execFileSync(process.execPath, [cli, 'd1', 'list', '--json', '--config', file], {
    cwd: path.dirname(file), env: { ...env, CLOUDFLARE_ACCOUNT_ID: ACCOUNT, WRANGLER_SEND_METRICS: 'false' },
    encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 45000, maxBuffer: 8 * 1024 * 1024,
  });
  const rows = JSON.parse(raw);
  if (!Array.isArray(rows)) throw new Error('Unexpected D1 list response');
  return rows;
}

function repairConfig(file, options = {}) {
  const env = options.env || {};
  const strict = options.strict === true;
  if (!fs.existsSync(file)) {
    if (strict) throw new Error('Wrangler JSON/JSONC configuration not found');
    return false;
  }
  const original = fs.readFileSync(file, 'utf8');
  const parsed = ts.parseConfigFileTextToJson(file, original);
  if (parsed.error) throw new Error(`Invalid Wrangler JSONC: ${ts.flattenDiagnosticMessageText(parsed.error.messageText, ' ')}`);
  const config = parsed.config;
  if (!config || typeof config !== 'object' || Array.isArray(config)) throw new Error('Wrangler configuration must be an object');
  const account = config.account_id || env.CLOUDFLARE_ACCOUNT_ID || env.CF_ACCOUNT_ID;
  if (account && account !== ACCOUNT) {
    if (strict) throw new Error('Different Cloudflare account: refusing to apply production D1 IDs.');
    return false;
  }
  let changed = false;
  let rows;
  const unresolved = [];
  // Leave unrelated named environments and all non-D1 settings unchanged.
  const scopes = [config, config.env?.production].filter(Boolean);
  for (const scope of scopes) {
    if (scope.account_id && scope.account_id !== ACCOUNT) {
      if (strict) throw new Error('Production environment has a different Cloudflare account');
      continue;
    }
    if (!Array.isArray(scope.d1_databases)) continue;
    for (const db of scope.d1_databases) {
      if (!db || !Object.hasOwn(SPECS, db.binding)) continue;
      const spec = SPECS[db.binding];
      // Do not repoint a database configured under a different name.
      if (db.database_name && db.database_name !== spec.name) continue;
      if (UUID.test(db.database_id || '') && db.database_id !== spec.invalid) continue;
      let id = env[spec.variable] || spec.known;
      if (id && (!UUID.test(id) || id === spec.invalid)) throw new Error(`Invalid ${spec.variable}: enter the actual D1 UUID from Cloudflare.`);
      if (!id && strict) {
        if (!rows) {
          try { rows = (options.listDatabases || listExistingDatabases)(file, env); }
          catch { rows = []; }
        }
        const matches = rows.filter(row => row.name === spec.name);
        if (matches.length === 1) id = matches[0].uuid || matches[0].id;
      }
      if (!id || !UUID.test(id) || id === spec.invalid) {
        unresolved.push(`${db.binding}: ${spec.name} (set ${spec.variable} to the existing D1 UUID in Settings > Build > Build variables)`);
        continue;
      }
      db.database_id = id;
      if (!db.database_name) db.database_name = spec.name;
      if (spec.invalid && db.preview_database_id === spec.invalid) delete db.preview_database_id;
      changed = true;
    }
    const main = scope.d1_databases.find(db => db?.binding === 'DB');
    const oauth = scope.d1_databases.find(db => db?.binding === 'IUMRAH_MCP_OAUTH_DB');
    if (main?.database_id && main.database_id === oauth?.database_id) throw new Error('Refusing to share the application DB with OAuth.');
  }
  if (strict && unresolved.length) throw new Error(`Existing D1 binding unresolved. No database was created. ${unresolved.join('; ')}. If lookup is denied, use the UUID from D1 dashboard or grant the build token D1 Read.`);
  if (changed) fs.writeFileSync(file, `${JSON.stringify(config, null, 2)}\n`, 'utf8');
  return changed;
}

if (require.main === module) {
  const root = path.resolve(__dirname, '..');
  const file = ['wrangler.jsonc', 'wrangler.json'].map(name => path.join(root, name)).find(candidate => fs.existsSync(candidate));
  const env = process.env;
  const strict = process.argv.includes('--require-resolved') || env.WORKERS_CI === '1' || Boolean(env.CLOUDFLARE_API_TOKEN || env.CF_API_TOKEN);
  try {
    const changed = repairConfig(file || path.join(root, 'wrangler.jsonc'), { env, strict });
    console.log(`[iumrah] Existing D1 bindings: ${changed ? 'updated' : 'no changes'}${strict ? ' (deployment mode)' : ' (offline verification mode)'}.`);
  } catch (error) {
    console.error(`[iumrah] ${error.message}`);
    process.exitCode = 1;
  }
}
module.exports = { repairConfig };
