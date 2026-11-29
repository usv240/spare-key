// Builds the demo video from the footage tools/record-demo.mjs saved (the real extension on the practice pages), slides
// drawn here, and narration with burned-in captions. Every number is from README.md "Results" and docs/evidence/.
//   voice: edge-tts (Microsoft neural voice; only the narration text below is sent to Microsoft's speech service)
//   The script is docs/video-script.md. Footage: record-demo.mjs, record-break.mjs, record-site.mjs, android-real-clip.mjs.
//   node tools/make-video.mjs [--out=C:/spare-key-data/video-2] [--voice=en-US-AvaNeural] [--rate=+4%]
// Writes <out>/spare-key-demo.mp4 (1920x1080, 30 fps) and <out>/spare-key-demo.srt.
import puppeteer from 'puppeteer-core';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { CHROME } from './chrome-args.mjs';

const args = process.argv.slice(2);
const opt = (name, dflt) => (args.find(a => a.startsWith(`--${name}=`)) || `--${name}=${dflt}`).split('=').slice(1).join('=');
const OUT = opt('out', 'C:/spare-key-data/video');
const VOICE = opt('voice', 'en-US-AvaNeural');
const RATE = opt('rate', '+4%');
const W = 1920, H = 1080, FPS = 30;
const work = path.join(OUT, 'build');
mkdirSync(work, { recursive: true });
const FONTS = path.join(OUT, 'fonts');
if (!existsSync(path.join(FONTS, 'AtkinsonHyperlegibleNext.ttf'))) throw new Error(`Convert extension/fonts/AtkinsonHyperlegibleNext-latin.woff2 to ${FONTS}/AtkinsonHyperlegibleNext.ttf (fontTools)`);
const run = (cmd, a) => execFileSync(cmd, a, { stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20 }).toString();
const ff = a => run('ffmpeg', ['-y', '-loglevel', 'error', ...a]);
const duration = f => parseFloat(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]));
const esc = p => p.replace(/\\/g, '/').replace(':', '\\:');
const read = f => JSON.parse(readFileSync(f, 'utf8'));
const M = read(path.join(OUT, 'marks.json'));

// ---- The script (docs/video-script.md): one story, Jordan's ---------------------------------------------------------
// A scene is its narration and its parts. `say` is a string, or strings with a pause between them. A part is a full
// slide ({ slide }) or footage shown in the frame on the right, beside the scene's heading: { src, from, to } for saved
// frames (from..to on that recording's clock), or { clip, from, to } for a video file. `len` fixes a part's seconds;
// parts without it share the time that is left, by how long their footage runs. `hold` adds quiet seconds at the end.
// Every number said or shown comes from the recording it sits on, or from docs/evidence.
const B = M.break || null, F = M.fallback || null, P = M.phonecheck || null;
const num = (line, re) => Number((String(line || '').match(re) || [])[1] || 0);
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen'];
const word = n => WORDS[n] ?? String(n);
// "Break the pages first" (tools/record-break.mjs): the page's own result lines.
const drift = B && (() => {
  const w = B.lines?.without || '', f = B.lines?.withFix || '';
  return { code: num(w, /code reader read (\d+)/), total: num(w, /read \d+ of (\d+)/), nano: num(w, /read (\d+) more/), not: num(w, /(\d+) could not be read/), fixed: num(f, /code reader read (\d+)/) };
})();
// The extension recording's own count under "What left this computer": "Requests holding a name ...: 0 of 11".
// Read from the frames of the take of November 28; look again after a new recording.
const LEDGER_REQUESTS = 11;
const PHONE_CLIP = path.join(OUT, 'android-practice.mp4');
const REAL_PHONE = args.includes('--real-phone');
const REAL_CLIP = path.join(OUT, 'android-real.mp4');
const REAL_RUN = read('docs/evidence/android-real.json').runs.at(-1);
// The rules judge only the first 3:00. The build stops, before the long encode, when the scenes add up to more.
const MAX_SECONDS = 175;
// The white frame on the right. The extension's panel is 456 wide and fills the height. A page recorded at 520 wide
// gets a wider frame, so its words are large enough to read (its top 900 px or so are shown). The phone clips keep
// their own shape.
const PANEL_FRAME = { top: 24, height: 1032, width: 456 }, SITE_FRAME = { top: 24, height: 1032, width: 600 }, PHONE_FRAME = { top: 86, height: 907, width: 456 };
const EMU_CLIP = path.join(OUT, 'android-practice-emu.mp4');
const site = (src, from, to, len) => ({ src, from, to, len, frame: SITE_FRAME });

// A part with `zoom` shows one area of its footage ({ x, y, w, h } in the footage's own pixels) enlarged, in a frame
// sized to fit it: the moment a judge should read. The areas below are for the takes of November 28; a new recording
// needs them looked at again.
const ZOOM = {
  samCard: { x: 20, y: 565, w: 680, h: 465 },        // Sam's shared location, in the results
  theySee: { x: 50, y: 578, w: 620, h: 560 },        // "What they would see: Sam may notice ..."
  request: { x: 15, y: 905, w: 690, h: 610 },        // "... 0 of 11", and the request with its finding codes
  sortedInCloud: { x: 15, y: 800, w: 1010, h: 285 }, // "Sorted by Gemini in the cloud (gemini-3.5-flash-lite) ..."
  driftResult: { x: 15, y: 220, w: 1010, h: 680 },   // the result line, and "10 checks done, 2 not checked"
  phonePlan: { x: 25, y: 705, w: 1030, h: 755 },     // the practice plan's first step, with its warning
};
const scenes = [
  { key: 'hook', say: 'Imagine leaving an abusive partner, but they can still see your location, read your mail, or open your accounts. Even changing your password may not be enough. Meet Spare Key.',
    parts: [{ slide: 'hook' }] },

  { key: 'find', head: 'One check. Thirteen settings pages.', hold: 1.5,
    nums: [['13', 'settings pages'], ['24 of 24', 'planted ways in found'], ['0', 'settings changed']],
    say: 'Meet Jordan, our fictional example. Instead of searching thirteen settings pages, Jordan runs one read-only check. Code reads the pages and Gemini Nano sorts what it finds, on this device. Spare Key finds all 24 planted ways in, including a shared location, forwarded mail, and signed-in devices.',
    parts: [
      { src: 'panel', from: M.safety - 0.5, to: M.safety + 3, len: 2.4 },                       // the first screen, Quick exit at the top
      { src: 'panel', from: M.start - 0.3, to: M.results - 0.5, len: 6.5, tab: 'tab-1', blank: true },   // the pages opening
      { src: 'panel', from: M.results, to: M.finding - 0.2 },                                   // the results, down to Sam's shared location
      { src: 'panel', from: M.finding - 0.5, to: M.finding - 0.15, len: 4, zoom: ZOOM.samCard },   // Sam can see Jordan's location
    ] },

  { key: 'moment', head: 'Removing a way in can alert the other person.', note: 'Eleven safety rules in code check every plan.', gap: 0.8, hold: 3.5,
    say: ['But finding the access is only half the problem. Removing it could alert Sam.',
      'Jordan says now is not a good time for changes. So Spare Key helps Jordan record what is there, reach an advocate, and delay the changes Sam might notice. Gemini Nano even writes what Sam might see, privately, on this device.'],
    parts: [
      { src: 'panel', from: M.finding, to: M.sheet + 0.3, len: 5.5 },                           // Sam's share, and what removing it does
      { src: 'panel', from: M.questions, to: M.plan + 1.2, len: 5 },                            // "not a good time", then the plan
      { src: 'panel', from: M.plan + 1.2, to: M['plan end'], len: 4.5,                          // screenshots, an advocate, what waits
        over: { note: 'The plan also says where to keep the record: where the other person cannot see it. Eleven safety rules in code check every plan.' } },
      { src: 'panel', from: M['they see'] - 1, to: M['they see'] + 1.5, len: 1.6 },             // "What would they see?" pressed
      { src: 'panel', from: M['they seen'] - 5.5, to: M['they seen'] - 3, len: 2.3 },           // the answer, in its place in the plan
      { src: 'panel', from: M['they seen'] - 1, to: M['they seen'], zoom: ZOOM.theySee,         // what Sam would see, large and held
        over: { note: 'Written by Gemini Nano, on this computer. The plan says: leave it for now, and screenshot it.' } },
    ] },

  { key: 'hybrid', head: 'Private pages stay on the device. The cloud gets codes.', hold: 3,
    sub: '<table class="modes"><tr><td>Pages and names</td><td><code>ONLY_ON_DEVICE</code></td></tr><tr><td>Finding codes</td><td><code>ONLY_IN_CLOUD</code></td></tr><tr><td>Fictional or public text</td><td><code>PREFER_ON_DEVICE</code></td></tr></table>',
    note: 'App Check on every cloud call. The server checks the inputs again.',
    say: `This is why Spare Key uses Firebase AI Logic. Private pages stay on the device, with Gemini Nano. Gemini in the cloud orders the plan from finding codes, not names. ${word(LEDGER_REQUESTS).replace(/^./, c => c.toUpperCase())} requests in this run. Not a single name. For fictional or public text, the same call falls back to the cloud when a device has no Gemini Nano.`,
    parts: [
      { src: 'panel', from: M.hood + 0.4, to: M.hood + 4.5, len: 6 },                           // where each step runs
      { src: 'panel', from: M.ledger - 3.3, to: M.ledger - 0.15, len: 3.5 },                    // what left this computer
      { src: 'panel', from: M.ledger - 0.4, to: M.ledger - 0.15, len: 5.5, zoom: ZOOM.request,  // the count, and a real request
        over: { sub: null, nums: [[String(LEDGER_REQUESTS), 'requests in this run'], ['0', 'held a name']], note: 'Finding codes, not names: <code>google.devices.other</code>' } },
      ...(F ? [site('fallback', F['start screen'], F.started, 3), site('fallback', F['sorted line'] - 0.6, F['sorted line'] + 1.5, 2),
        { src: 'fallback', from: F.end - 0.6, to: F.end - 0.2, zoom: ZOOM.sortedInCloud,          // no Gemini Nano: the cloud sorted the entries
          over: { sub: null, note: 'A Chrome with no Gemini Nano. The same call, <code>PREFER_ON_DEVICE</code>, was answered by Gemini in the cloud. The entries are made up.' } }] : []),
    ] },

  ...(drift ? [(() => {
    const row = shown => [[`${drift.code} of ${drift.total}`, 'checks read by code alone', shown < 1], [`${drift.code + drift.nano} of ${drift.total}`, 'checks read with Gemini Nano', shown < 2], [`${drift.fixed} of ${drift.total}`, 'checks read after the fix', shown < 3]];
    const not = drift.not ? ` The ${drift.not} it could not read ${drift.not === 1 ? 'is' : 'are'} listed as not checked.` : '';
    return { key: 'change', head: 'Websites change. Spare Key adapts.', hold: 2.5, nums: row(0), note: 'AI recovers what code cannot.',
      say: `When websites change, readers break. Here, code reads only ${word(drift.code)} checks. Gemini Nano recovers ${word(drift.nano)} more, entirely on the device. ${drift.not ? `The remaining ${word(drift.not)} ${drift.not === 1 ? 'is' : 'are'} marked not checked. ` : ''}A fix fetched from Firebase Remote Config restores all ${word(drift.fixed)}, without an app update.`,
      parts: [
        { ...site('break', B['break chosen'] - 0.5, B['break chosen'] + 3, 2.6), over: { nums: row(0) } },                    // all four changes chosen
        { ...site('break', B['break chosen'] + 3, B['break results'] - 0.5, 2.4), over: { nums: row(1) } },                   // code alone
        { src: 'break', from: B['break results'] + 0.5, to: B['break results'] + 1.1, len: 6.5, zoom: ZOOM.driftResult,       // the result line, large
          over: { nums: row(2), note: `AI recovers what code cannot.${not}` } },
        { ...site('break', B['fix chosen'] - 0.5, B['fix chosen'] + 2, 2.2), over: { nums: row(2), note: `AI recovers what code cannot.${not}` } },   // the fix ticked
        { ...site('break', B['fix chosen'] + 2, B['fix results'] - 0.5, 1.6), over: { nums: row(2) } },
        { ...site('break', B['fix results'] + 0.4, B['fix read']), over: { nums: row(3) } },                                  // every check read again
      ] };
  })()] : []),

  // The phone. With <out>/android-real.mp4 (tools/android-real-clip.mjs) it is the real check on a real phone, the
  // list of apps blurred, with that phone's numbers from docs/evidence/android-real.json. Otherwise it is the made-up
  // practice phone, and "a real phone" is said only with --real-phone.
  ...(existsSync(REAL_CLIP) ? [{ key: 'phone', head: 'The same check, on the phone itself.', hold: existsSync(EMU_CLIP) ? 2.5 : 0,
    nums: [[String(REAL_RUN.appsWithAccess), 'apps with special access read'], [String(REAL_RUN.listed), 'listed for review'], ['Nano 4 Fast', 'Gemini Nano, on the phone']],
    note: 'App names blurred for privacy.',
    say: `But what about the phone itself? On this real Android phone, Spare Key lists ${word(REAL_RUN.listed)} apps for review, from the special access each one holds. Gemini Nano 4 sorts them on the phone, and only finding types reach the cloud. The same plan rules apply.`,
    parts: [{ clip: REAL_CLIP, from: 0, to: duration(REAL_CLIP), frame: PHONE_FRAME },
      // The practice phone's plan (tools/android-record.mjs on the emulator), cropped to the real clip's shape, then
      // its first step enlarged: on a phone, the plan says not to use a screenshot.
      ...(existsSync(EMU_CLIP) ? [
        // The plan stands still from about 94.5 to 97.5 s of that recording, then scrolls: both parts stay inside that.
        { clip: EMU_CLIP, from: 94.6, to: 95.6, len: 2.4, frame: PHONE_FRAME, crop: 'crop=1080:2187:0:112',
          over: { nums: null, note: 'The plan, on the practice phone: a made-up example, so no real app is shown.' } },
        { clip: EMU_CLIP, from: 95.6, to: 97, len: 5, crop: 'crop=1080:2187:0:112', zoom: ZOOM.phonePlan,
          over: { nums: null, note: 'The plan, on the practice phone: a made-up example. On a phone, a screenshot stays on that phone, so the plan asks for another way to keep a record.' } }] : [])] }]
  : existsSync(PHONE_CLIP) ? [{ key: 'phone', head: 'The same check, on the phone itself.', note: `${REAL_PHONE ? 'A real phone. ' : ''}A made-up practice phone, so no real app is shown.`,
    say: `But what about the phone itself? The Android app${REAL_PHONE ? ', here on a real phone,' : ''} sorts the apps with Gemini Nano on the phone, and the cloud never sees an app’s name. The same plan rules apply.`,
    parts: [{ clip: PHONE_CLIP, from: 41, to: 100, frame: PHONE_FRAME }] }] : []),

  ...(P ? [{ key: 'anyphone', head: 'No Gemini Nano? Still useful.',
    sub: `The step-by-step phone check, for iPhone or Android.${P.requestsAfterLoad === 0 ? ' Requests sent after the page loaded: 0.' : ''}`,
    say: 'Even without Gemini Nano, the step-by-step phone check makes a plan right in the browser, and sends your answers nowhere.',
    parts: [site('phonecheck', P.start + 0.5, P['iphone chosen'] + 1.2, 2.2), site('phonecheck', P.answered - 2.5, P.answered, 1.6), site('phonecheck', P.plan - 0.6, P.end)] }] : []),

  { key: 'evidence', say: 'Researchers who checked 44 survivors found a risk for 23. In our tests, a plain chatbot said to record settings first in just 7 of 38 situations. Spare Key’s plans do in all 38. Every run is in the repository.',
    parts: [{ slide: 'evidence' }] },

  { key: 'outcome', head: 'Jordan’s plan.', sub: 'Who still has access. What to record, and where to keep it. Who to talk to. What waits.',
    say: 'Jordan now knows who still has access, what to record, who to talk to, and which changes should wait.',
    parts: [{ src: 'panel', from: M.plan + 0.3, to: M.plan + 6 }] },
  { key: 'close', hold: 2, say: 'Because leaving should mean leaving digitally, too.', parts: [{ slide: 'close' }] },
];

// ---- Slides -------------------------------------------------------------------------------------------------------
const font = f => pathToFileURL(path.resolve('extension/fonts', f)).href;
const base = `
@font-face { font-family: Atkinson; src: url("${font('AtkinsonHyperlegibleNext-latin.woff2')}"); font-weight: 200 800; }
:root { --bg: #F7F4EE; --surface: #FFFFFF; --ink: #1F2328; --ink-2: #4A5058; --line: #DDD7CC; --accent: #2F5D50; --tint: #E3ECE8; --caution: #8A5200; --caution-bg: #FBF1E1; }
* { box-sizing: border-box; }
html, body { margin: 0; width: ${W}px; height: ${H}px; background: var(--bg); color: var(--ink); font-family: Atkinson, system-ui, sans-serif; }
.slide { position: absolute; inset: 0; padding: 96px 140px 200px; display: flex; flex-direction: column; justify-content: center; }
h1 { font-size: 68px; line-height: 1.08; font-weight: 700; letter-spacing: -0.02em; margin: 0; max-width: 1560px; text-wrap: balance; }
.lede { font-size: 32px; line-height: 1.4; color: var(--ink-2); margin: 26px 0 0; max-width: 1380px; }
.brand { display: flex; align-items: center; gap: 16px; font-weight: 700; font-size: 30px; color: var(--ink); }
.brand svg { width: 44px; height: 44px; }
code { font-family: Atkinson; font-weight: 700; font-size: 0.82em; background: var(--tint); color: var(--accent); padding: 4px 10px; border-radius: 6px; }
`;
const key = '<svg viewBox="0 0 24 24" fill="none" stroke="#2F5D50" stroke-width="2.4" stroke-linecap="round"><circle cx="7.5" cy="12" r="4.5"/><path d="M12 12h10M18 12v4M21 12v3"/></svg>';
// The left side of a footage part: the scene's heading, its numbers and a small note, over the space the footage does
// not use. The footage sits on the right, in a white frame of its own shape. `blank` leaves the left side empty, for a
// part that puts the scan tab there.
// Beside a wide (zoomed) frame the column is narrow: the heading is smaller and the numbers stack, each on one line.
// A number marked as waiting shows a dash until its part of the scene.
const side = ({ head, sub, nums, note }, frame, blank) => `<style>${base}
.slide { right: ${frame.width + 184}px; padding: 96px ${frame.width > 800 ? 40 : 60}px 200px 140px; }
h1 { font-size: ${frame.width > 800 ? 44 : frame.width > 500 ? 54 : 60}px; }
.lede { font-size: 29px; line-height: 1.5; }
.nums { display: grid; grid-template-columns: repeat(${frame.width > 800 ? 1 : (nums || []).length || 1}, 1fr); gap: ${frame.width > 800 ? 14 : 22}px; margin-top: 40px; }
.num { background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: ${frame.width > 800 ? '16px 22px' : '24px 26px'}; ${frame.width > 800 ? 'display: flex; align-items: baseline; gap: 18px;' : ''} }
.num b { display: block; font-size: ${frame.width > 800 ? 40 : frame.width > 500 ? 50 : 58}px; font-weight: 800; letter-spacing: -0.03em; line-height: 1; color: var(--accent); white-space: nowrap; }
.num span { display: block; font-size: ${frame.width > 800 ? 22 : 23}px; line-height: 1.35; color: var(--ink-2); margin-top: ${frame.width > 800 ? 0 : 12}px; }
.num.wait b { color: var(--line); }
.note { font-size: ${frame.width > 800 ? 23 : 25}px; line-height: 1.45; color: var(--ink-2); margin: 30px 0 0; }
.modes { border-collapse: collapse; margin-top: 4px; font-size: 29px; }
.modes td { padding: 9px 26px 9px 0; }
.frame { position: absolute; right: 120px; top: ${frame.top}px; width: ${frame.width}px; height: ${frame.height}px; border-radius: 18px; background: var(--surface); box-shadow: 0 18px 50px rgba(31,35,40,.16); }
</style><div class="frame"></div>${blank ? '' : `<div class="slide"><div class="brand">${key}Spare Key</div><h1 style="margin-top:36px">${head || ''}</h1>${sub ? `<div class="lede">${sub}</div>` : ''}${nums ? `<div class="nums">${nums.map(([n, t, wait]) => `<div class="num${wait ? ' wait' : ''}"><b>${wait ? '&mdash;' : n}</b><span>${t}</span></div>`).join('')}</div>` : ''}${note ? `<p class="note">${note}</p>` : ''}</div>`}`;
const SLIDES = {
  hook: `<style>${base}
h1 { font-size: 104px; }
.q { font-size: 64px; font-weight: 700; color: var(--accent); margin-top: 22px; letter-spacing: -0.01em; }
.still { display: flex; gap: 22px; margin-top: 70px; }
.chip { background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 24px 30px; font-size: 32px; font-weight: 700; }
.chip span { display: block; font-size: 24px; font-weight: 400; color: var(--ink-2); margin-top: 6px; }
</style><div class="slide"><div class="brand">${key}Spare Key</div>
<h1 style="margin-top:44px">You left.</h1>
<div class="q">Did they lose access?</div>
<div class="still">
<div class="chip">Your location<span>still shared</span></div>
<div class="chip">Your mail<span>still copied</span></div>
<div class="chip">Your account<span>still signed in</span></div>
</div></div>`,
  evidence: `<style>${base}
.row { display: grid; grid-template-columns: 1fr 1.55fr; gap: 36px; margin-top: 50px; max-width: 1640px; }
.c { background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 34px 38px; }
.c.us { border: 2px solid var(--accent); }
.k { font-size: 22px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--ink-2); }
.n { font-size: 96px; font-weight: 800; letter-spacing: -0.03em; line-height: 1; margin-top: 18px; }
.t { font-size: 26px; line-height: 1.42; color: var(--ink-2); margin-top: 14px; }
.cite { font-size: 21px; color: var(--ink-2); margin-top: 14px; }
.bar { display: grid; grid-template-columns: 250px 1fr 190px; align-items: center; gap: 22px; margin-top: 22px; font-size: 28px; }
.track { height: 40px; border-radius: 8px; background: #ECE7DD; overflow: hidden; }
.fill { height: 100%; border-radius: 8px; background: var(--ink-2); }
.us .fill.sk { background: var(--accent); }
.bar b { font-size: 46px; font-weight: 800; letter-spacing: -0.02em; white-space: nowrap; }
.bar.sk b { color: var(--accent); }
.zero { margin-top: 26px; padding-top: 22px; border-top: 1px solid var(--line); font-size: 25px; color: var(--ink-2); }
.zero b { color: var(--accent); font-size: 34px; }
.foot { font-size: 23px; line-height: 1.45; color: var(--ink-2); margin: 28px 0 0; max-width: 1640px; }
</style><div class="slide"><h1>A real problem. Measured results.</h1>
<div class="row">
<div class="c"><div class="k">The problem</div><div class="n">23 of 44</div><div class="t">survivors had a real risk on their devices or accounts when a clinic team checked them.</div><div class="cite">Havron and others, USENIX Security 2019</div></div>
<div class="c us"><div class="k">Plans that start with a record of the settings</div>
<div class="bar"><span>A plain chatbot</span><div class="track"><div class="fill" style="width:${(7 / 38 * 100).toFixed(1)}%"></div></div><b>7 of 38</b></div>
<div class="bar sk"><span>Spare Key</span><div class="track"><div class="fill sk" style="width:100%"></div></div><b>38 of 38</b></div>
<div class="zero"><b>0 of 21</b> test requests to the cloud held a name, email, phone number, device or place.</div></div>
</div>
<p class="foot">Tests on made-up situations. The chatbot’s answers were read against a written rubric by an AI reviewer. This measures one step of a plan, not how things turn out for a person. Review by advocates and survivors is the next step.</p></div>`,
  close: `<style>${base}
.slide { justify-content: center; }
.big { display: flex; align-items: center; gap: 24px; font-size: 54px; font-weight: 800; letter-spacing: -0.01em; }
.big svg { width: 60px; height: 60px; }
h1 { font-size: 88px; margin-top: 36px; max-width: 1500px; }
.links { margin-top: 40px; font-size: 34px; line-height: 1.6; color: var(--ink-2); }
.links b { color: var(--ink); }
.hot { margin-top: 36px; display: inline-block; background: var(--caution-bg); color: var(--caution); font-size: 30px; font-weight: 700; padding: 16px 24px; border-radius: 12px; }
</style><div class="slide"><div class="big">${key}Spare Key</div>
<h1>Leaving should mean leaving digitally, too.</h1>
<div class="links">Free. Read-only. Chrome and Android.<br><b>spare-key-app.web.app</b><br>Built with Firebase AI Logic</div>
<div><span class="hot">National Domestic Violence Hotline: 1-800-799-7233</span></div></div>`,
};
// One side slide for each footage part. A zoomed part gets a frame that fits its area, as large as leaves room for
// the words on the left and the captions below (at most 1040 x 800).
const zoomFrame = z => { const k = Math.min(1040 / z.w, 800 / z.h), width = 2 * Math.round(z.w * k / 2) + 16, height = 2 * Math.round(z.h * k / 2) + 16; return { width, height, top: Math.max(40, Math.round((900 - height) / 2)) }; };
for (const s of scenes) s.parts.forEach((p, i) => { if (!p.slide) { if (p.zoom) p.frame = zoomFrame(p.zoom); p.frame ||= PANEL_FRAME; p.bg = `side-${s.key}-${i}`; SLIDES[p.bg] = side({ ...s, ...(p.over || {}) }, p.frame, p.blank); } });

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files'] });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  for (const [name, html] of Object.entries(SLIDES)) {
    const f = path.join(work, `slide-${name}.html`);
    writeFileSync(f, `<!doctype html><meta charset="utf-8">${html}`);
    await page.goto(pathToFileURL(f).href, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(work, `slide-${name}.png`) });
  }
} finally {
  await browser.close();
}

// Every clip in one colour setup (images are full range; video is limited range, BT.709), or the joined video shifts
// colour between clips.
const vf = `fps=${FPS},scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p`;
const ENC = ['-c:v', 'libx264', '-threads', '2', '-preset', 'veryfast', '-crf', '17', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'];

// ---- Footage: a 30 fps clip from saved frames, from..to on the recorder's clock, squeezed to `dur` when it runs longer
// and held on its last frame when it runs shorter. --------------------------------------------------------------------
function footage(name, from, to, dur, out) {
  const frames = read(path.join(OUT, name, 'frames.json'));
  const speed = Math.max(1, (to - from) / dur);
  const lines = [];
  let last = null;
  for (let i = 0; i < Math.ceil(dur * FPS); i++) {
    const t = Math.min(to, from + (i / FPS) * speed);
    const f = frames.filter(x => x.t <= t).pop() || frames[0];
    if (last && last.file === f.file) last.n++; else lines.push(last = { file: f.file, n: 1 });
  }
  const list = path.join(work, `${path.basename(out)}.txt`);
  writeFileSync(list, lines.map(l => `file '${path.join(OUT, name, l.file).replace(/\\/g, '/')}'\nduration ${(l.n / FPS).toFixed(4)}`).join('\n') + `\nfile '${path.join(OUT, name, lines.at(-1).file).replace(/\\/g, '/')}'`);
  ff(['-f', 'concat', '-safe', '0', '-i', list, '-vf', vf, '-t', String(dur), ...ENC, out]);
  return speed;
}

// One part of a scene, as a 1920 x 1080 clip of `len` seconds.
function partClip(s, p, i, len) {
  const out = path.join(work, `${s.key}-${i}.mp4`);
  if (p.slide) { ff(['-loop', '1', '-i', path.join(work, `slide-${p.slide}.png`), '-vf', vf, '-t', String(len), ...ENC, out]); return out; }
  const pv = path.join(work, `${s.key}-${i}-panel.mp4`);
  let speed;
  if (p.clip) {
    // A recorded video, squeezed to the part's length. A screen recording is already limited range, unlike the saved
    // frames, so it is not converted again. It is cut after being put on a steady frame rate: a phone's screen
    // recording has no frames while the screen is still, so seeking into a still stretch lands on whatever moves next.
    speed = Math.max(1, (p.to - p.from) / len);
    ff(['-i', p.clip, '-vf', `${p.crop ? `${p.crop},` : ''}fps=${FPS},trim=start=${p.from}:end=${p.to},setpts=(PTS-STARTPTS)/${speed.toFixed(4)},fps=${FPS},scale=in_range=tv:out_range=tv:out_color_matrix=bt709,format=yuv420p`, '-t', String(len), '-an', ...ENC, pv]);
  } else speed = footage(p.src, p.from, p.to, len, pv);
  const inputs = ['-loop', '1', '-i', path.join(work, `slide-${p.bg}.png`), '-i', pv];
  // The footage goes inside the white frame on the right, 8 px in from its edge.
  const fw = p.frame.width - 16;
  const area = p.zoom ? `crop=${p.zoom.w}:${p.zoom.h}:${p.zoom.x}:${p.zoom.y},` : '';
  let graph = `[1:v]${area}scale=${fw}:-2,crop=${fw}:min(ih\\,${p.frame.height - 16}):0:0[p];[0:v]format=gbrp[bg];[bg][p]overlay=${W - 120 - p.frame.width + 8}:${p.frame.top + 8}:format=gbrp`;
  if (p.tab) {
    const tv = path.join(work, `${s.key}-${i}-tab.mp4`);
    footage(p.tab, Math.max(p.from, M[p.tab] || 0), p.to, len, tv);
    inputs.push('-i', tv);
    // Above the captions, which sit at the bottom left.
    graph += `[a];[2:v]scale=1140:-2[t];[a][t]overlay=110:40:format=gbrp`;
  }
  // Top left, clear of the frame and the captions: footage that runs faster than real time says so.
  const label = speed >= 1.5 ? `,drawtext=fontfile='${esc(path.join(FONTS, 'AtkinsonHyperlegibleNext.ttf'))}':text='Shown at ${Math.round(speed * 10) / 10}x speed':x=140:y=44:fontsize=24:fontcolor=0x4A5058` : '';
  ff([...inputs, '-filter_complex', `${graph}${label},${vf}`, '-t', String(len), '-an', ...ENC, out]);
  return out;
}

// ---- Narration, then each scene cut to it -------------------------------------------------------------------------
const srt = [];
let clock = 0;
const clips = [];
const stamp = s => { const ms = Math.round(s * 1000); return `${String(Math.floor(ms / 3600000)).padStart(2, '0')}:${String(Math.floor(ms / 60000) % 60).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
const parseSrt = text => text.trim().split(/\r?\n\r?\n/).map(b => { const l = b.split(/\r?\n/); const [a, z] = l[1].split(' --> ').map(t => { const [hh, mm, rest] = t.split(':'); const [ss, ms] = rest.split(/[,.]/); return +hh * 3600 + +mm * 60 + +ss + +ms / 1000; }); return { a, z, text: l.slice(2).join(' ') }; });
// Captions show what is written, not how it is said.
const written = t => t.replace(/spare key app dot web dot app/gi, 'spare-key-app.web.app').replace(/\b1 800 799 7233\b/g, '1-800-799-7233').replace(/\byes or no\b/g, 'yes-or-no');
for (const s of scenes) {
  // The words, one sound file for each stretch, with the pause between them.
  const says = Array.isArray(s.say) ? s.say : [s.say];
  const gap = s.gap ?? 0.7;
  let at = 0;
  const pieces = [];
  says.forEach((text, i) => {
    const mp3 = path.join(work, `${s.key}-say${i}.mp3`), sub = path.join(work, `${s.key}-say${i}.srt`), wav = path.join(work, `${s.key}-say${i}.wav`);
    run('edge-tts', ['--voice', VOICE, `--rate=${RATE}`, '--text', text, '--write-media', mp3, '--write-subtitles', sub]);
    const d = duration(mp3), last = i === says.length - 1;
    for (const c of parseSrt(readFileSync(sub, 'utf8'))) srt.push({ a: clock + at + c.a, z: clock + at + c.z, text: written(c.text) });
    ff(['-i', mp3, '-af', `apad=whole_dur=${(d + (last ? 0 : gap)).toFixed(3)}`, '-ar', '48000', '-ac', '2', wav]);
    pieces.push(wav);
    at += d + (last ? 0 : gap);
  });
  const D = +(at + 0.8 + (s.hold || 0)).toFixed(2);
  const wav = path.join(work, `${s.key}.wav`);
  const sayList = path.join(work, `${s.key}-say.txt`);
  writeFileSync(sayList, pieces.map(p => `file '${p.replace(/\\/g, '/')}'`).join('\n'));
  ff(['-f', 'concat', '-safe', '0', '-i', sayList, '-af', `apad=whole_dur=${D}`, '-ar', '48000', '-ac', '2', wav]);

  // The parts: fixed lengths first, the rest shared by how long each part's footage runs. The last part takes what is
  // left over, so the scene is exactly as long as its narration.
  const fixed = s.parts.reduce((n, p) => n + (p.len || 0), 0);
  const open = s.parts.filter(p => !p.len);
  if (fixed > D - 1.5 * open.length) throw new Error(`Scene "${s.key}": its parts need ${fixed.toFixed(1)} s and its narration runs ${D.toFixed(1)} s. Shorten a part or lengthen the words.`);
  const weight = p => p.slide ? 1 : Math.max(1, p.to - p.from);
  const total = open.reduce((n, p) => n + weight(p), 0);
  let used = 0;
  const lens = s.parts.map((p, i) => {
    const len = i === s.parts.length - 1 ? D - used : +(p.len || (D - fixed) * weight(p) / total).toFixed(2);
    used += len;
    return +len.toFixed(2);
  });
  const made = s.parts.map((p, i) => partClip(s, p, i, lens[i]));
  const clip = path.join(work, `${s.key}.mp4`);
  if (made.length === 1) ff(['-i', made[0], '-c', 'copy', clip]);
  else {
    const list = path.join(work, `${s.key}-parts.txt`);
    writeFileSync(list, made.map(m => `file '${m.replace(/\\/g, '/')}'`).join('\n'));
    ff(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', clip]);
  }
  clips.push({ clip, wav });
  clock += D;
  console.log(`${s.key.padEnd(10)} ${D.toFixed(1).padStart(5)} s   parts ${lens.map(l => l.toFixed(1)).join(' + ')}`);
}
if (clock > MAX_SECONDS) throw new Error(`The scenes add up to ${clock.toFixed(1)} s, over the ${MAX_SECONDS} s limit (the rules judge only the first 3:00). Shorten a scene's words and run again.`);

// ---- Join, then burn in the captions -------------------------------------------------------------------------------
writeFileSync(path.join(work, 'video.txt'), clips.map(c => `file '${c.clip.replace(/\\/g, '/')}'`).join('\n'));
writeFileSync(path.join(work, 'audio.txt'), clips.map(c => `file '${c.wav.replace(/\\/g, '/')}'`).join('\n'));
ff(['-f', 'concat', '-safe', '0', '-i', path.join(work, 'video.txt'), '-c', 'copy', path.join(work, 'joined.mp4')]);
ff(['-f', 'concat', '-safe', '0', '-i', path.join(work, 'audio.txt'), '-c', 'pcm_s16le', path.join(work, 'narration.wav')]);
const srtFile = path.join(OUT, 'spare-key-demo.srt');
writeFileSync(srtFile, srt.map((c, i) => `${i + 1}\n${stamp(c.a)} --> ${stamp(c.z)}\n${c.text}\n`).join('\n'));
const assTime = t => { const cs = Math.round(t * 100); return `${Math.floor(cs / 360000)}:${String(Math.floor(cs / 6000) % 60).padStart(2, '0')}:${String(Math.floor(cs / 100) % 60).padStart(2, '0')}.${String(cs % 100).padStart(2, '0')}`; };
const assFile = path.join(work, 'captions.ass');
writeFileSync(assFile, [
  '[Script Info]', 'ScriptType: v4.00+', `PlayResX: ${W}`, `PlayResY: ${H}`, 'WrapStyle: 0', '',
  '[V4+ Styles]',
  'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
  // Captions sit bottom-left, clear of the panel on the right.
  'Style: Cap,Atkinson Hyperlegible Next,38,&H00FFFFFF,&H00FFFFFF,&H18282320,&H18282320,1,0,0,0,100,100,0,0,3,14,0,1,140,640,48,1',
  '', '[Events]', 'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text',
  ...srt.map(c => `Dialogue: 0,${assTime(c.a)},${assTime(c.z)},Cap,,0,0,0,,${c.text.replace(/\r?\n/g, ' ')}`),
].join('\n'));
// The voice comes out quiet (its loudest point near -6 dB). One steady gain lifts that point to -1.5 dB, which brings
// the whole narration to about the loudness video sites play at; nothing is squeezed, so the voice sounds the same.
// (ffmpeg prints the measurement on its error stream.)
const measured = spawnSync('ffmpeg', ['-hide_banner', '-i', path.join(work, 'narration.wav'), '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/max_volume: (-?[\d.]+) dB/);
if (!measured) throw new Error('Could not measure how loud the narration is.');
const peak = parseFloat(measured[1]);
const gain = Math.max(0, Math.min(9, -1.5 - peak)).toFixed(1);
ff(['-i', path.join(work, 'joined.mp4'), '-i', path.join(work, 'narration.wav'),
  '-vf', `ass='${esc(assFile)}':fontsdir='${esc(FONTS)}'`, '-af', `volume=${gain}dB`,
  '-c:v', 'libx264', '-threads', '2', '-preset', 'medium', '-crf', '18', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart',
  path.join(OUT, 'spare-key-demo.mp4')]);
console.log(`wrote ${path.join(OUT, 'spare-key-demo.mp4')} (${clock.toFixed(1)} s) and ${srtFile}`);
