import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const hash = b => crypto.createHash('sha256').update(b).digest('hex');
const cleanRel = p => typeof p==='string' && p.length>0 && !p.startsWith('/') && !p.includes('\\') && p.split('/').every(x=>x && !x.startsWith('.'));
function inventory(root, base=root) {
  const found={};
  for(const d of fs.readdirSync(root,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){
    const f=path.join(root,d.name), rel=path.relative(base,f).split(path.sep).join('/');
    assert(cleanRel(rel),'Unsafe artifact member '+rel);
    if(d.isDirectory()) Object.assign(found,inventory(f,base));
    else {assert(d.isFile() && !d.isSymbolicLink(),'Non-regular artifact '+rel); const b=fs.readFileSync(f);found[rel]={bytes:b.length,sha256:hash(b)};
      if(rel.endsWith('.wasm')) assert(b.length>8 && b.subarray(0,8).equals(Buffer.from([0,97,115,109,1,0,0,0])),'Invalid WASM '+rel);
    }
  } return found;
}
export function validateHandoff(source) {
  for(const name of ['build','kepler-release.json','wrangler.json','STAGE']){
    const f=path.join(source,name);
    assert(fs.existsSync(f)&&!fs.lstatSync(f).isSymbolicLink(),'Missing or unsafe handoff '+name);
  }
  const record=JSON.parse(fs.readFileSync(path.join(source,'kepler-release.json'),'utf8'));
  const configBytes=fs.readFileSync(path.join(source,'wrangler.json')), config=JSON.parse(configBytes);
  assert.equal(record.config_sha256,hash(configBytes),'Config hash mismatch');
  assert.deepEqual(config,{name:'kepler-backend-preview',main:'build/index.js',compatibility_date:'2026-07-08',workers_dev:true,preview_urls:false,routes:[],triggers:{crons:[]},build:{command:'worker-build --release'}},'Handoff is not the exact reviewed preview config');
  assert.equal(record.stage,fs.readFileSync(path.join(source,'STAGE'),'utf8').trim());
  assert.match(record.stage,/^(?:0[1-9]|1[0-2])$/);
  assert.match(record.revision,/^[a-f0-9]{40}$/);
  assert.match(record.lock_sha256,/^[a-f0-9]{64}$/);
  assert.deepEqual(inventory(path.join(source,'build')),record.files,'Artifact file inventory mismatch');
  assert(record.files['index.js']?.bytes>0);
  assert(Object.keys(record.files).some(p=>p.endsWith('.wasm')));
  return record;
}
export function prepare(root,source) {
  root=path.resolve(root);source=path.resolve(source);
  const record=validateHandoff(source);
  const target=path.join(root,'.unified-review');
  assert(!fs.existsSync(target),'Existing review directory; remove it explicitly before regenerating');
  assert(fs.existsSync(path.join(root,'.open-next','worker.js')),'Run the existing OpenNext build first');
  assert(fs.existsSync(path.join(root,'.open-next','assets','_next','static')),'Missing actual Next static build');
  assert(!fs.existsSync(path.join(root,'wrangler.unified-review.json')),'Existing generated config; review/delete it explicitly');
  fs.mkdirSync(target,{recursive:false});
  fs.cpSync(path.join(source,'build'),path.join(target,'backend'),{recursive:true,errorOnExist:true,force:false});
  const config={
    name:'kepler-unified-review',main:'scripts/unified-review/entry.mjs',
    compatibility_date:'2026-07-20',compatibility_flags:['nodejs_compat','global_fetch_strictly_public'],
    workers_dev:false,preview_urls:false,routes:[],triggers:{crons:[]},
    assets:{directory:'.open-next/assets',binding:'ASSETS',run_worker_first:true},
    // Local-only fixture IDs; never point a review build at remote production data.
    d1_databases:['BOOKINGS_DB','FLIGHTS_DB','HOTELS_DB'].map((binding,i)=>({binding,database_name:'local-unified-review-'+binding.toLowerCase(),database_id:'00000000-0000-4000-8000-00000000000'+(i+1),remote:false})),
  };
  fs.writeFileSync(path.join(root,'wrangler.unified-review.json'),JSON.stringify(config,null,2)+'\n',{flag:'wx'});
  fs.writeFileSync(path.join(target,'handoff.json'),JSON.stringify(record,null,2)+'\n',{flag:'wx'});
  console.log('LOCAL REVIEW ONLY: no production routes, cron, secrets or remote data. Rust revision '+record.revision);
  return config;
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  if(process.argv.length!==3) throw new Error('Usage: node scripts/unified-review/prepare.mjs <verified-kepler-handoff-directory>');
  prepare(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),process.argv[2]);
}
