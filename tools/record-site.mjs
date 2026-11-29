// Records two short clips of the live site for the demo video, as frames with time marks (like record-break.mjs):
//   fallback    the practice check in a Chrome with no Gemini Nano. Firebase AI Logic (prefer on device) falls back to
//               Gemini in the cloud; the page says so, and the made-up entries are sorted there. About 2 cloud calls.
//   phonecheck  the step-by-step phone check: iPhone chosen, the places answered, the plan made in the page. No cloud.
// Only made-up practice data is on screen.
// The fallback clip uses the kept test profile, started with Puppeteer's usual flags: those leave Gemini Nano switched
// off, and the profile is one Google's App Check (reCAPTCHA) accepts. A fresh, empty profile was refused by App Check on
// November 28, and the page then sorted by code only, which is no fallback at all. The phone check uses a fresh,
// empty profile, thrown away afterwards.
//   node tools/record-site.mjs [--out=C:/spare-key-data/video-2] [--only=fallback|phonecheck]
import puppeteer from 'puppeteer-core';
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { CHROME, NANO_PROFILE } from './chrome-args.mjs';

const OUT = (process.argv.find(a => a.startsWith('--out=')) || '--out=C:/spare-key-data/video-2').slice(6);
const ONLY = (process.argv.find(a => a.startsWith('--only=')) || '--only=').slice(7);
const SITE = 'https://spare-key-app.web.app';
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function record(name, run, keptProfile = null) {
  const dir = path.join(OUT, name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const profile = keptProfile || mkdtempSync(path.join(tmpdir(), 'sk-site-'));
  const t0 = Date.now();
  const marks = {};
  const mark = (what, extra = {}) => { marks[what] = +((Date.now() - t0) / 1000).toFixed(2); Object.assign(marks, extra); console.log(`${name} ${marks[what].toFixed(1).padStart(6)} ${what}`); };
  const frames = [];
  // Not headless: reCAPTCHA (App Check) turns a headless Chrome away.
  const extra = ['--window-size=560,1100', '--no-first-run', '--no-default-browser-check', '--hide-crash-restore-bubble'];
  // The kept profile runs with Chrome's background networking left on (App Check's reCAPTCHA wants it) and with
  // OptimizationHints still off, which is what keeps Gemini Nano out of this browser.
  const browser = keptProfile
    ? await puppeteer.launch({ executablePath: CHROME, headless: false, defaultViewport: null, ignoreDefaultArgs: true,
      args: [`--user-data-dir=${profile}`, ...puppeteer.defaultArgs({ headless: false }).filter(a => a !== '--disable-background-networking' && a !== 'about:blank'), ...extra] })
    : await puppeteer.launch({ executablePath: CHROME, headless: false, userDataDir: profile, defaultViewport: null, args: extra });
  try {
    const page = (await browser.pages())[0] || await browser.newPage();
    await page.setViewport({ width: 520, height: 1000, deviceScaleFactor: 1.5 });
    await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
    const s = await page.createCDPSession();
    s.on('Page.screencastFrame', ({ data, sessionId, metadata }) => {
      const file = `${String(frames.length).padStart(5, '0')}.jpg`;
      writeFileSync(path.join(dir, file), Buffer.from(data, 'base64'));
      frames.push({ file, t: +(((metadata.timestamp ? metadata.timestamp * 1000 : Date.now()) - t0) / 1000).toFixed(3) });
      s.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    });
    await s.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1 });
    await run(page, mark);
    await sleep(600);
    await s.send('Page.stopScreencast').catch(() => {});
  } finally {
    writeFileSync(path.join(dir, 'frames.json'), JSON.stringify(frames));
    const file = path.join(OUT, 'marks.json');
    const all = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
    all[name] = marks;
    writeFileSync(file, JSON.stringify(all, null, 1));
    await browser.close().catch(() => {});
    if (!keptProfile) try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome may still hold a file for a moment */ }
  }
}

if (!ONLY || ONLY === 'fallback') await record('fallback', async (page, mark) => {
  await page.goto(`${SITE}/panel-demo.html?mode=live`, { waitUntil: 'networkidle2' });
  await page.waitForSelector('#screen-start:not([hidden]) #start', { visible: true, timeout: 60000 });
  await page.waitForFunction(() => { const t = document.getElementById('where-line')?.textContent || ''; return /Gemini/.test(t) && !/Checking for/i.test(t); }, { timeout: 120000 });
  const where = await page.$eval('#where-line', e => e.textContent.trim());
  if (!/not in this browser/.test(where)) throw new Error(`This Chrome has Gemini Nano, so there is no fallback to record: "${where}"`);
  mark('start screen', { whereLine: where });
  await sleep(3500);
  await page.click('#start');
  mark('started');
  await page.waitForSelector('#screen-results:not([hidden])', { timeout: 120000 });
  mark('results');
  await sleep(1500);
  // The page's own line that says who sorted the entries. It is the proof of the fallback, so the clip is only kept
  // when it names Gemini in the cloud.
  const sorted = await page.evaluate(() => {
    const el = document.getElementById('sorted-line');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return el ? el.textContent.trim() : '';
  });
  if (!/Sorted by Gemini in the cloud/.test(sorted)) throw new Error(`The cloud did not sort the entries this time, so this is not a fallback clip: "${sorted}"`);
  await sleep(1200);
  mark('sorted line', { sortedLine: sorted });
  await sleep(4500);
  mark('end');
  console.log('where:', where);
  console.log('sorted:', sorted);
}, NANO_PROFILE);

if (!ONLY || ONLY === 'phonecheck') await record('phonecheck', async (page, mark) => {
  let sent = 0, loaded = false;
  page.on('request', r => { if (loaded && !r.url().startsWith('data:')) sent++; });
  await page.goto(`${SITE}/phone-check.html`, { waitUntil: 'networkidle0' });
  loaded = true;
  mark('start');
  await sleep(2000);
  await page.click('input[name="os"][value="iphone"]');
  await page.waitForSelector('.place');
  mark('iphone chosen');
  await sleep(1800);
  // Answer each place the way a person would: one tap, a short pause, the next.
  const places = await page.$$eval('.place', list => list.map(fs => fs.querySelector('legend').textContent.trim()));
  for (const [i, title] of places.entries()) {
    const v = title === 'Find My' ? 'yes' : title === 'Family' ? 'not_sure' : 'no';
    await page.evaluate((i, v) => { const fs = document.querySelectorAll('.place')[i]; fs.scrollIntoView({ behavior: 'smooth', block: 'center' }); fs.querySelector(`input[value="${v}"]`).click(); }, i, v);
    await sleep(i < 2 ? 900 : 250);
  }
  mark('answered');
  await page.evaluate(() => document.querySelector('input[name="q-safe_to_change_now"][value="not_sure"]')?.click());
  await page.evaluate(() => document.querySelector('#make-plan').scrollIntoView({ behavior: 'smooth', block: 'center' }));
  await sleep(1200);
  await page.click('#make-plan');
  await page.waitForSelector('#plan .plan', { timeout: 30000 });
  await page.evaluate(() => document.querySelector('#plan').scrollIntoView({ behavior: 'smooth', block: 'start' }));
  await sleep(1200);
  mark('plan');
  await sleep(2500);
  await page.evaluate(() => window.scrollBy({ top: 380, behavior: 'smooth' }));
  await sleep(2500);
  mark('end', { requestsAfterLoad: sent });
  console.log(`requests after the page loaded: ${sent}`);
});
console.log('footage in', OUT);
