/** Regression against iOS V7 BookingNuiteeRoomSelection and PackageEngine. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const ts=require('typescript');
function load(file){
 const src=fs.readFileSync(file,'utf8');
 const js=ts.transpileModule(src,{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const cjsModule={exports:{}};new Function('module','exports','require','fetch',js)(cjsModule,cjsModule.exports,()=>{throw Error('unexpected import')},global.fetch);return cjsModule.exports;
}
const lib=load('lib/nuitee/web-quote-contract.ts');
const rate={offerId:'offer-724',roomId:'room-123',roomName:'Family Room',mealPlan:'Breakfast',price:178.15,currency:'USD',refundable:false};
assert.equal(lib.validHotelOffer(rate),true);
assert.equal(lib.validHotelOffer({...rate,price:0}),false);
assert.equal(lib.validHotelOffer({...rate,currency:'EUR'}),false);
const a=lib.roomSelection({city:'makkah',hotelId:'lp98765',checkin:'2027-02-03',checkout:'2027-02-08',adults:2,children:[],rate});
const b=lib.roomSelection({city:'madinah',hotelId:'lp43210',checkin:'2027-02-01',checkout:'2027-02-03',adults:2,children:[],rate:{...rate,roomId:'room-b'}});
const stay={makkahCheckIn:'2027-02-03',makkahCheckOut:'2027-02-08',madinahCheckIn:'2027-02-01',madinahCheckOut:'2027-02-03'};
const expected={adults:2,children:0,infants:0,rooms:1,includeMadinah:true,stays:stay};
assert.deepEqual(Object.keys(a).sort(),['adults','checkin','checkout','children','city','hotelId','id','offerId','roomId'].sort());
assert.equal(lib.validateSupplierRooms([a,b],expected),true);
assert.equal(lib.validateSupplierRooms([a,a],expected),false);
assert.equal(lib.validateSupplierRooms([a],expected),false);
assert.equal(lib.validateSupplierRooms([a,{...b,checkout:'2027-02-04'}],expected),false);
assert.equal(lib.validateSupplierRooms([a,{...b,adults:3}],expected),false);
assert.equal(lib.validateSupplierRooms([a,{...b,offerId:''}],expected),false);
assert.equal(lib.validateSupplierRooms([a,{...b,children:[4]}],expected),false);
assert.throws(()=>lib.roomSelection({city:'makkah',hotelId:'lp98765',checkin:'2027-02-03',checkout:'2027-02-08',adults:2,children:[],rate:{...rate,offerId:''}}));
assert.throws(()=>lib.roomSelection({city:'makkah',hotelId:'lp98765',checkin:'2027-02-08',checkout:'2027-02-03',adults:2,children:[],rate}));
assert.match(fs.readFileSync('lib/web-package.ts','utf8'),/nuiteeRooms:\s*input\.nuiteeRooms/);
assert.match(fs.readFileSync('components/generator/FinalPackageStep.tsx','utf8'),/nuiteeRooms:\s*draft\.nuiteeRooms/);
assert.match(fs.readFileSync('components/manual/ManualConfigurator.tsx','utf8'),/listNuiteeHotels\(city,window\)/);
assert.match(fs.readFileSync('lib/manual/quote.ts','utf8'),/if\(!quoteReadyForBooking\(draft\)\)throw Error\('UNVERIFIED_QUOTE'\)/);
assert.doesNotMatch(fs.readFileSync('components/manual/ManualConfigurator.tsx','utf8'),/fetchRoomCategories/);
console.log('PASS: iOS Nuitee offer identity, occupancy, dates, quote/book payload and manual supplier rates');
