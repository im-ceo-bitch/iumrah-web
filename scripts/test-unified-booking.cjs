const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
function load(file, stubs = {}) {
 const source = fs.readFileSync(file, 'utf8');
 const result = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS }, reportDiagnostics: true });
 assert.equal(result.diagnostics.filter(d => d.category === ts.DiagnosticCategory.Error).length, 0, file);
 const loadedModule = { exports: {} };
 new Function('require','module','exports', result.outputText)(name => { if (name in stubs) return stubs[name]; if (name === '@/lib/booking-created-experience') return load('lib/booking-created-experience.ts'); throw new Error('Unexpected import '+name); }, loadedModule, loadedModule.exports);
 return loadedModule.exports;
}
function storage(){const map=new Map();return { getItem:k=>map.get(k)??null, setItem:(k,v)=>map.set(k,v), removeItem:k=>map.delete(k), map };}
const json=(body,status=200)=>Response.json(body,{status});
(async()=>{
 const { routeUz }=await import('./iumrah-uz-routing.mjs');
 const proof='A'.repeat(32), id='IUM-2026-ABCDEFG';
 for(const host of ['iumrah.uz','iumrah.app','iumrah.us']) {
  let calls=0;
  const env={IUMRAH_BACKEND:{fetch:async r=>{calls++;const path=new URL(r.url).pathname;
   if(path==='/api/bookings') {assert.equal(r.method,'POST');assert.equal((await r.json()).quoteProof,'server-proof');}
   if(path==='/api/catalog/hotels/client/trips') assert.equal(r.headers.get('authorization'),'Bearer '+proof);
   if(path.endsWith('/'+id)){assert.equal(r.headers.get('x-booking-token'),proof);assert.equal(r.headers.get('authorization'),null);}
   return json({ok:true});}}};
  const local=async()=>json({local:true}); const req=(p,init)=>new Request('https://'+host+p,init);
  assert.equal((await routeUz(req('/api/bookings',{method:'POST',body:JSON.stringify({quoteProof:'server-proof'})}),env,{},local)).headers.get('cache-control'),'private, no-store');
  await routeUz(req('/api/catalog/hotels/client/trips',{headers:{cookie:'iumrah_account_session='+proof}}),env,{},local);
  await routeUz(req('/api/catalog/hotels/client/trips/'+id,{headers:{cookie:'iumrah_account_session='+proof,'x-booking-token':proof}}),env,{},local);
  assert.equal((await routeUz(req('/api/bookings',{method:'POST',body:'{}',headers:{origin:'https://other.example'}}),env,{},local)).status,403);
  assert.equal((await routeUz(req('/api/bookings'),{}, {},local)).status,503);
  assert.deepEqual(await (await routeUz(req('/api/account/otp/login/email/start',{method:'POST',body:'{}'}),env,{},local)).json(),{local:true});
  assert.equal(calls,3);
 }
 const { reconcileStoredBooking,loadBooking,loadBookings,saveBooking,guestRequestID,validGuestContact,fetchCuratedRecommendations }=load('lib/web-package.ts');
 global.window={sessionStorage:storage(),localStorage:storage()};
 const pending={id,accessToken:proof,createdAt:'2026-11-14',draft:{},generatorTrace:{quoteId:'server-1'},pendingQuoteProof:'signed',pendingIdentitySync:true,pendingContact:{channel:'email',verificationToken:'private-proof',locale:'en',destination:'a•••@example.com',expiresAt:new Date(Date.now()+60000).toISOString()}};
 saveBooking(pending); assert.ok(![...window.localStorage.map.values()].join('').includes('private-proof'));assert.equal(loadBooking().pendingContact.verificationToken,'private-proof');
 const calls=[];let linkStatus=200;let sessionID='00000016';let syncStatus=200;
 global.fetch=async (url,init)=>{calls.push(url);if(url.includes('/quote/commit/')){assert.equal(JSON.parse(init.body).quoteProof,'signed');return json({ok:true});}if(url==='/api/account/session')return json({account:{iumrahID:sessionID}});if(url==='/api/account/link-booking')return json({pilgrimID:'00000016'},linkStatus);if(url.endsWith('/sync'))return json({trip:{bookingNumber:42,pilgrimID:'00000016',status:'availability_check',createdAt:'2026-11-14T12:00:00Z',availabilityStartedAt:'2026-11-14T12:02:00Z',availabilityDeadlineAt:'2026-11-14T18:02:00Z'}},syncStatus);if(url.endsWith('/verified-email'))return json({ok:true});throw Error('Unexpected '+url);};
 let result=await reconcileStoredBooking(pending,true);assert.equal(result.syncOk,true);assert.equal(result.booking.bookingNumber,42);assert.equal(result.booking.pendingContact,undefined);assert.deepEqual(result.booking.verifiedNotificationContact,{channel:'email',destination:'a•••@example.com'});assert.equal(result.booking.availabilityStartedAt,'2026-11-14T12:02:00Z');assert.equal(result.booking.linkedAccountID,'00000016');assert.deepEqual(calls,['/api/package/quote/commit/'+id,'/api/account/session','/api/account/link-booking','/api/catalog/hotels/client/trips/'+id+'/sync','/api/package/booking/'+id+'/verified-email']);
 calls.length=0;linkStatus=503;result=await reconcileStoredBooking(pending,true);assert.equal(result.syncOk,false);assert.equal(result.booking.pendingAccountLink,'00000016');assert.ok(!calls.some(x=>x.endsWith('/sync')));
 calls.length=0;sessionID='00000099';result=await reconcileStoredBooking(result.booking,true);assert.equal(result.syncOk,false);assert.ok(!calls.includes('/api/account/link-booking'));
 calls.length=0;sessionID='00000016';linkStatus=200;result=await reconcileStoredBooking(result.booking,true);assert.equal(result.syncOk,true);assert.ok(!calls.includes('/api/bookings'));
 calls.length=0;global.fetch=async url=>{calls.push(url);if(url.endsWith('/sync'))return json({trip:{bookingNumber:42,pilgrimID:'00000016'}});throw Error(url);};
 result=await reconcileStoredBooking({...pending,pendingQuoteProof:undefined,pendingContact:{...pending.pendingContact,expiresAt:'2020-01-01'}});assert.equal(result.syncOk,false);assert.equal(result.booking.contactVerificationPending,true);assert.equal(result.booking.pendingContact,undefined);assert.ok(!calls.some(x=>x.includes('verified-email')));
 calls.length=0;result=await reconcileStoredBooking({...pending,guestCheckout:true,pendingQuoteProof:undefined,pendingContact:undefined,contactVerificationPending:false,pendingAccountLink:'00000016'},true);assert.equal(result.syncOk,true);assert.equal(result.booking.pendingAccountLink,undefined);assert.deepEqual(calls,['/api/catalog/hotels/client/trips/'+id+'/sync']);
 assert.equal(validGuestContact('A','B','901234567','x@example.com'),true);assert.equal(validGuestContact('A','B','901234567','bad'),false);assert.equal(guestRequestID('q1'),guestRequestID('q1'));assert.notEqual(guestRequestID('q1'),guestRequestID('q2'));
 saveBooking({...result.booking,id:'IUM-2026-BCDEFGH'});assert.equal(loadBookings().length,2);assert.equal(loadBookings()[0].id,'IUM-2026-BCDEFGH');
 global.fetch=async()=>json({ok:true,recommendations:[{id:'hub:foo',nonstop:true,catalogSource:'flight_hub'},{id:'curated-1',nonstop:true},{id:'curated-2',nonstop:false}]});assert.deepEqual((await fetchCuratedRecommendations('TAS')).map(x=>x.id),['curated-1']);
 // The real compiler error concerned the object transport accepted by server builders.
 const webPackage=load('lib/web-package.ts');
 const transportCalls=[];
 global.fetch=async()=>{throw Error('Service binding must not fall back to global fetch');};
 const target=load('lib/storefront-backend-target.ts',{'@opennextjs/cloudflare':{getCloudflareContext:()=>({env:{IUMRAH_BACKEND:{fetch:async request=>{
  const url=new URL(request.url);assert.equal(url.origin,'https://iumrah-backend.internal');transportCalls.push(url.pathname);
  if(url.pathname.endsWith('/recommendations'))return json({ok:true,recommendations:[]});
  if(url.pathname.endsWith('/flights'))return json({ok:true,options:[]});
  if(url.pathname.endsWith('/primary-hotel'))return json({ok:true,hotelId:'h1'});
  if(url.pathname.endsWith('/room-categories'))return json({ok:true,categories:[{id:'r1',maxGuests:2}]});
  if(url.pathname.endsWith('/hotels/h1'))return json({ok:true,hotel:{id:'h1'}});
  if(url.pathname.endsWith('/hotels'))return json({ok:true,hotels:[]});
  if(url.pathname.endsWith('/quote')){assert.equal(request.method,'POST');assert.ok(await request.json());return json({ok:true,quote:{id:'q1'}});}
  throw Error('Unexpected binding path '+url.pathname);
 }}}})}}).storefrontBackendTarget();
 await webPackage.fetchPublishedOneWayFlightOptions('TAS',target);
 await webPackage.resolveHotelForTier('standard','Makkah',{adults:2,children:0,rooms:1},target);
 await webPackage.fetchHotelsByCity('Makkah',target);
 await webPackage.requestPackageQuote({tier:'standard',travelers:{adults:2,children:0,infants:0,rooms:1},stay:{makkahNights:7,madinahNights:0},journey:{providerItineraryId:'p1',outbound:{origin:'TAS',destination:'JED',departure_at:'2026-12-01'},inbound:{origin:'JED',destination:'TAS',departure_at:'2026-12-08'}},makkahHotelId:'h1',makkahRoomId:'r1'},target);
 assert.equal(transportCalls.length,7);
 global.fetch=async url=>{assert.equal(url.startsWith('https://example.test/'),true);return json({ok:true,recommendations:[]});};
 await webPackage.fetchCuratedRecommendations('TAS','https://example.test');
 console.log('PASS: typed service binding transport, hotel catalogue, flight catalogue and quote POST; legacy string origin');
 const otp=load('app/api/account/otp/[mode]/[channel]/[stage]/route.ts',{'next/server':{NextResponse:{json:(data,init)=>{const res=json(data,init?.status);res.cookies={set:(...args)=>{res.setCookie=args;}};return res;}}},'@/lib/iumrah-account':{IUMRAH_ACCOUNT_COOKIE:'iumrah_account_session',accountCookieOptions:()=>({httpOnly:true}),normalizedAccount:v=>v,jsonPayload:r=>r.json(),accountUpstream:async(path)=>{assert.equal(path,'/api/package/client/account/login/email/confirm');return json({account:{iumrahID:'00000016'},session:{token:proof}});}}});
 const resp=await otp.POST(new Request('https://iumrah.uz/api/account/otp/login/email/confirm',{method:'POST',body:'{}'}),{params:Promise.resolve({mode:'login',channel:'email',stage:'confirm'})});assert.deepEqual(await resp.json(),{ok:true,account:{iumrahID:'00000016'}});assert.equal(resp.setCookie[1],proof);assert.equal(resp.setCookie[2].httpOnly,true);
 assert.equal((await otp.POST(new Request('https://iumrah.uz/'),{params:Promise.resolve({mode:'bad',channel:'email',stage:'confirm'})})).status,404);
 console.log('PASS: both hosts, booking routing and auth isolation, quote commit, account link and retry, guest proof expiry and storage, observed inventory exclusion, OTP cookie');
})().catch(error=>{console.error(error);process.exitCode=1;});
