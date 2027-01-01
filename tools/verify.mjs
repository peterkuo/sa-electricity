import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const { messages, matchLanguage, detectLanguage } = require('../locales.js');
const {
  LAW_META,
  isLawReviewDue,
  DEFAULT_STATE,
  PRESET_SCENARIOS,
  DERIVED_OUTPUT_IDS,
  normalizeArabicNumericString,
  parseStrictQuantityInt,
  fmtSarHalalas,
  isolateLtr,
  formatMoneyBidi,
  encodeScenarioHash,
  parseScenarioHash,
  computeSecBill
} = require('../app.js');
const read = file => readFileSync(file,'utf8').replaceAll('\r\n','\n');

test('R219 test scope is versioned, linked and distinguishes draft from verified coverage', t => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'),'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
  if (plan.status !== 'planned') t.diagnostic('R219 scope pending. Structural verification only. Run test-profile.mjs --require-confirmed before delivery.');
});

test('manual update instructions require a visible update control and SA RTL data-region', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="ar"[^>]*\bdir="rtl"[^>]*\bdata-region="SA"/);
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('(A) class SA region UI: ar (primary RTL) + en (LTR) locales, complete labels, safe fallback to ar', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['ar', 'en']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.ar)) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [,field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], field);
  }
  assert.equal(matchLanguage('ar-SA'), 'ar');
  assert.equal(matchLanguage('en-US'), 'en');
  assert.equal(detectLanguage(['ar-SA']), 'ar');
  assert.equal(detectLanguage(['en-GB']), 'en');
  assert.equal(detectLanguage(['zh-TW']), 'ar');
  assert.equal(detectLanguage([], 'ar-SA'), 'ar');
  assert.equal(detectLanguage([], 'de-DE'), 'ar');
});

test('Saudi SEC 2027 active & 2026 historical residential tariffs, 30-day pro-rata scaling, Fixed Tariff, 15% VAT & R266 guardrails', () => {
  assert.equal(LAW_META.region, 'SA');
  assert.equal(LAW_META.jurisdiction, 'SA-National');
  assert.equal(LAW_META.taxYear, 2027);
  assert.equal(LAW_META.timeZone, 'Asia/Riyadh');
  assert.equal(LAW_META.reviewDue, '2028-01-01');
  assert.equal(isLawReviewDue(new Date('2027-01-01T12:00:00Z')), false);
  assert.equal(isLawReviewDue(new Date('2028-01-01T12:00:00Z')), true);

  // Out-of-window dates (< 2026-01-01 AND >= 2028-01-01) must return notApplicable per R274 (no silent carryover)
  for (const outDate of ['2025-12-31', '2028-01-01']) {
    const outWin = computeSecBill({}, { evaluationDate: outDate });
    assert.equal(outWin.ok, false, `Expected out-of-window rejection for ${outDate}`);
    assert.equal(outWin.actionsAllowed, false, `Expected actionsAllowed=false for ${outDate}`);
    assert.equal(outWin.status, 'notApplicable', `Expected notApplicable for ${outDate}`);
  }

  // Active 2027 Default Family Spring: 4,200 kWh, 30d, 100-199A (SAR 80 Fixed Tariff)
  const def2027 = computeSecBill({}, { evaluationDate: '2027-01-01' });
  assert.equal(def2027.ok, true);
  assert.equal(def2027.tariffYear, '2027');
  assert.equal(def2027.tier1RateHalalas, 21);
  assert.equal(def2027.tier2RateHalalas, 33);
  assert.equal(def2027.tier1CapKwh, 6000);
  assert.equal(def2027.tier1Kwh, 4200);
  assert.equal(def2027.tier2Kwh, 0);
  assert.equal(def2027.headroomKwh, 1800);
  assert.equal(def2027.energyChargeHalalas, 88200);
  assert.equal(def2027.meterFeeHalalas, 8000);
  assert.equal(def2027.subtotalExclVatHalalas, 96200);
  assert.equal(def2027.vat15PctHalalas, 14430);
  assert.equal(def2027.totalBillHalalas, 110630);
  assert.equal(def2027.plus1000AcImpactWithVatHalalas, 24150);

  // Active 2027 30-day 6,000 -> 6,001 cliff (non-retroactive: +33h)
  const at6k27 = computeSecBill({ consumptionKwh: '6000', billingDays: '30', breakerCapacity: 'a100' }, { evaluationDate: '2027-01-01' });
  const over6k27 = computeSecBill({ consumptionKwh: '6001', billingDays: '30', breakerCapacity: 'a100' }, { evaluationDate: '2027-01-01' });
  assert.equal(at6k27.energyChargeHalalas, 126000);
  assert.equal(at6k27.totalBillHalalas, 154100);
  assert.equal(over6k27.energyChargeHalalas, 126033);
  assert.equal(over6k27.totalBillHalalas, 154138);
  assert.equal(over6k27.inTier2, true);

  // Active 2027 unified >=300A Fixed Tariff (SAR 100 for a300, a400, gt400)
  for (const cap of ['a300', 'a400', 'gt400']) {
    const r = computeSecBill({ consumptionKwh: '9500', billingDays: '30', breakerCapacity: cap }, { evaluationDate: '2027-01-01' });
    assert.equal(r.monthlyMeterFeeHalalas, 10000);
    assert.equal(r.totalBillHalalas, 289225);
  }

  // Active 2027 Short-cycle (<30d) dual-cause branching (SERA §36-2-2 A-C & §36-2-4): 28d 5,800 kWh SAR 24 counterexample
  const d28NonProv = computeSecBill(
    { consumptionKwh: '5800', billingDays: '28', breakerCapacity: 'lt100', shortCycleCause: 'nonProvider' },
    { evaluationDate: '2027-01-01' }
  );
  assert.equal(d28NonProv.tier1CapKwh, 5600);
  assert.equal(d28NonProv.providerCapProtected, false);
  assert.equal(d28NonProv.energyChargeHalalas, 124200);
  assert.equal(d28NonProv.meterFeeHalalas, 6533);
  assert.equal(d28NonProv.vat15PctHalalas, 19610);
  assert.equal(d28NonProv.totalBillHalalas, 150343);

  const d28Prov = computeSecBill(
    { consumptionKwh: '5800', billingDays: '28', breakerCapacity: 'lt100', shortCycleCause: 'provider' },
    { evaluationDate: '2027-01-01' }
  );
  assert.equal(d28Prov.tier1CapKwh, 6000);
  assert.equal(d28Prov.providerCapProtected, true);
  assert.equal(d28Prov.inTier2, false);
  assert.equal(d28Prov.energyChargeHalalas, 121800);
  assert.equal(d28Prov.meterFeeHalalas, 6533);
  assert.equal(d28Prov.vat15PctHalalas, 19250);
  assert.equal(d28Prov.totalBillHalalas, 147583);
  assert.equal(d28NonProv.energyChargeHalalas - d28Prov.energyChargeHalalas, 2400); // exact SAR 24.00 excl. VAT
  assert.equal(d28NonProv.totalBillHalalas - d28Prov.totalBillHalalas, 2760);       // exact SAR 27.60 incl. VAT

  // >= 30d cycles ignore provider short-cycle cap protection (standard 200*D applies)
  const d33Prov = computeSecBill(
    { consumptionKwh: '6400', billingDays: '33', breakerCapacity: 'a100', shortCycleCause: 'provider' },
    { evaluationDate: '2027-01-01' }
  );
  assert.equal(d33Prov.tier1CapKwh, 6600);
  assert.equal(d33Prov.providerCapProtected, false);

  const zero27 = computeSecBill({ consumptionKwh: '0', billingDays: '30', breakerCapacity: 'a100' }, { evaluationDate: '2027-01-01' });
  assert.equal(zero27.totalBillHalalas, 9200);
  assert.equal(zero27.effectiveRateTenthsHalala, 0);

  // Historical 2026 Default Family Spring: 4,200 kWh, 30d, 100-199A (SAR 15)
  const def = computeSecBill({ tariffYear: '2026' });
  assert.equal(def.ok, true);
  assert.equal(def.tariffYear, '2026');
  assert.equal(def.tier1RateHalalas, 18);
  assert.equal(def.tier2RateHalalas, 30);
  assert.equal(def.tier1CapKwh, 6000);
  assert.equal(def.tier1Kwh, 4200);
  assert.equal(def.tier2Kwh, 0);
  assert.equal(def.headroomKwh, 1800);
  assert.equal(def.energyChargeHalalas, 75600);
  assert.equal(def.meterFeeHalalas, 1500);
  assert.equal(def.subtotalExclVatHalalas, 77100);
  assert.equal(def.vat15PctHalalas, 11565);
  assert.equal(def.totalBillHalalas, 88665);
  assert.equal(def.plus1000AcImpactWithVatHalalas, 20700);

  // Historical 2026 30-day 6,000 -> 6,001 cliff (non-retroactive)
  const at6k = computeSecBill({ consumptionKwh: '6000', billingDays: '30', breakerCapacity: 'a100', tariffYear: '2026' });
  const over6k = computeSecBill({ consumptionKwh: '6001', billingDays: '30', breakerCapacity: 'a100', tariffYear: '2026' });
  assert.equal(at6k.energyChargeHalalas, 108000);
  assert.equal(over6k.energyChargeHalalas, 108030);
  assert.equal(over6k.inTier2, true);

  // Historical 2026 Pro-rata 28d (cap 5,600) & 33d (cap 6,600)
  const d28 = computeSecBill({ consumptionKwh: '5800', billingDays: '28', breakerCapacity: 'lt100', tariffYear: '2026' });
  assert.equal(d28.tier1CapKwh, 5600);
  assert.equal(d28.tier2Kwh, 200);
  assert.equal(d28.meterFeeHalalas, 933);
  assert.equal(d28.totalBillHalalas, 123893);

  const d33 = computeSecBill({ consumptionKwh: '6400', billingDays: '33', breakerCapacity: 'a100', tariffYear: '2026' });
  assert.equal(d33.tier1CapKwh, 6600);
  assert.equal(d33.inTier2, false);
  assert.equal(d33.headroomKwh, 200);
  assert.equal(d33.meterFeeHalalas, 1650);
  assert.equal(d33.plus1000AcImpactWithVatHalalas, 31740);

  // Historical 2026 Zero kWh edge case
  const zero = computeSecBill({ consumptionKwh: '0', billingDays: '30', breakerCapacity: 'a100', tariffYear: '2026' });
  assert.equal(zero.ok, true);
  assert.equal(zero.totalBillHalalas, 1725);
  assert.equal(zero.effectiveRateTenthsHalala, 0);

  // Arabic-Indic digit normalization & strict grouping rejection
  assert.equal(normalizeArabicNumericString('٤٢٠٠'), '4200');
  assert.equal(parseStrictQuantityInt('٤٢٠٠', { min: 0, max: 50000 }).value, 4200);
  assert.equal(parseStrictQuantityInt('4,200', { min: 0, max: 50000 }).ok, false);
  assert.equal(parseStrictQuantityInt('4200.5', { min: 0, max: 50000 }).ok, false);

  // RTL/Bidi isolation helpers
  assert.equal(isolateLtr('SAR 1,106.30', 'ar'), '\u2066SAR 1,106.30\u2069');
  assert.equal(formatMoneyBidi(24150, 'ar', { signed: true }), '\u2066+SAR 241.50\u2069');
  assert.equal(fmtSarHalalas(110630), 'SAR 1,106.30');

  // Hash round-trip (default 2027/nonProvider omits yr/sc; historical 2026 & provider cause preserve yr/sc)
  const hash = encodeScenarioHash(PRESET_SCENARIOS.summerAc);
  assert.deepEqual(parseScenarioHash(hash), { consumptionKwh: 6500, billingDays: 30, breakerCapacity: 'a200' });
  const hash26 = encodeScenarioHash({ ...PRESET_SCENARIOS.summerAc, tariffYear: '2026', shortCycleCause: 'provider' });
  assert.deepEqual(parseScenarioHash(hash26), { consumptionKwh: 6500, billingDays: 30, breakerCapacity: 'a200', tariffYear: '2026', shortCycleCause: 'provider' });

  // R266 guardrail: DERIVED_OUTPUT_IDS includes traceRuleVal and all sub-metrics
  assert.ok(DERIVED_OUTPUT_IDS.includes('traceRuleVal'));
  assert.ok(DERIVED_OUTPUT_IDS.includes('proRataHintOut'));
  assert.ok(DERIVED_OUTPUT_IDS.includes('totalBillOut'));

  // P1-02 regression: strict API validation (zero silent fallback on invalid numbers/enums)
  for (const bad of [
    { consumptionKwh: -1 },
    { consumptionKwh: 50001 },
    { consumptionKwh: 1.5 },
    { billingDays: 24 },
    { breakerCapacity: 'invalid' },
    { tariffYear: '2025' },
    { shortCycleCause: 'unknown' }
  ]) {
    const r = computeSecBill(bad);
    assert.equal(r.ok, false, 'Expected rejection for ' + JSON.stringify(bad));
    assert.equal(r.actionsAllowed, false, 'Expected actionsAllowed=false for ' + JSON.stringify(bad));
  }

  // P2-01 regression: exact counterfactual VAT-inclusive bill difference for 5,999 -> 6,999 kWh (2026: SAR 344.87)
  const at5999 = computeSecBill({ consumptionKwh: 5999, billingDays: 30, breakerCapacity: 'a100', tariffYear: '2026' });
  const at6999 = computeSecBill({ consumptionKwh: 6999, billingDays: 30, breakerCapacity: 'a100', tariffYear: '2026' });
  assert.equal(at5999.ok, true);
  assert.equal(at5999.totalBillHalalas, 125904);
  assert.equal(at6999.totalBillHalalas, 160391);
  assert.equal(at5999.plus1000AcImpactWithVatHalalas, 34487);
  assert.equal(at5999.plus1000AcImpactWithVatHalalas, at6999.totalBillHalalas - at5999.totalBillHalalas);
});

test('one portable file with same version and full license', () => {
  const html = read('offline.html');
  assert.equal(html,offlineHTML(),'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  const release = read('version.js').trim().match(/^const RELEASE = '(v(?:\d{3}|[1-9]\d{3,}))';$/)?.[1];
  assert.ok(release, 'Unrecognized version.js');
  assert.ok(html.includes(read('version.js').trim()));
  // Tag-aware HTML attribute check (R136/R147): ignores JS comments, strings, variable names (src) & Blob a.href = url.
  const homeUrlRe = /^https:\/\/peterkuo\.github\.io\/webApps\/?$/;
  const feedbackUrlRe = /^https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?/;
  const staticHtml = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, m => m.slice(0, m.indexOf('>') + 1))
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  const badRefs = [];
  for (const m of staticHtml.matchAll(/<([a-zA-Z][\w:-]*)\b([^>]*)>/g)) {
    const tag = m[1].toLowerCase();
    for (const am of m[2].matchAll(/\b(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi)) {
      const val = (am[2] ?? am[3] ?? am[4] ?? '').trim();
      if (!val || val.startsWith('#') || val.startsWith('data:') || val.startsWith('blob:')) continue;
      if (tag === 'a' && am[1].toLowerCase() === 'href' && (homeUrlRe.test(val) || feedbackUrlRe.test(val))) continue;
      badRefs.push(`${tag}[${am[1]}=${val}]`);
    }
  }
  assert.deepEqual(badRefs, [], 'Unexpected external/local href or src in offline.html');
  assert.doesNotMatch(staticHtml, /google-site-verification/i);
  assert.doesNotMatch(html, /goatcounter/i);
  assert.match(html, /id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=[^"&]+&amp;lang=en"/);
  const indexHtml = read('index.html');
  const fbVerMatch = /https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"'<>]*?(?:\?|&amp;|&)v=(v\d{3,})/.exec(indexHtml);
  if (fbVerMatch) assert.equal(fbVerMatch[1], release, 'feedback ?v= must match version.js (R142)');
  assert.match(indexHtml, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="moreApps"[\s\S]*?<\/dialog>/);
  assert.doesNotMatch(indexHtml.replace(/<dialog\b[\s\S]*?<\/dialog>/, ''), /id="moreApps"|https:\/\/peterkuo\.github\.io\/webApps\//);
  assert.doesNotMatch(read('style.css'),/@import\b|url\(/i);
  assert.match(indexHtml, /href="\.\/offline.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {document:{
    addEventListener(type,fn) { if (type==='keydown') keydown=fn; },
    getElementById(id) { assert.equal(id,'offline');return {click(){calls++;}}; }
  }});
  for (const [ctrlKey,metaKey] of [[false,true],[true,false],[false,false]]) {
    keydown({ctrlKey,metaKey,key:'s',cancelable:true,preventDefault(){}});
  }
  assert.equal(calls,2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = {registration:{scope:'https://example.org/project/'},addEventListener(){}};
  runInNewContext(read('sw.js')+'\nfor (const f of files) seen.add(f);',
    { self, seen:files, importScripts(){}, RELEASE:'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [,url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url),url);
  const manifest=JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope,'./');
  assert.equal(manifest.start_url,'./');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking','latest','updated','updateFailed','checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.equal(messages.ar.checkUpdate, 'التحقق من التحديثات والتثبيت');
  assert.equal(messages.en.checkUpdate, 'Check for updates and install');
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
  assert.match(messages.en.fixedVersion, /fixed offline HTML/i);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true,false]) {
    const link = {href:'./offline.html'};
    const urls = [];
    runInNewContext(read('version.js')+'\n'+read('download.js'), {
      document:{getElementById:()=>link,addEventListener(){}},
      installedMode:true, window:{caches:{}}, navigator:{serviceWorker:{ready:Promise.resolve({scope:'https://example.org/app/'})}},
      caches:{match:async (url, options) => {
        assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
        return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
      }},
      URL:{createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; }}
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match:async () => version(installed),
    addAll:async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {registration:{scope:'https://example.org/app/'},
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting(){}, clients:{claim(){}}};
  runInNewContext(read('sw.js'), {self, Request:class {},
    caches:{open:async () => cache, keys:async () => ['webapp:https://example.org/other/:manual']},
    fetch:async url => { calls.push(url); return version(online); }});
  let ready;
  const event = {waitUntil(p) { ready = p; }, ports:[{postMessage:n => replies.push(n)}]};
  for (const stage of ['install','activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2,3,4]) {
    events.message({...event, data:'check-and-update'});
    await ready;
  }
  assert.deepEqual(calls,['./version.js','./version.js','install','./version.js','install']);
  assert.deepEqual(replies,[2,3,null]);
  assert.equal(installed,3);
});

test('only a click checks for updates and work in progress prevents a reload', async () => {
  for (const [guard,expected] of [[undefined,0],[()=>true,1],[()=>false,0],[()=>{throw Error('busy')},0]]) {
    let checks = 0, reloads = 0;
    const hint = {dataset:{text:"browserUpdates"}};
    const elements = {update:{}, updateStatus:{dataset:{}}, language:{addEventListener(){}}};
    const document = {documentElement:{lang:'en'}, visibilityState:'visible',
      getElementById:id => elements[id], querySelector:q => q==='[data-text="browserUpdates"]' ? hint : q==='dialog' ? {open:true} : null};
    const active = {postMessage(message,[port]) {
      assert.equal(message,'check-and-update');
      checks++;
      port.postMessage(10);
    }};
    const navigator = {standalone:true,serviceWorker:{controller:active,register:async () => ({}), ready:Promise.resolve({active})}};
    runInNewContext(read('site.js'), {document, navigator, messages, RELEASE:'v009', webAppCanReload:guard,
      matchLanguage:() => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location:{protocol:'https:', search:'', reload:() => reloads++}});
    assert.equal(hint.dataset.text,'updates');
    assert.equal(hint.textContent,messages.en.updates);
    assert.equal(checks,0);
    await elements.update.onclick();
    assert.equal(checks,1);
    assert.equal(reloads,expected);
    assert.equal(elements.updateStatus.textContent,messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names (all 18 languages)', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.equal(Object.keys(names).length, 18);
  validateDirectoryNames(names);
});

test('browser launches advance independently from installed windows, including offline retries',async()=>{
  const scope='https://example.org/app/';
  const events={}, state={manual:1,browser:1};
  let online=2, checks=0, broken=false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key=>({
      match:async()=>version(state[mode(key)]),
      addAll:async()=>{if(broken)throw Error('offline');state[mode(key)]=online;}
    }),
    match:async(file,{cacheName})=>new Response('<head></head><script src="./app.js"></script>'+state[mode(cacheName)])
  };
  const self={registration:{scope},addEventListener(k,fn){events[k]=fn;}};
  runInNewContext(read('sw.js'),{self,caches,Request:class {}, Response,URL,setTimeout,clearTimeout,
    fetch:async()=>{checks++;return version(online);}});
  async function open(search){
    let result;
    events.fetch({request:{url:scope+search,mode:'navigate',method:'GET'},respondWith(p){result=p;}});
    return (await result).text();
  }
  assert.match(await open('?lang=ja'),/navigator.standalone/);
  assert.match(await open('?__launch=installed'),/__assets=installed.*1$/);
  assert.equal(checks,0);
  assert.match(await open('?__launch=browser'),/__assets=browser.*2$/);
  assert.equal(checks,1);
  online=3;broken=true;
  assert.match(await open('?__launch=browser'),/__assets=browser.*2$/);
  assert.equal(checks,2);
  broken=false;
  assert.match(await open('?__launch=installed'),/__assets=installed.*1$/);
  assert.equal(checks,2);
  assert.match(await open('?__launch=browser'),/__assets=browser.*3$/);
  assert.deepEqual(state,{manual:1,browser:3});
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/sa-electricity/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location:new URL(url), navigator:{onLine:online}, window:{self,top:frame ? {} : self},
      document, fetch:(u,options) => { hits.push([new URL(u),options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length,0);
    document.visibilityState = 'visible';
    for (let i=0; i<2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=ja&room=private#private','index.html']) {
    const hits = simulate(entry+suffix);
    assert.equal(hits.length,1);
    const [[u,options]] = hits;
    assert.equal(u.origin+u.pathname,'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()],['p','t','rnd']);
    assert.equal(u.searchParams.get('p'),'/sa-electricity/');
    assert.equal(u.searchParams.get('t'),'sa-electricity');
    assert.equal(options.credentials,'omit');
    assert.equal(options.referrerPolicy,'origin');
  }
  for (const addr of ['file:///sa-electricity/index.html','http://localhost/sa-electricity/',
    'https://example.org/sa-electricity/',entry+'other.html',entry+'offline.html',entry+'nested/']) {
    assert.equal(simulate(addr).length,0);
  }
  assert.equal(simulate(entry,false).length,0);
  assert.equal(simulate(entry,true,true).length,0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page,/src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker,/\.\/history\//);
  assert.doesNotMatch(read('offline.html'),/id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle','pastCurrent','pastHint','openPast','savePast','pastAll',
        'pastLoading','pastEmpty','pastUnavailable']) assert.ok(t[key]?.trim(),key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version,/^v\d{3,}$/);
  for (const {version,date,commit} of rows) {
    assert.match(version,/^v\d{3,}$/);
    assert.ok(!blocked.includes(version),version+' is blocked');
    assert.match(date,/^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit,/^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number>0 && number<previous);
    previous = number;
    const file = version+'.html';
    files.push(file);
    const html = read('history/'+file);
    assert.ok(html.includes("const RELEASE = '"+version+"';"));
    assert.match(html,/Content-Security-Policy.*default-src 'none'/);
    assert.match(html,/MIT License/);
    assert.doesNotMatch(html,/serviceWorker|goatcounter|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/(?:localStorage\.\w+|indexedDB\.open)\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:sa-electricity:"+version+":' + "),file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(),files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html,version,license),/Content-Security-Policy/);
  assert.throws(()=>fixedHTML(html.replace('</body>','<script>fetch(url)</script></body>'),version,license));
  assert.throws(()=>fixedHTML(html,version,''));
  assert.throws(()=>fixedHTML(html.replace('</body>','<script>localStorage.clear()</script></body>'),version,license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = {registration:{scope:'https://example.org/project/'},addEventListener(){}};
  runInNewContext(read('sw.js')+'\nfor (const f of files) seen.add(f);',
    { self, seen:files, importScripts(){}, RELEASE:'test' });
  for (const [,url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const tag of read('index.html').replace(/<!--[\s\S]*?-->/g,'').matchAll(/<script\b[^>]*>/gi)) {
    const src = /\ssrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i.exec(tag[0]);
    if (!src) continue;
    const url = src[1] || src[2] || src[3];
    if (/^(?:https?:|data:|\/\/)/i.test(url)) continue;
    const rel = decodeURIComponent(url.split(/[?#]/)[0]).replace(/^\.\//,'');
    assert.ok(isAllowedPreviewFile(rel) && existsSync(rel), 'Missing or blocked local script: ' + rel);
  }
  for (const f of files) {
    if (f === './') continue;
    const rel = f.split(/[?#]/)[0].replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('qr.js helper must be called directly instead of QrEncode.encodeQR', () => {
  if (!existsSync('qr.js')) return;
  const targets = ['index.html', ...readdirSync('.').filter(f => f.endsWith('.js') && f !== 'qr.js')];
  for (const file of targets) {
    assert.doesNotMatch(read(file), /\bQrEncode\.encodeQR\b/, file + ' must call QrEncode(url, ...) directly');
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});
