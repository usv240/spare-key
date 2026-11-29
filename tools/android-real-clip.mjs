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
// A mark's time is on the recorder's clock. The recording starts about a second after that clock does, and a mark is
// written only once its screen is certainly showing (the screen is there a little before the mark and stays until
// after the "end" mark), so each cut sits inside its two marks with room to spare. The file's own length cannot tie
// the clocks together: screenrecord writes no frames while the screen is still, so a file ends at its last change.
const file = p => path.join(RAW, `android-real-${p}.mp4`);
const START = 0.9;
const at = (p, name) => marks[p][name].t - START;
const clean = (p, ...names) => names.every(n => marks[p][n]?.clean !== false);
// [part, from, to, how]: 'blur' blurs the list of apps; 'empty' is checked afterwards to hold nothing where the list
// of apps would be, so a cut that ran on into the results can never be used.
const cuts = [
  clean('a', 'nano line', 'nano line end') && ['a', at('a', 'nano line') + 0.3, at('a', 'nano line end') - 0.6, ''],        // "Gemini Nano is ready on this phone"
  clean('a', 'check started', 'results') && ['a', at('a', 'check started') + 2.0, at('a', 'check started') + 6.5, 'empty'], // Gemini Nano sorting the apps, n of 14
  clean('a', 'results', 'results end') && ['a', at('a', 'results') + 0.3, at('a', 'results end') - 0.6, 'blur'],            // the summary; the apps below it blurred
  clean('b', 'hood', 'hood end') && ['b', Math.max(0.5, at('b', 'hood')), at('b', 'hood end') - 0.6, ''],                   // where each step runs
  clean('b', 'left', 'left end') && ['b', at('b', 'left') + 0.3, at('b', 'left end') - 0.6, ''],                            // the real request, word for word
  clean('b', 'did', 'did end') && ['b', at('b', 'did') - 1.5, at('b', 'did end') - 0.6, ''],                                // its log of this run, as counts
].filter(Boolean);
// The brightest point in the lower part of a piece (where app cards would be): text is bright, the bare ground is dark.
const brightestBelow = piece => {
  const log = execFileSync('ffmpeg', ['-hide_banner', '-i', piece, '-vf', 'crop=iw:ih*0.42:0:ih*0.56,signalstats,metadata=print:key=lavfi.signalstats.YMAX', '-an', '-f', 'null', '-'], { stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', maxBuffer: 64 << 20 });
  return Math.max(0, ...[...log.matchAll(/YMAX=(\d+)/g)].map(m => +m[1]));
};
const parts = [];
let seconds = 0;
cuts.forEach(([p, from, to, how], i) => {
  const piece = path.join(RAW, `cut-${i}.mp4`);
  // A steady 30 frames a second first, so the cut is exact even where the recording has no frames.
  const pre = `fps=30,trim=start=${from.toFixed(2)}:end=${to.toFixed(2)},setpts=PTS-STARTPTS,${crop}`;
  const vf = how === 'blur'
    ? `${pre},split[a][b];[b]crop=${W}:${CH - blurFrom}:0:${blurFrom},boxblur=40:4[bl];[a][bl]overlay=0:${blurFrom},${out}`
    : `${pre},${out}`;
  ff(['-i', file(p), '-filter_complex', vf, '-an', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', piece]);
  const len = duration(piece);
  if (how === 'empty') {
    const y = brightestBelow(piece);
    if (y > 90) { console.log(`cut ${i}: LEFT OUT, something is showing where the list of apps would be (brightness ${y})`); return; }
  }
  if (len < 1.5) { console.log(`cut ${i}: left out, only ${len.toFixed(1)} s of it was recorded`); return; }
  parts.push(piece); seconds += len;
  console.log(`cut ${i}: part ${p} ${from.toFixed(1)} to ${to.toFixed(1)} (${len.toFixed(1)} s)${how === 'blur' ? ', app list blurred' : how === 'empty' ? ', checked empty below' : ''}`);
});
const list = path.join(RAW, 'cuts.txt');
writeFileSync(list, parts.map(p => `file '${p.replace(/\\/g, '/')}'`).join('\n'));
const clip = path.join(DIR, 'android-real.mp4');
ff(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', clip]);
console.log(`wrote ${clip}: ${parts.length} of 6 screens, ${seconds.toFixed(1)} s, the list of apps blurred from y=${blurFrom} of ${CH}. Look at it before using it.`);
