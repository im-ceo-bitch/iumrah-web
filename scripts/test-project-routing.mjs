import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { projectMedia } from '../project-site/media.mjs';
import { marketEvidence, marketSources, formatNumber } from '../project-site/market-data.mjs';
import { marketCopy } from '../project-site/market-copy.mjs';
import { routeUz } from './iumrah-uz-routing.mjs';
import { routeRequest } from './iumrah-routing.mjs';
import { PROJECT_HOST } from '../project-site/router.mjs';
assert.deepEqual(marketEvidence.international.actual.map(({year,value})=>[year,value]),[[2023,13.56],[2024,16.92],[2025,18.03]]);
assert.deepEqual(marketEvidence.international.target,{year:2030,value:30});
assert.equal(marketEvidence.uzbekistan.pilgrims.lowerBound,800000);
assert.equal(marketEvidence.uzbekistan.pilgrims.year,2024);
assert.equal(marketEvidence.uzbekistan.licensedOrganizers.count,14);
assert.equal(marketEvidence.uzbekistan.licensedOrganizers.asOf,'2026-12-03');
assert.equal(marketEvidence.uzbekistan.tourismTravel.count,366251);
for(const source of Object.values(marketSources)) assert.equal(new URL(source.url).protocol,'https:');
for(const locale of ['en','ru','ar']) {
  assert.deepEqual(Object.keys(marketCopy[locale]),Object.keys(marketCopy.en));
  assert.equal(marketCopy[locale].challenges.length,3);
  assert.equal(marketCopy[locale].channels.length,3);
  assert.equal(marketCopy[locale].stages.length,3);
}
const commit='2'.repeat(40);
const env={IUMRAH_WEB_RELEASE:commit,IUMRAH_BACKEND:{fetch:async()=>{throw Error('Project must never call the booking backend');}},ASSETS:{fetch:async request=>{const pathname=new URL(request.url).pathname;assert.equal(request.headers.has('cookie'),false);assert.equal(request.headers.has('authorization'),false);
  if(pathname===`/iumrah-release-${commit}.json`)return Response.json({commit,target:'iumrah.uz'});
  const media=Object.values(projectMedia).find(value=>value.path===pathname);
  assert(media,'Asset must come from the project media allowlist');
  return new Response(request.method==='HEAD'?null:await readFile(new URL('../public'+media.path,import.meta.url)),{headers:{'content-type':media.type}});}}};
const never=()=>{throw Error('Project must never invoke the booking frontend');};
for(const route of [routeUz,routeRequest]){
  const visit=(p,init)=>route(new Request(`https://${PROJECT_HOST}${p}`,init),env,{},never);
  for(const [p,lang,dir] of [['/','en','ltr'],['/ru','ru','ltr'],['/ar','ar','rtl']]){
    const response=await visit(p);assert.equal(response.status,200);assert.equal(response.headers.get('x-iumrah-site'),'project');assert.equal(response.headers.get('x-iumrah-release'),commit);assert.equal(response.headers.has('set-cookie'),false);assert.match(response.headers.get('content-security-policy'),/frame-ancestors 'none'/);assert.match(response.headers.get('content-security-policy'),/connect-src 'none'/);assert.equal(response.headers.get('x-frame-options'),'DENY');const html=await response.text();assert(html.includes(`<html lang="${lang}" dir="${dir}">`));assert(html.includes('data-iumrah-site="project"'));assert(html.includes('https://iumrah.app/'));assert(!html.includes('/api/booking'));assert(html.includes('https://iumrahproject.com'));assert(html.includes('/project-assets/site.js'));
    for(const id of ['main','challenge','overview','pilgrims','package-demo','agencies','agency-demo','market','positioning','rollout','economics','technology','readiness','founder','development-value','contact','platforms']) assert(html.includes(`id="${id}"`),id);
    for(const match of html.matchAll(/href="(?:\/|\/ru|\/ar)?#([^"]+)"/g)) assert(html.includes(`id="${match[1]}"`),`Broken local anchor: ${match[1]}`);
    const chartRows=[...html.matchAll(/data-market-kind="(actual|target)"/g)].map(m=>m[1]);assert.deepEqual(chartRows,['actual','actual','actual','target']);
    for(const value of [13.56,16.92,18.03,30]) assert(html.includes(`max="30" value="${value}"`));
    for(const {url} of Object.values(marketSources)) assert(html.includes(`href="${url}"`),url);
    assert(html.includes(marketCopy[lang].chartNote));
    assert(html.includes('data-market-stat="uz-pilgrims"') && html.includes(formatNumber(lang,800000)));
    assert(html.includes('data-market-stat="uz-agencies"') && html.includes('>14</strong>'));
    assert(html.includes(formatNumber(lang,366251)));assert(!html.includes('{tourism}'));
    assert(html.includes(marketCopy[lang].rolloutNote));assert(html.includes(marketCopy[lang].compliance));
    assert(html.includes('property="og:image"'));assert(html.includes(`rel="canonical" href="https://iumrahproject.com${p}"`));
    assert(html.includes('data-finance-demo'));assert(html.includes('data-finance-value="operatingResult"'));assert(html.includes('data-finance-meter'));assert(html.includes('data-agency-demo'));assert(html.includes('data-agency-value="netSavings"'));assert(html.includes('data-agency-meter'));assert(html.includes('data-package-demo'));assert(html.includes('data-package-value="total"'));assert(html.includes('data-package-meter'));assert(html.includes('class="architecture panel"'));assert(html.includes('data-carousel'));assert(html.includes('class="mobile-nav disclosure"'));assert(html.includes('https://apps.apple.com/'));assert(html.includes('https://play.google.com/'));
    assert(!/<(?:form|iframe)\b|on(?:click|load)=|<script(?![^>]*src=)/i.test(html));
  }
  assert.equal((await visit('/en?from=demo')).headers.get('location'),'https://iumrahproject.com/?from=demo');
  assert.equal((await visit('/ar/')).headers.get('location'),'https://iumrahproject.com/ar');
  assert.match((await visit('/project-assets/site.css')).headers.get('content-type'),/^text\/css/);
  assert.match((await visit('/project-assets/site.js')).headers.get('content-type'),/^text\/javascript/);
  for(const [path, media] of Object.entries(projectMedia)){
    const response=await visit(path,{headers:{cookie:'secret',authorization:'Bearer secret'}});
    assert.equal(response.status,200,path);assert.equal(response.headers.get('content-type'),media.type);
    assert((await response.arrayBuffer()).byteLength>100);
    assert.equal((await visit(path,{method:'HEAD'})).body,null);
  }
  assert.equal((await visit('/iumrah-logo-brand-black.png')).status,404);
  const broken=await route(new Request(`https://${PROJECT_HOST}/project-assets/wordmark.png`),{...env,ASSETS:{fetch:async()=>new Response('<html>',{headers:{'content-type':'text/html'}})}},{},never);
  assert.equal(broken.status,404);
  assert.match(await (await visit('/sitemap.xml')).text(),/https:\/\/iumrahproject.com\/ar/);
  assert.match(await (await visit('/robots.txt')).text(),/Sitemap: https:\/\/iumrahproject.com\/sitemap.xml/);
  for(const pathname of ['/booking','/account','/flights','/hotels','/api/bookings','/api/package/health','/api/mcp','/oauth','/discovery-data/hotels','/package-engine-system-demo.html','/ru/umrah/old'])assert.equal((await visit(pathname)).status,410,pathname);
  for(const pathname of ['/unknown','/project-assets/unknown.js','/_next/old.html','/private-investor/model.mjs','/investor-model.html'])assert.equal((await visit(pathname)).status,404,pathname);
  for(const pathname of ['/api%2fbookings','/%252fapi/bookings','//host/path'])assert.equal((await visit(pathname)).status,400,pathname);
  for(const method of ['POST','PUT','DELETE','OPTIONS'])assert.equal((await visit('/api/bookings',{method})).status,405);
  assert.equal((await visit('/',{method:'HEAD'})).body,null);
  const release=await visit(`/iumrah-release-${commit}.json`,{headers:{cookie:'old-session=secret',authorization:'Bearer secret'}});assert.deepEqual(await release.json(),{commit,target:'iumrah.uz'});
  for(const host of ['iumrah.app','iumrah.uz','iumrah.us']){
    for(const asset of ['/project-assets/site.css','/project-assets/site.js',...Object.keys(projectMedia)]){const req=new Request(`https://${host}${asset}`);assert.equal((await route(req,env,{},never)).status,404);}
    const front=await route(new Request(`https://${host}/`),env,{},req=>Promise.resolve(new Response(`platform ${new URL(req.url).hostname}`)));assert.equal(await front.text(),`platform ${host}`);assert.equal(front.headers.has('x-iumrah-site'),false);
    for(const path of ['/iumrah-logo-brand-black.png','/iumrah/brand-mark.png','/_next/static/chunks/test.js','/store-logos/apple.png','/vendor/test.js']){
      const req=new Request(`https://${host}${path}`);const data=await route(req,{...env,ASSETS:{fetch:async request=>{assert.equal(request.url,req.url);return new Response('unchanged platform asset',{headers:{'content-type':'application/octet-stream','cache-control':'public, max-age=3600'}});}}},{},never);assert.equal(await data.text(),'unchanged platform asset');assert.equal(data.headers.get('cache-control'),'public, max-age=3600');
    }
    const miss=await route(new Request(`https://${host}/iumrah/unknown`),{...env,ASSETS:{fetch:async()=>new Response(null,{status:404})}},{},()=>new Response('Next fallback'));assert.equal(await miss.text(),'Next fallback');
    const demo=await route(new Request(`https://${host}/package-engine-system-demo.html`),{...env,ASSETS:{fetch:async request=>{assert.equal(new URL(request.url).hostname,host);return new Response('existing public demo',{headers:{'content-type':'text/html'}});}}},{},never);assert.equal(await demo.text(),'existing public demo');
  }
}
console.log('PASS: independent project host EN/RU/AR, legacy pages retired, no booking/API/backend exposure, platform hosts preserved');
