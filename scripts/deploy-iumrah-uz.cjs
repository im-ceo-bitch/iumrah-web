// Compatibility entry point; both production domains always deploy together.
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const result=spawnSync(process.execPath,[path.join(__dirname,'deploy-production.cjs')],{stdio:'inherit'});
if(result.error) console.error(result.error.message);
process.exit(result.status??1);
