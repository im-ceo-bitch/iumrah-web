// Run AFTER OpenNext build + Wrangler dry-run, e.g.
// node scripts/test-project-production.mjs /tmp/iumrah-project-worker
// Actual Workers runtime and static asset service; no external calls, deploy, or secrets.
import assert from 'node:assert/strict';
import {readdir,readFile,writeFile,unlink} from 'node:fs/promises';
import {resolve,join,relative} from 'node:path';
import {Miniflare} from 'miniflare';
import {projectMedia} from '../project-site/media.mjs';

const bundle=resolve(process.argv[2]??'/tmp/iumrah-project-worker');
const assets=resolve('.open-next/assets');
const config=JSON.parse(await readFile('wrangler.uz.jsonc','utf8'));
assert.equal(config.assets.run_worker_first,true,'Shared static assets must not bypass domain routing');
const project='https://iumrahproject.com';
const hosts=['https://iumrah.app','https://iumrah.uz'];
const release='8'.repeat(40),marker='iumrah-release-'+release+'.json';
const markerFile=join(assets,marker);
await writeFile(markerFile,JSON.stringify({commit:release,target:'iumrah.uz'}),{flag:'wx'});
let backendCalls=0,mf;
try{
 mf=new Miniflare({
   modulesRoot:bundle,modules:[{type:'ESModule',path:join(bundle,'iumrah-uz-worker.js')}],
   compatibilityDate:config.compatibility_date,compatibilityFlags:config.compatibility_flags,
   bindings:{IUMRAH_WEB_RELEASE:release},
   assets:{directory:assets,binding:'ASSETS',routerConfig:{has_user_worker:true,invoke_user_worker_ahead_of_assets:true}},
   serviceBindings:{IUMRAH_BACKEND:()=>{backendCalls++;return Response.json({ok:false,error:'LOCAL_TEST_NO_LIVE_BACKEND'},{status:503});}},
   outboundService:()=>new Response('External network disabled in production test',{status:503}),
 });
 const get=(origin,p,init)=>mf.dispatchFetch(origin+p,init);
 for(const [p,lang,dir] of [['/','en','ltr'],['/ru','ru','ltr'],['/ar','ar','rtl']]){
  const response=await get(project,p);assert.equal(response.status,200);
  const html=await response.text();assert(html.includes(`<html lang="${lang}" dir="${dir}">`));
  assert(html.includes(`rel="canonical" href="${project+p}"`));
  assert(html.includes('property="og:image"'));assert(html.includes('data-iumrah-site="project"'));
  assert.equal(response.headers.get('x-iumrah-release'),release);assert.equal(response.headers.get('set-cookie'),null);
  assert.match(response.headers.get('content-security-policy'),/connect-src 'none'/);
  assert.match(response.headers.get('content-security-policy'),/frame-ancestors 'none'/);
  assert.equal(response.headers.get('x-frame-options'),'DENY');
  assert.equal(response.headers.get('permissions-policy'),'camera=(), microphone=(), geolocation=()');
  assert.equal((await get(project,p,{method:'HEAD'})).body,null);
 }
 for(const [p,m] of Object.entries(projectMedia)){
  const response=await get(project,p);assert.equal(response.status,200,p);assert.equal(response.headers.get('content-type'),m.type,p);
  const served=Buffer.from(await response.arrayBuffer()),expected=await readFile(join(assets,m.path));
  assert.deepEqual(served,expected,p);
 }
 for(const p of ['/project-assets/site.js','/project-assets/site.css','/robots.txt','/sitemap.xml','/'+marker]){
  const r=await get(project,p);assert.equal(r.status,200,p);assert((await r.arrayBuffer()).byteLength>0);assert.equal(r.headers.get('x-iumrah-site'),'project');
 }
 const js=await (await get(project,'/project-assets/site.js')).text();new Function(js);
 for(const p of ['/booking','/flights','/api/package/health','/package-engine-system-demo.html','/discovery-data/hotels','/oauth/token']){
  const r=await get(project,p);assert.equal(r.status,410,p);assert.match(await r.text(),/name="robots" content="noindex"/);
 }
 for(const p of ['/private-investor/model.mjs','/investor-model.html','/project-assets/../../account','/api%252fbookings']){
  const r=await get(project,p);assert(r.status>=400,p);
 }
 const entries=await readdir(assets,{recursive:true,withFileTypes:true});
 const paths=entries.filter(e=>e.isFile()).map(e=>'/'+relative(assets,join(e.parentPath??e.path,e.name)).split('\\').join('/')).filter(p=>p!=='/'+marker);
 // Every deployed file is forbidden at its original path on the project host.
 for(const p of paths){
  const safePath=p.split('/').map(encodeURIComponent).join('/');
  const r=await get(project,safePath,{method:'HEAD'});assert([404,410].includes(r.status),`Project host exposes shared asset: ${p} HTTP ${r.status}`);
 }
 assert.equal(backendCalls,0,'Project must not query the booking backend');
 for(const host of hosts){
  const home=await get(host,'/');assert.equal(home.status,200,host);
  const html=await home.text();assert(!html.includes('data-iumrah-site="project"'));assert.match(html,/<html[ >]/);assert.equal(home.headers.get('x-iumrah-release'),release);
  for(const p of ['/project-assets/site.js','/project-assets/wordmark.png','/project-assets/founder-makkah.jpeg'])assert.equal((await get(host,p)).status,404,p);
  for(const p of ['/iumrah-logo-brand-black.png','/iumrah/configurator-trip-summary-kaaba.jpeg','/store-logos/apple.png','/'+marker]){
   const r=await get(host,p);assert.equal(r.status,200,`${host}${p}`);assert.deepEqual(Buffer.from(await r.arrayBuffer()),await readFile(join(assets,p)));
  }
  // Compare every actual booking asset with the raw Cloudflare asset binding.
  // This also covers the default extensionless HTML redirect behavior.
  const assetBinding=(await mf.getBindings()).ASSETS;
  for(const p of paths){
   const path=p.split('/').map(encodeURIComponent).join('/');
   const [direct,through]=await Promise.all([assetBinding.fetch(host+path,{method:'HEAD',redirect:'manual'}),get(host,path,{method:'HEAD',redirect:'manual'})]);
   assert.equal(through.status,direct.status,`Static asset changed on ${host}${p}`);
   assert.equal(through.headers.get('content-type'),direct.headers.get('content-type'),p);
   assert.equal(through.headers.get('location'),direct.headers.get('location'),p);
  }
  const chunk=paths.find(p=>p.startsWith('/_next/static/')&&p.endsWith('.js'));
  assert(chunk,'Built Next.js JS chunks are missing');
  const r=await get(host,chunk);assert.equal(r.status,200,chunk);assert.deepEqual(Buffer.from(await r.arrayBuffer()),await readFile(join(assets,chunk)));
  const native=await get(host,'/api/package/health');assert.equal(native.status,503);assert.equal((await native.json()).error,'LOCAL_TEST_NO_LIVE_BACKEND');
 }
 assert(backendCalls>=2);assert.equal((await get('https://foreign.example','/iumrah-logo-brand-black.png')).status,421);
 console.log(`PASS: compiled Worker, actual asset router, ${paths.length} shared asset paths isolated and compared on both booking hosts, aliases and bytes intact, real platform homepage SSR, mocked native API, SEO/security headers and private paths`);
}finally{if(mf)await mf.dispose();await unlink(markerFile);}
