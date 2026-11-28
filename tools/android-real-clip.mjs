// Cuts the public clip of the real phone check from the private recordings tools/android-record-real.mjs made.
// Only screens that hold no app name are used: the Gemini Nano line, the check running, the summary (the list of apps
// below it blurred), and Under the hood (where each step runs, what left the phone, what Spare Key did). The status
// bar, which shows which apps have notifications, and the navigation bar are cropped away.
//
// The cut times come from the recorder's marks. A screen the recorder flagged as not clean (a floating window, or
// another app on top) is left out. Look at the whole clip before using it all the same.
//
//   node tools/android-real-clip.mjs [--dir=C:/spare-key-data/video-2]     writes <dir>/android-real.mp4
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const DIR = (process.argv.find(a => a.startsWith('--dir=')) || '--dir=C:/spare-key-data/video-2').slice(6);
const RAW = path.join(DIR, 'private-raw');
const marks = JSON.parse(readFileSync(path.join(RAW, 'android-real-marks.json'), 'utf8'));
const ff = a => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a], { stdio: ['ignore', 'pipe', 'pipe'] });
const duration = f => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());

// The phone's status bar is the top 200 px and its navigation bar the bottom 72 px (dumpsys window, this phone).
const TOP = 200, BOTTOM = 72, [W, H] = marks.size;
const CH = H - TOP - BOTTOM;
const blurFrom = marks.a.results.blurFrom - TOP;   // in the cropped picture
const crop = `crop=${W}:${CH}:0:${TOP}`;
const out = 'scale=720:-2,fps=30,format=yuv420p';
// A mark's time is on the recorder's clock; the recording stops just after its last mark, which ties the two together.
const file = p => path.join(RAW, `android-real-${p}.mp4`);
const offset = {};
for (const p of ['a', 'b']) { const last = Object.values(marks[p]).at(-1).t; offset[p] = last + 0.3 - duration(file(p)); }
const at = (p, name) => marks[p][name].t - offset[p];
const clean = (p, ...names) => names.every(n => marks[p][n]?.clean !== false);
const mid = (p, from, to, len) => { const c = (at(p, from) + at(p, to)) / 2; return [c - len / 2, c + len / 2]; };
// [part, from, to, blur the list of apps?]
const cuts = [
  clean('a', 'nano line', 'nano line end') && ['a', at('a', 'nano line') + 0.3, at('a', 'nano line end') - 0.6, false],   // "Gemini Nano is ready on this phone"
  clean('a', 'check started', 'results') && ['a', ...mid('a', 'check started', 'results', 4.5), false],                  // Gemini Nano sorting the apps, n of 14
  clean('a', 'results', 'results end') && ['a', at('a', 'results') + 0.4, at('a', 'results end') - 0.6, true],             // the summary; the apps below it blurred
  clean('b', 'hood', 'hood end') && ['b', Math.max(0.5, at('b', 'hood')), at('b', 'hood end') - 0.5, false],               // where each step runs
  clean('b', 'left', 'left end') && ['b', at('b', 'left') + 0.5, at('b', 'left end') - 0.8, false],                        // the real request, word for word
  clean('b', 'did', 'did end') && ['b', at('b', 'did') + 0.5, at('b', 'did end') - 1.2, false],                            // its log of this run, as counts
].filter(Boolean);
const parts = [];
cuts.forEach(([p, from, to, blur], i) => {
  const piece = path.join(RAW, `cut-${i}.mp4`);
  const vf = blur
    ? `${crop},split[a][b];[b]crop=${W}:${CH - blurFrom}:0:${blurFrom},boxblur=40:4[bl];[a][bl]overlay=0:${blurFrom},${out}`
    : `${crop},${out}`;
  ff(['-ss', from.toFixed(2), '-t', (to - from).toFixed(2), '-i', file(p), '-filter_complex', vf, '-an', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', piece]);
  parts.push(piece);
  console.log(`cut ${i}: part ${p} ${from.toFixed(1)} to ${to.toFixed(1)}${blur ? ', app list blurred' : ''}`);
});
const list = path.join(RAW, 'cuts.txt');
writeFileSync(list, parts.map(p => `file '${p.replace(/\\/g, '/')}'`).join('\n'));
const clip = path.join(DIR, 'android-real.mp4');
ff(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', clip]);
console.log(`wrote ${clip}: ${cuts.length} of 6 screens, ${cuts.reduce((s, c) => s + c[2] - c[1], 0).toFixed(1)} s, the list of apps blurred from y=${blurFrom} of ${CH}`);
