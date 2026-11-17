const assert=require('node:assert/strict');
const fs=require('node:fs');
const ts=require('typescript');
const crypto=require('node:crypto');
function load(path){const result=ts.transpileModule(fs.readFileSync(path,'utf8'),{fileName:path,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(result.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0,path);const mod={exports:{}};new Function('module','exports',result.outputText)(mod,mod.exports);return mod.exports;}
const {availabilityRemaining,isCheckingAvailability,DOME_POINTS,drawBookingDome,maskBookingContact}=load('lib/booking-created-experience.ts');
const {copy,actions}=load('components/booking/booking-created-copy.ts');
const anchor='2026-11-14T12:00:00Z',start=Date.parse(anchor),second=1000;
for(const [s,c,d,now,expected] of [[anchor,anchor,undefined,start,1800],[anchor,anchor,undefined,start+1,1800],[anchor,anchor,undefined,start+1000,1799],[anchor,anchor,undefined,start+1799*second,1],[anchor,anchor,undefined,start+1800*second,0],[anchor,anchor,undefined,start+7200*second,0],[undefined,anchor,undefined,start+120*second,1680],['invalid',anchor,undefined,start,1800],[undefined,'invalid',undefined,start,null],[anchor,anchor,'2026-11-14T12:15:00Z',start,900],[anchor,anchor,'2026-11-14T18:00:00Z',start,1800],[anchor,anchor,undefined,start-1000,1800]]) assert.equal(availabilityRemaining(s,c,d,now),expected);
for(const state of ['NEW','AVAILABILITY_CHECK','availability_check',undefined]) assert.equal(isCheckingAvailability(state),true);
for(const state of ['PAYMENT_PENDING','BOOKING_CONFIRMED','CANCELLED','COMPLETED']) assert.equal(isCheckingAvailability(state),false);
assert.equal(maskBookingContact('email','test@example.com'),'t•••@example.com');assert.equal(maskBookingContact('sms','+998901234567'),'+998 ••• 4567');
for(const code of ['ru','en','uz','uz-Cyrl','tr','id','ms']){assert.equal(copy[code].length,24);assert.equal(actions[code].length,7);assert.ok([...copy[code],...actions[code]].every(Boolean));}
assert.ok(DOME_POINTS.length>500);assert.ok(DOME_POINTS.every((p,i)=>i===0||p.depth>=DOME_POINTS[i-1].depth));
function frame(time){const out=[];const ctx={globalAlpha:1,fillStyle:'',clearRect(){},beginPath(){},arc(...args){this.circle=args;},fill(){out.push([...this.circle,this.fillStyle,this.globalAlpha]);}};drawBookingDome(ctx,340,108,time);return out;}
const a=frame(.85),b=frame(.85+4.6),c=frame(2);assert.equal(a.length,DOME_POINTS.length*5);assert.notDeepEqual(a,c);for(let i=0;i<a.length;i++){assert.equal(a[i][5],b[i][5]);assert.ok(Math.abs(a[i][6]-b[i][6])<1e-10);}
const wav=fs.readFileSync('public/iumrah/audio/iumrah-booking-created.wav');assert.equal(wav.toString('ascii',0,4),'RIFF');assert.equal(wav.toString('ascii',8,12),'WAVE');assert.equal(wav.readUInt32LE(24),44100);assert.equal(wav.readUInt16LE(22),2);assert.equal(wav.readUInt16LE(34),16);assert.equal(crypto.createHash('sha256').update(wav).digest('hex'),'8cee475a36a92382a04e4c1fb9bfef6fce444cab130aa71e55e474324c48a21d');
for(const path of ['components/booking/BookingClient.tsx','components/generator/FinalPackageStep.tsx']){const s=fs.readFileSync(path,'utf8');assert.ok(s.includes('<BookingCreatedExperience'));assert.ok(s.indexOf('prepareBookingCreatedSound();')<s.indexOf('fetch("/api/bookings"'));assert.ok(s.includes('guestRequestID:guestRequestID(draft.quote.quoteId)'));assert.ok(!s.includes('<GuestVerification'));assert.ok(!s.includes('reconcileStoredBooking(pending, true)'));}
console.log(`PASS: 12 timer cases; 8 status cases; 7 locales; ${DOME_POINTS.length} spectral points / seamless 4.6s loop; selected WAV SHA-256; both checkout integrations`);
