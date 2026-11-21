#!/usr/bin/env node
const fs=require('node:fs'); const path=require('node:path'); const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const page=read('components/home/WhyIumrahExperience.tsx');
const home=read('components/home/HomeBrandSections.tsx');
const css=read('components/home/WhyIumrahExperience.module.css');
assert.ok(read('app/why-iumrah/page.tsx').includes('WhyIumrahExperience'));
assert.ok(home.includes('href="/why-iumrah"'));
assert.ok(!home.includes('<details className={styles.compare}>'),'shallow comparison is retired');
for(const section of ['hero','stories','transport','pricing','compare','support','mission','slogan']){
  assert.ok(page.includes(section),`missing iOS WhyIumrahView section: ${section}`);
}
for(const photo of ['/iumrah/about/born-in-makkah.jpeg','/iumrah/support/care-team-hero.jpeg','/iumrah/makkah-background.jpg','/iumrah/home/transfer-carnival.png']){
  assert.ok(fs.existsSync(path.join(root,'public',photo)),`missing image: ${photo}`);
}
assert.ok(page.includes('4 120 $')&&page.includes('priceNote'),'fixed numbers must be clearly marked as illustrative');
assert.ok(css.includes('.page')&&!css.includes('@media(prefers-reduced-motion:reduce){*'),'CSS module must use local selectors');
console.log('PASS: Why iumrah full-story route, 8 sections, local images, illustrative prices, valid local CSS selector');
