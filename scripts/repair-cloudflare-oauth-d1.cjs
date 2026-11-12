/* Repair the exact missing D1 binding reported by Cloudflare (10181).
 * Run before OpenNext reads Wrangler configuration. No remote API calls,
 * no credential changes, and no changes to the application's DB binding.
 */
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const INVALID_ID = 'f3c66b45-09a6-477a-97e7-04223c27e0ca';
const OAUTH_BINDING = 'IUMRAH_MCP_OAUTH_DB';
const OAUTH_DB_NAME = 'iumrah-mcp-oauth';

function repairConfig(file) {
  if (!fs.existsSync(file)) return false;
  const original = fs.readFileSync(file, 'utf8');
  const parsed = ts.parseConfigFileTextToJson(file, original);
  if (parsed.error) {
    throw new Error(`Invalid Wrangler JSONC: ${ts.flattenDiagnosticMessageText(parsed.error.messageText, ' ')}`);
  }
  const config = parsed.config;
  if (!config || typeof config !== 'object' || Array.isArray(config)) {
    throw new Error('Wrangler configuration must be a JSON object');
  }
  let changed = false;
  // Wrangler bindings are non-inheritable; handle explicit named environments too.
  for (const scope of [config, ...Object.values(config.env || {})]) {
    if (!scope || !Array.isArray(scope.d1_databases)) continue;
    for (const db of scope.d1_databases) {
      if (!db || db.binding !== OAUTH_BINDING || db.database_id !== INVALID_ID) continue;
      // Omitting database_id enables Wrangler's resource auto-provisioning.
      // Keep the database isolated from customer records and booking data.
      delete db.database_id;
      if (db.preview_database_id === INVALID_ID) delete db.preview_database_id;
      if (!db.database_name) db.database_name = OAUTH_DB_NAME;
      changed = true;
    }
  }
  if (changed) {
    fs.writeFileSync(file, `${JSON.stringify(config, null, 2)}\n`, 'utf8');
  }
  return changed;
}

if (require.main === module) {
  const root = path.resolve(__dirname, '..');
  const file = ['wrangler.jsonc', 'wrangler.json'].map(name => path.join(root, name)).find(candidate => fs.existsSync(candidate));
  if (file && repairConfig(file)) {
    console.log('[iumrah] Removed obsolete MCP OAuth D1 ID; Wrangler will auto-provision the isolated binding.');
  } else {
    console.log('[iumrah] No obsolete OAuth D1 binding to repair.');
  }
}
module.exports = { repairConfig };
