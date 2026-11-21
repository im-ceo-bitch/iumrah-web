const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');const base=path.resolve(__dirname,'..');const read=p=>fs.readFileSync(path.join(base,p),'utf8');
const home=read('components/home/HomePage.tsx');const profile=read('components/account/AccountHub.tsx');const smart=read('components/smart/SmartConfigurator.tsx');
for(const item of ['<HomeJourneySearch','<HomeWhySection','<HomeMissionSection','<HomeRecentActivity','<ReadyPackagesSection showsFallback={false}','<HomeBenefitsIncludedSection'])assert.ok(home.includes(item),`Home V7: ${item}`);
assert.ok(!home.includes('<HomeVideoCarousel')&&!home.includes('<EraSection')&&!home.includes('<HomeConfiguratorModes'),'iOS V7 removes duplicate autoplay/marketing blocks');
for(const group of ['journeys','personal','benefits','settings','help','services'])assert.ok(profile.includes(`id:"${group}"`),`Profile V7 missing group ${group}`);
for(const item of ['<GuestBookingAccess','<SavedTripLinks','<AccountExperience'])assert.ok(profile.includes(item),`Profile V7 missing working feature ${item}`);
assert.ok(smart.includes('status === "ready"')&&smart.includes('review()'),'Smart must show server-confirmed review before booking');
console.log('Home/Profile iOS V7 structural parity checks: OK');
