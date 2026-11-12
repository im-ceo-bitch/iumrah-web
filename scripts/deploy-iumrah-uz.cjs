const { spawnSync } = require('node:child_process');
const path = require('node:path');
const expected = 'c773a3908d44d06095342849b9ef61f8';
const account = process.env.CLOUDFLARE_ACCOUNT_ID;
if (account && account !== expected) {
  console.error('[iumrah] This deploy is for iumrah.uz only. Cloudflare account does not match the .uz Worker. No deployment attempted.');
  process.exit(1);
}
const root = path.resolve(__dirname, '..');
const wrangler = path.join(root, 'node_modules', 'wrangler', 'bin', 'wrangler.js');
const result = spawnSync(process.execPath, [wrangler, 'deploy', '--config', 'wrangler.uz.jsonc'], { cwd: root, stdio: 'inherit' });
if (result.error) console.error(result.error.message);
process.exit(result.status ?? 1);
