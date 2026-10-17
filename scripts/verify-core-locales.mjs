/**
 * Localisation structural regression audit for the original four UI languages:
 * RU / EN / UZ (Latin) / UZ (Cyrillic).
 * Checks static literals and template keys, not live supplier descriptions or
 * browser-rendered layout. Usage: npm run verify:locales
 */
import './test-help-center.mjs';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('typescript');

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const json = (path) => JSON.parse(read(path));
const langs = ['ru', 'en', 'uz', 'uz-Cyrl'];
const keys = [
  ...new Set([
    ...Object.keys(json('data/generator-uz.json')),
    ...Object.keys(json('data/generator-en.json')),
    ...Object.keys(json('data/generator-uz-cyrl.json')),
  ]),
].filter(key => key.trim());
const catalog = {
  en: json('data/generator-en.json'),
  uz: json('data/generator-uz.json'),
  'uz-Cyrl': json('data/generator-uz-cyrl.json'),
};
for (const locale of ['en', 'uz', 'uz-Cyrl']) {
  for (const key of keys) assert.ok(catalog[locale][key]?.trim(), `${locale}: missing generator phrase ${JSON.stringify(key)}`);
  for (const [key, value] of Object.entries(catalog[locale])) {
    assert.ok(value?.trim(), `${locale}: empty generator translation for ${key}`);
    if (locale === 'en' || locale === 'uz') assert.doesNotMatch(value, /[А-Яа-яЁё]/, `${locale}: Cyrillic leaked into ${key}`);
  }
}
function files(directory) {
  return readdirSync(new URL(directory + '/', root), { withFileTypes: true }).flatMap(entry => {
    const path = `${directory}/${entry.name}`;
    return entry.isDirectory() ? files(path) : /\.(tsx|ts)$/.test(entry.name) ? [path] : [];
  });
}
const publicPaths = [...files('app'), ...files('components'), ...files('lib')].filter(file => !file.includes('/api/'));
let literalCalls = 0;
let templatedCalls = 0;
let localizedStructures = 0;
const skippedFields = new Set(['id', 'icon', 'asset', 'image', 'images', 'href', 'url', 'path', 'tone', 'slug', 'className', 'code', 'kind']);
function staticObject(node, source) {
  if (!ts.isObjectLiteralExpression(node)) return null;
  const object = {};
  for (const member of node.properties) {
    if (!ts.isPropertyAssignment(member)) continue;
    const key = member.name && ('text' in member.name ? member.name.text : member.name.getText(source));
    if (!key) continue;
    const value = member.initializer;
    if (ts.isStringLiteralLike(value)) object[key] = value.text;
    else if (ts.isObjectLiteralExpression(value)) object[key] = staticObject(value, source);
    else if (ts.isArrayLiteralExpression(value)) object[key] = value.elements.map(element => ts.isStringLiteralLike(element) ? element.text : null);
  }
  return object;
}
function flattened(obj, prefix = '', result = {}) {
  if (!obj) return result;
  for (const [key, value] of Object.entries(obj)) {
    if (skippedFields.has(key)) continue;
    const where = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') result[where] = value;
    else if (typeof value === 'object') flattened(value, where, result);
  }
  return result;
}
for (const file of publicPaths) {
  const source = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  function visit(node) {
    if (ts.isJsxText(node) && file !== 'app/design-lab/page.tsx') {
      const raw = node.text.trim();
      // Russian display text in JSX is an unlocalised screen regardless of what
      // language is currently selected. All public JSX must use dictionaries.
      if (/[А-Яа-яЁё]/.test(raw)) throw new Error(`${file}: unlocalised JSX text ${JSON.stringify(raw.slice(0, 90))}`);
    }
    if (ts.isCallExpression(node) && ['localizeGeneratorText', 'localizePhrase'].includes(node.expression.getText(source))) {
      const arg = node.arguments[0];
      if (arg && ts.isStringLiteral(arg) && /[А-Яа-яЁё]/.test(arg.text)) {
        literalCalls += 1;
        for (const locale of ['en', 'uz', 'uz-Cyrl']) {
          assert.ok(catalog[locale][arg.text.trim()], `${file}: ${locale} does not translate ${JSON.stringify(arg.text)}`);
        }
      }
    }
    if (ts.isTaggedTemplateExpression(node) && node.tag.getText(source).startsWith('generatorTemplate(') && ts.isTemplateExpression(node.template)) {
      const template = node.template.head.text + node.template.templateSpans.map((part, n) => `{${n}}${part.literal.text}`).join('');
      templatedCalls += 1;
      for (const locale of ['en', 'uz', 'uz-Cyrl']) assert.ok(catalog[locale][template], `${file}: ${locale} lacks template ${template}`);
    }
    if (ts.isObjectLiteralExpression(node)) {
      const object = staticObject(node, source);
      if (object?.ru && object?.en && object?.uz && object['uz-Cyrl'] && typeof object.ru === 'object' && typeof object.en === 'object') {
        localizedStructures += 1;
        const base = flattened(object.ru);
        for (const locale of ['en', 'uz', 'uz-Cyrl']) {
          const langObject = flattened(object[locale]);
          for (const [key, value] of Object.entries(base)) {
            if (typeof value !== 'string') continue;
            assert.ok(langObject[key], `${file}: ${locale}.${key} is missing`);
            if (locale === 'en' || locale === 'uz') assert.doesNotMatch(langObject[key], /[А-Яа-яЁё]/, `${file}: ${locale}.${key} has Cyrillic`);
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}
assert.ok(localizedStructures >= 30, `Too few four-language source catalogues (${localizedStructures})`);
assert.ok(literalCalls >= 350, `Too few extracted Russian phrase callsites (${literalCalls})`);
assert.ok(templatedCalls >= 8, `Too few translated templates (${templatedCalls})`);
const chat = json('data/support-chat-i18n.json');
for (const locale of ['en', 'uz', 'uz-Cyrl']) {
  for (const key of Object.keys(chat.en)) {
    assert.ok(chat[locale][key]?.trim(), `Care chat missing ${locale}.${key}`);
    if (locale !== 'uz-Cyrl') assert.doesNotMatch(chat[locale][key], /[А-Яа-яЁё]/, `Care chat Cyrillic leakage ${locale}.${key}`);
  }
}
const dictionary = read('lib/site-i18n.ts');
for (const locale of langs) assert.ok(dictionary.includes(`code: "${locale}"`), `Missing language ${locale}`);
assert.ok(read('lib/web-locale-bridge.ts').includes('if (locale === "en") return (enGeneratorCopy'), 'Missing English bridge for Russian-source phrases');
assert.ok(read('components/generator/FixedDatesGenerator.tsx').includes('return fallback;'), 'Backend diagnostics must not be shown raw');
console.log(`PASS: RU/EN/UZ/ЎЗ, ${keys.length} generator phrases across 3 translations, ${literalCalls} exact callsites, ${templatedCalls} dynamic templates, ${localizedStructures} full four-language dictionaries, Care chat ${Object.keys(chat.en).length} keys.`);
