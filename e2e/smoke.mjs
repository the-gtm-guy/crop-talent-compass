// Integrated browser checks. Run against the build (`npm run build` first), or against the
// single-file edition with OFFLINE=1.
//
//   CHROME_BIN=/path/to/chrome npm run test:browser
//   CI_CHROME_FLAGS=--no-sandbox,--disable-gpu   (containers)
//   PUPPETEER_MODULE=/path/to/puppeteer-core     (if it is not installed in this project)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { STORAGE_KEY } from '../src/context/draft.js';
import { AUDITION_KITS, PILOT_KPIS, SOURCING_CHANNELS } from '../src/data/cropData.js';

const require = createRequire(import.meta.url);
const pp = require(process.env.PUPPETEER_MODULE || 'puppeteer-core');
const root = path.resolve(process.env.OFFLINE ? '.' : 'dist');
const index = process.env.OFFLINE ? 'Talent-Compass-offline.html' : 'index.html';
assert.ok(fs.existsSync(path.join(root, index)), 'Run npm run build first (or set OFFLINE=1).');

const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html; charset=utf-8' };
const server = http.createServer((req, res) => {
  const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).slice(1) || index;
  const file = path.resolve(root, name);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404);
    return res.end();
  }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;
const output = path.resolve('test-output');
fs.mkdirSync(output, { recursive: true });
const t = (id) => `[data-testid="${id}"]`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let browser;
try {
  browser = await pp.launch({
    executablePath: process.env.CHROME_BIN || undefined,
    ...(!process.env.CHROME_BIN ? { channel: 'chrome' } : {}),
    headless: true,
    args: process.env.CI_CHROME_FLAGS ? process.env.CI_CHROME_FLAGS.split(',') : [],
  });
  const page = await browser.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  const network = [];
  page.on('pageerror', (e) => { errors.push(e.message); console.error(e.stack); });
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });
  page.on('request', (r) => {
    if (/^https?:/.test(r.url()) && !r.isNavigationRequest()) network.push(r.url());
  });
  page.on('dialog', (d) => d.accept());

  const evalPage = (fn, ...args) => page.evaluate(fn, ...args);
  const settle = () => evalPage(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const click = async (label, selector = 'button') => {
    await evalPage(
      (label, selector) => {
        const el = [...document.querySelectorAll(selector)].find(
          (e) => e.textContent.trim() === label && e.getBoundingClientRect().height && !e.disabled,
        );
        if (!el) throw Error(`Control not found: ${label}`);
        el.click();
      },
      label,
      selector,
    );
    await settle();
  };
  const tap = async (selector) => {
    await evalPage((selector) => {
      const el = document.querySelector(selector);
      if (!el) throw Error(`Not found: ${selector}`);
      el.click();
    }, selector);
    await settle();
  };
  const text = (selector) => page.$eval(selector, (e) => e.textContent.trim());
  const go = async (id, selector) => {
    await evalPage((id) => (location.hash = `/${id}`), id);
    await page.waitForSelector(selector);
    await settle();
  };
  const raw = () => evalPage((k) => JSON.parse(localStorage.getItem(k)), STORAGE_KEY);
  const rawText = () => evalPage((k) => localStorage.getItem(k), STORAGE_KEY);
  const noOverflow = async () =>
    assert.ok(await evalPage(() => document.documentElement.scrollWidth <= innerWidth), `horizontal overflow at ${page.url()}`);
  const fill = async (selector, value, proto = 'HTMLInputElement') => {
    await evalPage(
      (selector, value, proto) => {
        const el = document.querySelector(selector);
        Object.getOwnPropertyDescriptor(window[proto].prototype, 'value').set.call(el, value);
        el.dispatchEvent(new Event('input', { bubbles: true }));
      },
      selector,
      value,
      proto,
    );
    await settle();
  };
  const printOnePage = async (button, selector, name) => {
    await evalPage(() => {
      window.print = () => {
        window.printSeen = true;
      };
      window.printSeen = false;
    });
    await tap(button);
    await page.waitForFunction(() => window.printSeen);
    await page.waitForSelector(selector);
    await page.emulateMediaType('print');
    if (selector === t('printable-brief')) {
      assert.doesNotMatch(await text(selector), /Wide words|Observed behavior\.|WWWWWW|Sourcing channel/);
    }
    assert.equal(await page.$eval('.app-shell', (e) => getComputedStyle(e).display), 'none');
    const pdf = Buffer.from(
      await page.pdf({ path: path.join(output, `${name}.pdf`), preferCSSPageSize: true, displayHeaderFooter: false }),
    );
    assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length, 1, `${name} page count`);
    await evalPage(() => dispatchEvent(new Event('afterprint')));
    await page.emulateMediaType('screen');
    assert.equal(await page.$(selector), null);
  };

  /* 1. Dashboard and sourcing directory (unchanged views) */
  await page.setViewport({ width: 1440, height: 980 });
  await page.goto(url);
  await page.waitForSelector('.dashboard');
  const initialRequests = [...network];
  network.length = 0;
  await page.screenshot({ path: path.join(output, 'Dashboard.png') });
  assert.equal(await page.$$eval('.kpi', (a) => a.length), PILOT_KPIS.length);
  await click('Collapse sidebar');
  assert.ok(await page.$('.is-collapsed'));
  await page.click('[aria-label="Expand sidebar"]');
  await click('Who decides?');
  assert.match(await text('.route-detail'), /Admissions alone/);
  await click('Browse partner settings');
  await click('Community custody programs');
  await page.waitForSelector('.sh-channel');
  assert.equal(await page.$$eval('.sh-channel', (a) => a.length), 2);
  await click('Clear filters');
  await click('Pilot 20');
  assert.equal(await page.$$eval('.sh-channel', (a) => a.length), 20);
  await click('All 28');
  assert.equal(await page.$$eval('.sh-channel', (a) => a.length), 28);
  console.log('PASS dashboard, tier → directory routing and pilot counts');

  /* 2. Playbook → audition handoff lands on the requested track tab */
  await go('playbook', '.pb-tabs');
  const tabs = await page.$$('.pb-tabs button');
  await tabs[0].focus();
  await page.keyboard.press('End');
  assert.equal(await tabs[3].evaluate((e) => e.getAttribute('aria-selected')), 'true');
  await click('Open the practice task');
  await page.waitForSelector(t('audition-view'));
  assert.equal(await page.$eval('#audition-tab-trades', (e) => e.getAttribute('aria-selected')), 'true');
  await page.focus('#audition-tab-trades');
  await page.keyboard.press('Home');
  assert.equal(await page.$eval('#audition-tab-sales', (e) => e.getAttribute('aria-selected')), 'true');
  console.log('PASS playbook keyboard tabs and audition handoff');

  /* 3. Scorer: locked until Gate 1, live range, live route */
  await go('scorer', t('scorer-view'));
  assert.ok(await page.$(t('locked-panel')), 'scoring is locked before Gate 1');
  assert.equal(await page.$eval(`${t('score-coachability')} input`, (e) => e.matches(':disabled')), true);
  await page.select(t('stage-select'), 'inPrison');
  assert.match(await text(t('locked-panel')), /In-prison/);
  await page.select(t('stage-select'), 'post6plus');
  await tap(t('gate1-toggle'));
  assert.equal(await page.$(t('locked-panel')), null);
  const order = ['coachability', 'digital', 'stress', 'communication', 'reliability', 'handsOn'];
  for (const [i, dim] of order.entries()) {
    await tap(`${t(`score-${dim}`)} input[value="${dim === 'digital' || dim === 'handsOn' ? 2 : 4}"]`);
    if (i === 2) assert.match(await text(t('fit-chart')), /possible/, 'range band once three probes are left');
    if (i < 5) assert.equal(await page.$(t('primary-card')), null);
  }
  await page.waitForSelector(t('primary-card'));
  assert.ok(await page.$(t('secondary-card')));
  assert.match(await text(t('bridge-alerts')), /Digital Agility Bridge/, 'a low Digital score raises an amber bridge alert');
  assert.equal((await raw()).intake.releaseStage, 'post6plus');
  await click('Radar');
  assert.ok(await page.$(`${t('fit-chart')} svg polygon`));
  await click('Bars');
  await page.select(t('channel-select'), SOURCING_CHANNELS.find((c) => c.signalTier === 'High-Volume Broad Intake').id);
  assert.match(await text(t('channel-tier')), /Referral source never changes/);
  await page.screenshot({ path: path.join(output, 'Scorer.png') });
  console.log('PASS scorer gate lock, release stage, live range, route cards, bridge alert and radar toggle');

  /* 4. Privacy: alias and typed notes never reach storage; enum fields do and survive refresh */
  await fill(t('alias-input'), 'Zedekiah-private');
  await fill(t('notes-input'), 'typed-private-note', 'HTMLTextAreaElement');
  await tap(`${t('notes')} label input`);
  assert.match(await text('.candidate'), /Zedekiah-private/);
  const stored = await rawText();
  assert.ok(!stored.includes('private'), 'alias and typed notes stay out of localStorage');
  const before = await raw();
  await page.reload();
  await page.waitForSelector(t('primary-card'));
  assert.deepEqual(await raw(), before);
  assert.equal(await page.$eval(t('alias-input'), (e) => e.value), '');
  assert.equal(await page.$eval(t('notes-input'), (e) => e.value), '');
  assert.equal(await page.$eval(`${t('notes')} label input`, (e) => e.checked), true);
  console.log('PASS alias and typed notes are tab-only; scores, stage, channel and tags restore after refresh');

  /* 5. Demo persona slot */
  await page.select(`${t('demo-slot')} select`, 'devon');
  await page.waitForFunction((s) => document.querySelector(s)?.textContent.includes('Counseling'), {}, t('primary-card'));
  assert.equal(await page.$eval(t('alias-input'), (e) => e.value), 'Devon');
  const demoScores = (await raw()).assessment.scores;
  console.log('PASS demo persona slot loads a fictional profile');

  /* 6. Live audition: timer, checkboxes, one-click sync with toast */
  await go('audition', t('audition-view'));
  await tap('#audition-tab-cs');
  assert.equal(await page.$eval(t('sync-button'), (e) => e.disabled), true);
  await tap(`${t('setting')} input[value="zoom"]`);
  await tap(t('on-computer'));
  const first = await text(t('clock'));
  await tap(t('timer-play'));
  await sleep(1300);
  const running = await text(t('clock'));
  assert.notEqual(running, first, 'the clock counts down');
  assert.ok(Number((await text(t('stage-percent'))).replace('%', '')) > 0, 'progress percentage moves');
  await tap(t('timer-pause'));
  const paused = await text(t('clock'));
  await sleep(700);
  assert.equal(await text(t('clock')), paused, 'pause holds the clock');
  await tap(t('timer-play'));
  // Jump the wall clock past the end of the stage: the timer must stop at 0:00 and wait, not advance.
  await evalPage(() => {
    const real = Date.now.bind(Date);
    Date.now = () => real() + 10 * 60 * 1000;
  });
  await page.waitForFunction((s) => document.querySelector(s)?.textContent.startsWith('Time.'), {}, t('timer-status'));
  assert.equal(await text(t('clock')), '0:00');
  assert.equal(await text(t('stage-percent')), '100%');
  assert.equal(await text(t('stage-label')), AUDITION_KITS.cs.audition.segments[0].label, 'time running out never advances the stage');
  assert.equal(await page.$eval(t('timer-play'), (e) => e.disabled), true);
  const stages = AUDITION_KITS.cs.audition.segments;
  for (let i = 1; i < stages.length; i += 1) {
    await tap(t('timer-next'));
    assert.equal(await text(t('stage-label')), stages[i].label);
    assert.equal(await text(t('timer-status')), 'Running', 'Next stage keeps a live audition running');
  }
  await tap(t('timer-next'));
  assert.equal(await text(t('timer-status')), 'Audition complete');
  for (const s of stages) {
    assert.equal(await page.$eval(t(`ran-${s.id}`), (e) => e.checked), false, 'timer cannot complete work');
  }
  await click('Mark as run', `${t('criterion-CR1')} button`);
  const cr1 = AUDITION_KITS.cs.rubric.criteria.find((c) => c.id === 'CR1');
  const completed = (await raw()).audition.cs.segmentsRun;
  assert.ok(cr1.segmentIds.every((id) => completed.includes(id)));
  for (const s of stages) {
    if (!(await page.$eval(t(`ran-${s.id}`), (e) => e.checked))) await tap(t(`ran-${s.id}`));
  }
  await tap(t('timer-reset'));
  assert.equal(await text(t('clock')), first);
  await evalPage(() => document.querySelectorAll('[data-testid^="box-CR"]').forEach((b) => b.dataset.testid.includes('.p') && b.click()));
  await settle();
  assert.equal(await text(t('score-CR1')), '5/5');
  await tap(t('cue-CX2'));
  assert.match(await text(t('objection-bank')), /Said ·/);
  await tap(`${t('question-CQ1')} summary`);
  await tap(`${t('anchors-CQ1')} summary`);
  assert.match(await text(t('anchors-CQ1')), /Sounds like a 5/);
  assert.equal(await page.$eval(t('sync-button'), (e) => e.disabled), false);
  await tap(t('sync-button'));
  await page.waitForSelector(t('toast'));
  assert.match(await text(t('toast')), /synced to the Gate 2 Scorer/);
  let synced = await raw();
  assert.deepEqual(synced.assessment.scores, demoScores, 'sync never changes the six probe scores');
  assert.equal(synced.assessment.trackFlags.cs.deescalationComposure, true);
  assert.equal(synced.assessment.trackFlags.cs.triageLogic, true);
  assert.equal(synced.audition.cs.synced, true);
  await page.screenshot({ path: path.join(output, 'Audition.png') });
  await page.reload();
  await page.waitForSelector(t('audition-view'));
  await tap('#audition-tab-cs');
  assert.match(await text(t('sync-button')), /Synced/);
  assert.equal(await text(t('score-CR1')), '5/5');
  console.log('PASS audition timer (play, pause, next, reset), checkboxes, objection bank, anchors, sync toast, reload');

  /* 7. Sales: the Take 1 vs Take 2 selector drives the Take-2 Jump check */
  await tap('#audition-tab-sales');
  for (const id of ['SA2', 'SA3', 'SA4']) await tap(t(`ran-${id}`));
  await tap(`${t('baseline-SN1')} input[value="none"]`);
  await tap(`${t('baseline-SN2')} input[value="none"]`);
  await tap(`${t('take2-SN1')} input[value="held"]`);
  await tap(`${t('take2-SN2')} input[value="held"]`);
  assert.equal(await page.$eval(t('box-SR1.p3'), (e) => e.checked && e.disabled), true, 'delta boxes are set by the selector');
  await tap(t('box-SR1.p1'));
  assert.match(await text(t('delta-summary')), /Clear jump/);
  assert.match(await text(t('flag-result-take2Jump')), /Feedback used on the second try/i);
  await tap(`${t('take2-SN2')} input[value="faded"]`);
  assert.match(await text(t('flag-result-take2Jump')), /Practice one change/i);
  await tap('#audition-tab-counseling');
  assert.equal(await page.$eval(t('sync-button'), (e) => e.disabled), true, 'Counseling never syncs');
  assert.match(await text(t('mode-banner')), /clinical and program leads/);
  console.log('PASS Take 1 vs Take 2 delta selector and Counseling rehearsal guard');

  /* 8. Scorer shows the synced checks; one-page brief in the heaviest case */
  await go('scorer', t('scorer-view'));
  await evalPage((sel) => [...document.querySelectorAll(sel)].find((b) => b.textContent.startsWith('Customer Success')).click(), `${t('readiness')} [role="group"] button`);
  await settle();
  assert.match(await text(t('readiness')), /Synced from live audition/);
  // Foundation coaching summary with a worst-case score vector, no live peer checks.
  await page.select(`${t('demo-slot')} select`, 'tasha');
  await page.waitForFunction((s) => document.querySelector(s)?.textContent.includes('Practice first'), {}, t('primary-card'));
  await evalPage((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    for (const key of Object.keys(d.assessment.scores)) d.assessment.scores[key] = 1;
    d.assessment.preferredTrack = 'counseling';
    d.assessment.trackFlags = { counseling: { emotionalBoundary: false, recoveryStability: false } };
    d.audition = {};
    localStorage.setItem(k, JSON.stringify(d));
  }, STORAGE_KEY);
  await page.reload();
  await page.waitForSelector(t('scorer-view'));
  await page.waitForFunction((s) => document.querySelector(s)?.textContent.includes('Foundation'), {}, t('primary-card'));
  const longest = [...SOURCING_CHANNELS].sort((a, b) => b.name.length - a.name.length)[0];
  await page.select(t('channel-select'), longest.id);
  await fill(t('notes-input'), 'Observed behavior. '.repeat(40).slice(0, 600), 'HTMLTextAreaElement');
  for (const box of await page.$$(`${t('notes')} label input`)) await box.evaluate((e) => !e.checked && e.click());
  await printOnePage(t('print-brief'), t('printable-brief'), 'Admissions-Brief-Foundation');
  console.log('PASS synced checks shown in the scorer; Foundation brief with full notes prints on one page');

  /* 8b. Work-sample evidence is read-only, and print leaves out nickname and typed notes. */
  await page.click('.new-btn');
  await click('Clear and start fresh');
  await page.waitForSelector(t('locked-panel'));
  await page.select(t('stage-select'), 'post0to6');
  await tap(t('gate1-toggle'));
  await page.select(t('interest-select'), 'counseling');
  for (const dim of order) await tap(`${t(`score-${dim}`)} input[value="1"]`);
  await click('Counseling', `${t('readiness')} [role="group"] button`);
  assert.equal(await page.$(`${t('flag-counseling-recoveryStability')} input`), null);
  assert.match(await text(t('flag-counseling-recoveryStability')), /Not checked/);
  await page.select(t('channel-select'), longest.id);
  await fill(t('alias-input'), 'W'.repeat(24));
  await fill(t('notes-input'), 'Wide words MMMM WWWW. '.repeat(40).slice(0, 600), 'HTMLTextAreaElement');
  await printOnePage(t('print-brief'), t('printable-brief'), 'Coaching-Summary-Foundation');
  console.log('PASS coaching summary prints on one page without including nickname, source or typed notes');

  /* 8c. A pre-release visit is paper practice: no route, shorter run of show, nothing syncs */
  await page.select(t('stage-select'), 'preRelease');
  assert.match(await text(t('locked-panel')), /pre-release visit/i);
  assert.equal(await page.$(t('primary-card')), null);
  assert.equal(await page.$eval(t('print-brief'), (e) => e.disabled), true);
  await go('audition', t('audition-view'));
  await tap('#audition-tab-trades');
  assert.match(await text(t('mode-banner')), /Pre-release staff preview/);
  const skip = AUDITION_KITS.trades.deliveryModes.preReleaseVisit.skipSegments;
  assert.equal(await page.$$eval(`${t('stage-list')} li`, (a) => a.length), AUDITION_KITS.trades.audition.segments.length - skip.length);
  await tap(t('box-TR1.p1'));
  assert.equal(await page.$eval(t('sync-button'), (e) => e.disabled), true);
  assert.equal((await raw()).audition.trades.setting, 'preReleaseVisit');
  await go('scorer', t('scorer-view'));
  console.log('PASS pre-release visit: scoring locked, skipped stages left out, practice boxes never sync');
  await page.select(`${t('demo-slot')} select`, 'carlos');
  await page.waitForFunction((s) => document.querySelector(s)?.textContent.includes('Trades'), {}, t('primary-card'));

  /* 9. Partner fact sheet (unchanged view) */
  await go('sourcing', '.sh-tabs');
  await click('Outreach & Partner Fact Sheet Studio', '[role="tab"]');
  await page.waitForSelector('.sh-fields');
  const vals = {
    RECRUITER_NAME: 'R'.repeat(60),
    COHORT_START_DATE: 'D'.repeat(32),
    FACILITY_OR_PARTNER_NAME: 'P'.repeat(90),
    REGION: 'W'.repeat(50),
    CONTACT_EMAIL: `${'r'.repeat(60)}@${'w'.repeat(25)}.org`,
    CONTACT_PHONE: `1${'9'.repeat(34)}`,
  };
  for (const [k, v] of Object.entries(vals)) await fill(`input[id$="-${k}"]`, v);
  assert.ok(!(await rawText()).includes(vals.CONTACT_EMAIL));
  await printOnePage('.sh-print-box .btn', '.crop-partner-print', 'Partner-Fact-Sheet-Max');
  console.log('PASS maximum-length partner sheet on one page, no contact persistence');

  /* 10. Small screens, mobile navigation, New Assessment */
  const viewports = [[1280, 720], [1024, 768], [768, 900], [320, 700], [360, 800]];
  for (const [width, height] of viewports) {
    await page.setViewport({ width, height });
    for (const [id, selector] of [
      ['dashboard', '.dashboard'],
      ['playbook', '.pb-tabs'],
      ['audition', t('audition-view')],
      ['scorer', t('scorer-view')],
      ['sourcing', '.sh-tabs'],
    ]) {
      await go(id, selector);
      await noOverflow();
    }
  }
  await go('scorer', t('mobile-route-bar'));
  assert.match(await text(t('mobile-route-bar')), /Primary: Trades/);
  await page.screenshot({ path: path.join(output, 'Mobile-Scorer.png') });
  await page.click('.mobile-menu');
  await page.waitForSelector('dialog[open]');
  await page.keyboard.press('Escape');
  await settle();
  await page.click('.new-btn');
  await click('Keep current work');
  assert.equal((await raw()).assessment.demoId, 'carlos');
  await page.click('.new-btn');
  await click('Clear and start fresh');
  await page.waitForSelector(t('scorer-view'));
  assert.equal(await raw(), null);
  assert.equal(await page.$eval(t('alias-input'), (e) => e.value), '');
  await page.reload();
  await page.waitForSelector(t('locked-panel'));
  assert.equal(await evalPage(() => Object.keys(localStorage).length), 0);
  console.log('PASS all five views at five mobile/tablet/laptop widths, mobile route bar, cancel/reset and blank reload');

  /* 10b. Stage 5.3: persona switcher, sourcing sub-tabs, copy toast, extensible tracks */
  await page.setViewport({ width: 1440, height: 980 });
  await go('scorer', t('scorer-view'));
  const people = {
    marcus: ['Software Sales', 'Marcus', 'sales'],
    elena: ['Customer Success', 'Elena', 'cs'],
    devon: ['Counseling', 'Devon', 'counseling'],
    carlos: ['Trades', 'Carlos', 'trades'],
    tasha: ['Software Sales', 'Tasha', 'sales'],
  };
  for (const [id, [track, alias, key]] of Object.entries(people)) {
    await page.select(`${t('demo-slot')} select`, id);
    await page.waitForFunction((s, tx) => document.querySelector(s)?.textContent.includes(tx), {}, t('primary-card'), track);
    assert.equal(await page.$eval(t('alias-input'), (e) => e.value), alias);
    const d = await raw();
    assert.equal(d.assessment.demoId, id);
    assert.ok(Object.values(d.assessment.scores).every((v) => Number.isInteger(v)), `${id} scores`);
    assert.ok(d.notes.length > 0 && d.intake.releaseStage && d.intake.channelId, `${id} tags, stage and channel`);
    assert.ok((await page.$eval(t('notes-input'), (e) => e.value)).length > 20, `${id} coach note`);
    assert.ok(await page.$(`${t('fit-chart')} svg, ${t('fit-chart')} [role="img"], ${t('fit-chart')}`), `${id} chart`);
    assert.equal(await page.$eval(t('stage-select'), (e) => e.value), 'post0to6');
    if (id === 'tasha') assert.match(await text(t('bridge-alerts')), /Digital Agility/);
    if (id === 'elena') assert.match(await text(t('secondary-card')), /Feedback-Loop/);
    if (id === 'marcus') assert.equal(await page.$(t('bridge-alerts')), null);
    assert.match(await page.$eval(t('demo-slot'), (e) => e.textContent), /Fictional|profile|\./);
  }
  // Tasha's Sales audition arrives with her: Take 2 held on both notes.
  await go('audition', t('audition-view'));
  await tap('#audition-tab-sales');
  assert.equal((await raw()).audition.sales.delta.take2.SN1, 'held');
  console.log('PASS five personas populate scores, tags, stage, channel, notes, chart and audition in one click');

  await go('sourcing', '.sh-tabs');
  assert.equal(await page.$$eval('.sh-tabs [role="tab"]', (a) => a.map((x) => x.getAttribute('aria-selected'))).then((v) => v.join()), 'true,false');
  await click('All 28');
  await click('Broad community referrals', '.sh-pill');
  const volume = SOURCING_CHANNELS.filter((c) => c.signalTier === 'High-Volume Broad Intake').length;
  assert.equal(await page.$$eval('.sh-channel', (a) => a.length), volume);
  assert.match(await text('.sh-filters'), /Referral source never changes/);
  assert.equal(await page.$('.sh-gate2-warning'), null);
  await click('Program and work examples', '.sh-pill');
  assert.equal(await page.$$eval('.sh-channel .sh-gate2-warning', (a) => a.length), 0);
  await click('Bay Area', '.sh-pill');
  assert.ok((await page.$$eval('.sh-channel', (a) => a.length)) > 0);
  await click('Clear filters');
  await click('Community custody programs', '.sh-pill');
  assert.equal(await page.$$eval('.sh-channel .sh-tier-access', (a) => a.length), 2);
  assert.match(await text('.sh-channel .sh-gatekeeper dd'), /\S/);
  await click('Use this partner in the studio');
  await page.waitForSelector('.sh-fields');
  assert.equal(await page.$eval('[role="tab"][aria-selected="true"]', (e) => e.textContent.trim()), 'Outreach & Partner Fact Sheet Studio');
  const fields = {
    RECRUITER_NAME: 'Sam Rivera',
    COHORT_START_DATE: 'January 12, 2027',
    CONTACT_EMAIL: 'sam@example.org',
    CONTACT_PHONE: '(510) 555-0100',
  };
  assert.ok(await page.$eval('select[id]', (e) => e.selectedOptions[0].textContent.includes('Partner fact sheet (one page)')));
  assert.equal(await page.$eval('.sh-print-box .btn', (e) => e.disabled), true);
  for (const [k, v] of Object.entries(fields)) await fill(`input[id$="-${k}"]`, v);
  assert.match(await page.$eval('.sh-proof', (e) => e.textContent), /Sam Rivera/);
  assert.equal(await page.$eval('.sh-print-box .btn', (e) => e.disabled), false);
  assert.match(await text('.sh-print-box .btn'), /Print 1-Page Partner Fact Sheet/);
  // Headless Chrome denies real clipboard access, so record what the page asks it to copy.
  await evalPage(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (v) => { window.__copied = v; } } }));
  await click('Copy to Clipboard');
  await page.waitForSelector(t('toast'));
  assert.match(await text(t('toast')), /Copied to your clipboard/);
  assert.match(await evalPage(() => window.__copied), /Sam Rivera/);
  await click('Back to directory');
  await page.waitForSelector('.sh-pill');
  await page.screenshot({ path: path.join(output, 'Sourcing-Directory.png') });
  await click('Outreach & Partner Fact Sheet Studio', '[role="tab"]');
  await page.screenshot({ path: path.join(output, 'Sourcing-Studio.png') });
  console.log('PASS sourcing sub-tabs, pill filters, tier badges, Gate 2 warning, live preview, copy toast');

  await click('Extensible tracks');
  await page.waitForSelector('dialog[open] .ext-tracks');
  assert.match(await text('dialog[open] .ext-tracks'), /AI Operations/);
  await page.screenshot({ path: path.join(output, 'Extensible-Tracks.png') });
  await page.keyboard.press('Escape');
  await settle();
  assert.equal(await page.$('dialog[open]'), null);
  console.log('PASS extensible tracks window opens and closes');
  await page.click('.new-btn');
  await click('Clear and start fresh');
  await page.setViewport({ width: 360, height: 800 });

  /* 11. Same-draft edits preserve tab-local text; a replacement or reset does not. */
  await go('scorer', t('scorer-view'));
  await page.select(`${t('demo-slot')} select`, 'marcus');
  await fill(t('alias-input'), 'Custom demo nickname');
  await fill(t('notes-input'), 'Old tab note', 'HTMLTextAreaElement');
  const other = await browser.newPage();
  other.setDefaultTimeout(8000);
  other.on('dialog', (d) => d.accept());
  await other.goto(`${url}#/scorer`, { waitUntil: 'domcontentloaded' });
  await other.waitForSelector(t('primary-card'));
  const beforeChannel = await page.$eval(t('channel-select'), (e) => e.value);
  const changedChannel = SOURCING_CHANNELS.find((c) => c.id !== beforeChannel).id;
  await other.select(t('channel-select'), changedChannel);
  await page.bringToFront();
  await page.waitForFunction((selector, channel) => document.querySelector(selector)?.value === channel, { polling: 100 }, t('channel-select'), changedChannel);
  assert.equal(await page.$eval(t('alias-input'), (e) => e.value), 'Custom demo nickname');
  assert.equal(await page.$eval(t('notes-input'), (e) => e.value), 'Old tab note');
  await other.select(`${t('demo-slot')} select`, 'elena');
  await page.waitForFunction((sel) => document.querySelector(sel)?.value === 'Elena', { polling: 100 }, t('alias-input'));
  assert.equal(await page.$eval(t('notes-input'), (e) => e.value), '');
  await fill(t('notes-input'), 'Replacement tab note', 'HTMLTextAreaElement');
  await go('audition', t('audition-view'));
  await tap(t('timer-play'));
  assert.equal(await text(t('timer-status')), 'Running');
  await other.$eval('.new-btn', (e) => e.click());
  await other.waitForSelector('dialog[open] .modal-buttons .primary');
  await other.$eval('dialog[open] .modal-buttons .primary', (e) => e.click());
  await page.bringToFront();
  await page.waitForFunction((k, timer) => !localStorage.getItem(k) && document.querySelector(timer)?.textContent.trim() !== 'Running', { polling: 100 }, STORAGE_KEY, t('timer-status'));
  await go('scorer', t('locked-panel'));
  assert.equal(await page.$eval(t('alias-input'), (e) => e.value), '');
  assert.equal(await page.$eval(t('notes-input'), (e) => e.value), '');
  assert.equal(await raw(), null);
  await other.close();
  console.log('PASS cross-tab edits preserve local text; replacement and reset clear it; reset stops the timer');

  /* 12. Storage denied: still usable in memory */
  const bad = await browser.newPage();
  await bad.evaluateOnNewDocument(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Storage blocked', 'SecurityError');
      },
    }),
  );
  await bad.goto(`${url}#/scorer`);
  await bad.waitForSelector('.storage-warn');
  await bad.select(`${t('demo-slot')} select`, 'elena');
  await bad.waitForSelector(t('primary-card'));
  await bad.close();
  console.log('PASS denied-storage fallback');

  if (process.env.OFFLINE) {
    const file = await browser.newPage();
    const fileNetwork = [];
    const fileErrors = [];
    file.on('request', (r) => { if (/^https?:/.test(r.url())) fileNetwork.push(r.url()); });
    file.on('pageerror', (e) => fileErrors.push(e.message));
    await file.goto(`${pathToFileURL(path.join(root, index)).href}#/scorer`);
    await file.waitForSelector(`${t('demo-slot')} select`);
    await file.select(`${t('demo-slot')} select`, 'tasha');
    await file.waitForSelector(t('primary-card'));
    assert.deepEqual(fileNetwork, []);
    assert.deepEqual(fileErrors, []);
    await file.close();
    console.log('PASS direct file opening and persona load with zero HTTP(S) requests');
  }

  const foreign = network.filter((x) => !x.startsWith(url));
  assert.equal(foreign.length, 0);
  assert.deepEqual(
    network.filter((x) => !initialRequests.includes(x)),
    [],
  );
  assert.deepEqual(errors, []);
  console.log('PASS no runtime exceptions, no console errors, no external requests, no non-static workflow requests');
} finally {
  await browser?.close();
  server.close();
}
