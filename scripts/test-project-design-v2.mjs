// Static regression contract; browser interactions are covered separately.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderProject} from '../project-site/render.mjs';
import {projectCSS} from '../project-site/styles.mjs';
import {projectJS} from '../project-site/client.mjs';
import {projectMedia} from '../project-site/media.mjs';
import {designCopy} from '../project-site/design-v2-copy.mjs';
import {founderWhatsApp} from '../project-site/founder-copy.mjs';

for(const locale of ['en','ru','ar']){
  const html=renderProject(locale);
  assert.deepEqual(Object.keys(designCopy[locale]),Object.keys(designCopy.en));
  assert.match(html,/data-iumrah-site="project" data-design="2.0"/);
  assert.match(html,/class="site-header wrap" id="site-navigation"/);
  assert.match(html,/class="hero-showcase|class="product-preview hero-showcase"/);
  assert.match(html,/class="showcase-screen"/);
  assert(html.includes(designCopy[locale].screenshot));
  assert(html.includes(founderWhatsApp(locale)));
  assert(html.includes(founderWhatsApp(locale,'model')));
  assert.equal((html.match(/class="project-chapter project-chapter--/g)||[]).length,8);
  assert(html.includes('class="footer-dark"'));
  assert(html.includes('data-carousel'));
  const fields={package:9,agency:7,finance:9,replacement:2};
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
console.log('PASS: standalone Design Architecture 2.0, all locales, product media, original interactive controls, sticky navigation, direct founder links');
