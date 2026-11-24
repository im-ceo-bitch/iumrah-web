const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
function load(path, dependencies = {}) {
  const result = ts.transpileModule(fs.readFileSync(path, 'utf8'), { fileName:path, reportDiagnostics:true, compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022} });
  assert.equal(result.diagnostics.filter(d => d.category === ts.DiagnosticCategory.Error).length, 0, path);
  const mod = { exports:{} };
  new Function('module','exports','require',result.outputText)(mod,mod.exports,name => { assert.ok(name in dependencies, name); return dependencies[name]; });
  return mod.exports;
}
const contract = load('lib/account-trip-route.ts');
const id='IUM-2026-ABCDEFG', other='IUM-2026-HJKLMNP';
const params = s => new URLSearchParams(s);
const target = (parts,method='GET',query='') => contract.accountTripTarget(parts,method,params(query));
assert.equal(target([id]), `/api/catalog/hotels/client/trips/${id}`);
assert.equal(target([id,'checkout']), `/api/catalog/hotels/client/trips/${id}/checkout`);
assert.equal(target([id,'itinerary'],'GET','lang=uz-Cyrl'), `/api/package/booking/${id}/itinerary?lang=uz-Cyrl`);
assert.equal(target([id,'receipt'],'POST','method=visa'), `/api/catalog/hotels/client/trips/${id}/receipt?method=visa`);
assert.equal(target([id,'travelers','1'],'PUT'), `/api/catalog/hotels/client/trips/${id}/travelers/1`);
assert.equal(target([id,'travelers','2','passport'],'POST'), `/api/catalog/hotels/client/trips/${id}/travelers/2/passport`);
assert.equal(target([id,'media','document-abc-123']), `/api/catalog/hotels/client/trips/${id}/media/document-abc-123`);
for(const [parts,method,query] of [[[id,'checkout'],'POST',''],[[id,'../admin'],'GET',''],[[id,'media','../../secret'],'GET',''],[[id,'receipt'],'POST','method=https://evil.test'],[[id,'itinerary'],'GET','lang=../admin'],[[id,'travelers','1','passport'],'GET',''],[[id,'media','payment-qr'],'DELETE',''],[['../admin'],'GET',''],[[id,'sync'],'POST','']]) assert.equal(target(parts,method,query),null);
let calls=0;
const api = load('app/api/account/trip/[[...path]]/route.ts', {
  '@/lib/account-trip-route':contract,
  '@/lib/iumrah-account':{
    accountToken: req => req.headers.get('cookie') === 'iumrah_account_session=test' ? 'test' : '',
    accountAuthedUpstream: async (req,path,init) => {
      calls++;
      assert.equal(req.headers.get('cookie'),'iumrah_account_session=test');
      assert.equal(new Headers(init.headers).has('authorization'),false);
      assert.equal(new Headers(init.headers).has('x-booking-token'),false);
      if(path.includes(other))return Response.json({error:'BOOKING_ACCESS_DENIED'},{status:403});
      if(init.method==='PUT')assert.equal(Buffer.from(init.body).toString(),'{}');
      return Response.json({ok:true});
    }
  }
});
async function invoke(parts,method='GET',cookie=true,origin='https://iumrah.app',query=''){
  const headers = new Headers({'origin':origin,'authorization':'Bearer malicious','x-booking-token':'malicious'});
  if(cookie) headers.set('cookie','iumrah_account_session=test');
  return api[method](new Request(`https://iumrah.app/api/account/trip/${parts.join('/')}${query}`,{method,headers,body:method==='GET'?undefined:'{}'}),{params:Promise.resolve({path:parts})});
}
(async()=>{
  assert.equal((await invoke([id],'GET',false)).status,401);
  assert.equal((await invoke([id,'travelers','1'],'PUT',true,'https://evil.test')).status,403);
  assert.equal((await invoke([id,'sync'],'POST')).status,400);
  assert.equal(calls,0);
  const ok=await invoke([id]);assert.equal(ok.status,200);assert.match(ok.headers.get('cache-control'),/no-store/);
  assert.equal((await invoke([other])).status,403);
  assert.equal((await invoke([id,'travelers','1'],'PUT')).status,200);
  assert.equal(calls,3);
  const account=fs.readFileSync('components/account/AccountExperience.tsx','utf8');
  assert.ok(account.includes('<GuestBookingAccess />'));
  assert.ok(account.includes('canManage = false'));
  assert.ok(!account.slice(account.indexOf('export function PublicIdentityExperience')).includes('canManage />'));
  console.log('PASS: account trip route allowlist, cookie-only authentication, CSRF, owner-denial passthrough, no-store, guest access and public card separation (mock upstream)');
})().catch(error=>{console.error(error);process.exitCode=1;});
