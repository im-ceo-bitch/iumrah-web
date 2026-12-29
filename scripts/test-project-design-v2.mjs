// Static regression contract; browser interactions are covered separately.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderProject} from '../project-site/render.mjs';
import {projectCSS} from '../project-site/styles.mjs';
import {projectJS} from '../project-site/client.mjs';
import {projectMedia} from '../project-site/media.mjs';
import {designCopy} from '../project-site/design-v2-copy.mjs';
import {financeModel} from '../project-site/finance-model.mjs';
import {founderWhatsApp} from '../project-site/founder-copy.mjs';

for(const locale of ['en','ru','ar']){
  const html=renderProject(locale);
  assert.deepEqual(Object.keys(designCopy[locale]),Object.keys(designCopy.en));
  assert.match(html,/data-iumrah-site="project" data-design="2.0"/);
  assert.match(html,/class="site-header wrap" id="site-navigation"/);
  assert.match(html,/class="hero-showcase|class="product-preview hero-showcase"/);
  assert.match(html,/class="showcase-screen"/);
  assert(html.includes(designCopy[locale].nights));
  const q=financeModel.calculate();
  const hero=html.slice(html.indexOf('<h1>'),html.indexOf('id="economics"'));
  for(const amount of [q.bookingPrice,q.feePerBooking,q.input.subscription,q.contributionPerBooking,q.contributionPerAgency])
    assert(hero.includes(financeModel.money(locale,amount)));
  assert(hero.includes('href="#economics"')&&hero.includes('href="#package-demo"'));
  let position=0;
  for(const id of ['overview','economics','pilgrims','agencies','market','positioning','founder','rollout','readiness','contact','platforms']){
    const head=html.indexOf('id="'+id+'"');
    assert(head>position,id);position=head;
  }
  for(const key of ['finance-break-even','finance-reset','package-transfer','agency-transfer'])assert(html.includes('data-'+key));
  assert(!/Kepler|backend|frontend|SwiftUI|Next\.js|\bRust\b|sandbox|production|GMV|\bB2[BC]\b|бэкенд|фронтенд/i.test(html.replace(/<[^>]+>/g,' ')));
  assert(html.includes(founderWhatsApp(locale)));
  assert(html.includes(founderWhatsApp(locale,'model')));
  assert.equal((html.match(/class="project-chapter project-chapter--/g)||[]).length,6);
  assert(html.includes('class="footer-dark"'));
  assert(html.includes('data-carousel'));
  const fields={package:9,agency:7,finance:10,replacement:0};
  for(const [model,count] of Object.entries(fields)){
    assert.equal((html.match(new RegExp('data-'+model+'-field="','g'))||[]).length,count);
  }
  for(const match of html.matchAll(/src="(\/project-assets\/[^"]+)"/g))
    assert(match[1].endsWith('/site.js')||Object.hasOwn(projectMedia,match[1]),match[1]);
  assert(!/<(?:form|iframe)\b|on(?:click|load|input)=/i.test(html));
}
assert.match(projectCSS,/position:sticky;top:12px/);
assert.match(projectCSS,/\.live-summary/);
assert.match(projectCSS,/prefers-reduced-motion:reduce/);
assert.match(projectJS,/MutationObserver\(update\)/);
new Function(projectJS);
for(const asset of Object.values(projectMedia)){
  const bytes=await readFile(new URL('../public'+asset.path,import.meta.url));
  assert(bytes.length>100,asset.path);
}
console.log('PASS: standalone Design Architecture 2.0, all locales, product media, investor journey and linked interactive controls, sticky navigation, direct founder links');
