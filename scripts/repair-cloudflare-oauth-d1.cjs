/* Temporarily suspend MCP; preserve the existing Web DB. No Cloudflare API calls. */
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const ACCOUNT = 'c773a3908d44d06095342849b9ef61f8';
const MAIN_ID = '96b5d203-ffc0-4ee8-8c64-b0dca8ae4e64'; // Existing DB, verified in the Nov 11 deploy log.
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const OLD_OAUTH_ID = 'f3c66b45-09a6-477a-97e7-04223c27e0ca';

function repairConfig(file, options = {}) {
  const env = options.env || {};
  const strict = options.strict === true;
  if (!fs.existsSync(file)) {
    if (strict) throw new Error('Wrangler JSON/JSONC configuration not found');
    return false;
  }
  const parsed = ts.parseConfigFileTextToJson(file, fs.readFileSync(file, 'utf8'));
  if (parsed.error) throw new Error('Invalid Wrangler JSONC: ' + ts.flattenDiagnosticMessageText(parsed.error.messageText, ' '));
  const config = parsed.config;
  if (!config || typeof config !== 'object' || Array.isArray(config)) throw new Error('Expected Wrangler configuration object');
  const account = config.account_id || env.CLOUDFLARE_ACCOUNT_ID || env.CF_ACCOUNT_ID;
  if (account && account !== ACCOUNT) throw new Error('Cloudflare account differs from the production D1 account; refusing to rebind DB.');
  let changed = false;
  let hasMain = false;
  for (const scope of [config, config.env?.production].filter(Boolean)) {
    if (scope.account_id && scope.account_id !== ACCOUNT) throw new Error('Different production account; refusing to rebind DB.');
    if (!Array.isArray(scope.d1_databases)) continue;
    const remaining = scope.d1_databases.filter(db => db?.binding !== 'IUMRAH_MCP_OAUTH_DB');
    if (remaining.length !== scope.d1_databases.length) {
      scope.d1_databases = remaining;
      changed = true;
    }
    const main = remaining.filter(db => db?.binding === 'DB');
    if (main.length > 1) throw new Error('Duplicate DB bindings; refusing to guess.');
    for (const db of main) {
      hasMain = true;
      if (db.database_name && db.database_name !== 'iumrah-web-db') {
        if (!UUID.test(db.database_id || '') || db.database_id === OLD_OAUTH_ID) throw new Error('Unexpected DB name without a valid existing UUID; refusing to rebind.');
        continue;
      }
      if (db.database_id === OLD_OAUTH_ID) throw new Error('Application DB points to the old MCP database; refusing to merge them.');
      if (!UUID.test(db.database_id || '')) {
        const id = env.IUMRAH_WEB_D1_ID || MAIN_ID;
        if (!UUID.test(id) || id === OLD_OAUTH_ID) throw new Error('Invalid IUMRAH_WEB_D1_ID.');
        db.database_id = id;
        if (!db.database_name) db.database_name = 'iumrah-web-db';
        changed = true;
      }
    }
  }
  if (strict && !hasMain) throw new Error('Application DB binding is missing; refusing to provision a replacement.');
  if (changed) fs.writeFileSync(file, JSON.stringify(config, null, 2) + '\n', 'utf8');
  return changed;
}

if (require.main === module) {
  const root = path.resolve(__dirname, '..');
  const file = ['wrangler.jsonc', 'wrangler.json'].map(name => path.join(root, name)).find(candidate => fs.existsSync(candidate));
  const env = process.env;
  const strict = process.argv.includes('--require-resolved') || env.WORKERS_CI === '1' || Boolean(env.CLOUDFLARE_API_TOKEN || env.CF_API_TOKEN);
  try {
    const changed = repairConfig(file || path.join(root, 'wrangler.jsonc'), { env, strict });
    console.log(`[iumrah] MCP suspended. Application D1: ${changed ? 'configuration updated' : 'no changes needed'}. No database was created.`);
  } catch (error) {
    console.error(`[iumrah] ${error.message}`);
    process.exitCode = 1;
  }
}
module.exports = { repairConfig };
