// One-time restoration of deployment files. No workflow, UI or database changes.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');

const SOURCE = 'ee34287b4403ac6443fd653d5886935063ccc37d';
const FILES = [
  ".npmrc",
  "scripts/deploy-iumrah-uz.cjs",
  "scripts/iumrah-uz-edge.mjs",
  "scripts/repair-cloudflare-oauth-d1.cjs",
  "scripts/test-cloudflare-oauth-d1.cjs",
  "scripts/test-iumrah-uz-edge.mjs",
  "wrangler.uz.jsonc",
  "wrangler.jsonc",
  "open-next.config.ts",
  "package-lock.json",
  "package.json"
];
const git = (args, options = {}) => execFileSync('git', args, { maxBuffer: 32 * 1024 * 1024, ...options });
const root = git(['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
process.chdir(root);
// The installer has checked out only two commits; fetch the verified historical commit explicitly.
try { git(['cat-file', '-e', `${SOURCE}^{commit}`], { stdio: 'ignore' }); }
catch { git(['fetch', '--no-tags', '--depth=1', 'origin', SOURCE], { stdio: 'inherit' }); }
assert.equal(git(['rev-parse', `${SOURCE}^{commit}`], { encoding: 'utf8' }).trim(), SOURCE);

// Read and validate every blob before writing anything. Only these named deployment files are restored.
const blobs = new Map(FILES.map(file => [file, git(['show', `${SOURCE}:${file}`])]));
for (const [file, data] of blobs) assert(data.length > 0, `Empty historical file: ${file}`);
const oldPackage = JSON.parse(blobs.get('package.json').toString('utf8'));
const oldLock = JSON.parse(blobs.get('package-lock.json').toString('utf8'));
assert.equal(oldPackage.name, 'iumrah-web');
assert.equal(oldLock.name, 'iumrah-web');
assert(typeof oldPackage.scripts?.deploy === 'string' && oldPackage.scripts.deploy.length > 0, 'Missing historical deploy script');
assert(typeof oldPackage.scripts?.lint === 'string' && !oldPackage.scripts.lint.includes('restore-pre-rollback-deploy'), 'Invalid historical lint script');
const currentPackage = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const needsInstall = !fs.readFileSync('package-lock.json').equals(blobs.get('package-lock.json')) ||
  JSON.stringify(currentPackage.dependencies) !== JSON.stringify(oldPackage.dependencies) ||
  JSON.stringify(currentPackage.devDependencies) !== JSON.stringify(oldPackage.devDependencies) ||
  JSON.stringify(currentPackage.overrides) !== JSON.stringify(oldPackage.overrides) ||
  !fs.readFileSync('.npmrc').equals(blobs.get('.npmrc'));

for (const [file, data] of blobs) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
  assert(fs.readFileSync(file).equals(data), `Write verification failed: ${file}`);
  console.log(`Restored exact historical blob: ${file}`);
}
// npm ci initially ran with the old rollback manifest. Reinstall if the restored toolchain differs.
// package.json is now the real historical manifest, so this cannot recurse into the repair.
if (needsInstall) execFileSync('npm', ['ci'], { stdio: 'inherit' });
for (const [file, data] of blobs) assert(fs.readFileSync(file).equals(data), `Historical file changed unexpectedly: ${file}`);
console.log(`Verified ${FILES.length} deployment files against ${SOURCE}. UI and workflows untouched.`);
