import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import {validateHandoff,prepare} from './prepare.mjs';
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function fixture(t){
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'unified-fixture-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const source=path.join(root,'source'), web=path.join(root,'web');
  fs.mkdirSync(path.join(source,'build'),{recursive:true});fs.mkdirSync(path.join(web,'.open-next/assets/_next/static'),{recursive:true});
  const files={'index.js':Buffer.from('export default {};'),'index.wasm':Buffer.from([0,97,115,109,1,0,0,0,0])};
  for(const [name,b] of Object.entries(files))fs.writeFileSync(path.join(source,'build',name),b);
  const config=JSON.stringify({name:'kepler-backend-preview',main:'build/index.js',compatibility_date:'2026-07-08',workers_dev:true,preview_urls:false,routes:[],triggers:{crons:[]},build:{command:'worker-build --release'}});
  fs.writeFileSync(path.join(source,'wrangler.json'),config);fs.writeFileSync(path.join(source,'STAGE'),'06\n');fs.writeFileSync(path.join(web,'.open-next/worker.js'),'export default {};');
  const record={revision:'a'.repeat(40),stage:'06',config_sha256:hash(config),lock_sha256:'b'.repeat(64),files:Object.fromEntries(Object.entries(files).map(([n,b])=>[n,{bytes:b.length,sha256:hash(b)}]))};
  fs.writeFileSync(path.join(source,'kepler-release.json'),JSON.stringify(record));return {source,web,record};
}
test('verify exact file inventory and create no-route no-cron local config',t=>{
 const {source,web,record}=fixture(t);assert.deepEqual(validateHandoff(source),record);const c=prepare(web,source);
 assert.equal(c.workers_dev,false);assert.deepEqual(c.routes,[]);assert.deepEqual(c.triggers.crons,[]);assert.equal(c.services,undefined);assert(c.d1_databases.every(d=>d.remote===false));
 assert.throws(()=>prepare(web,source),/Existing review directory/);
});
test('tampered or unexpected module rejected',t=>{
 const {source}=fixture(t);fs.writeFileSync(path.join(source,'build/index.js'),'tampered');assert.throws(()=>validateHandoff(source),/inventory mismatch/);
});
test('production config cannot be passed off as preview even with matching digest',t=>{
 const {source,record}=fixture(t);const cfg=JSON.parse(fs.readFileSync(path.join(source,'wrangler.json')));cfg.name='iumrah-backend';const bytes=JSON.stringify(cfg);fs.writeFileSync(path.join(source,'wrangler.json'),bytes);record.config_sha256=hash(bytes);fs.writeFileSync(path.join(source,'kepler-release.json'),JSON.stringify(record));assert.throws(()=>validateHandoff(source),/exact reviewed preview config/);
});
