const assert=require('node:assert/strict');
const fs=require('node:fs');
const root=require('node:path').resolve(__dirname,'..');
const mod=fs.readFileSync(root+'/lib/journey/official-nuitee.ts','utf8');
const generator=fs.readFileSync(root+'/components/generator/FixedDatesGenerator.tsx','utf8');
for(const token of ['officialGuestDistribution','officialRatesForHotel','officialSelectedRooms','listNuiteeRates','roomSelection','officialStayWindows'])assert(mod.includes(token),token);
for(const token of ['officialSelectedRooms','officialRatesForHotel','nuiteeRooms','quoteReadyForBooking'])assert(generator.includes(token),`generator missing: ${token}`);
console.log('iOS V7 official Nuitee contract: OK');
