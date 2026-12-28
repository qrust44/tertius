// Runs every part of the tests, four at a time.
import { spawn } from 'node:child_process';
import cases from '../js/cases/index.js';
const jobs = [['test/rules.mjs', 'games'], ['test/rules.mjs', 'saves'], ['test/monkey.cjs', '1', '3', '45'], ...['rules', 'mouse', 'keys'].map((p) => ['test/toys.cjs', p]), ...cases.map((c) => ['test/rules.mjs', c.id]), ...['desktop', 'sound', 'noises0', 'noises1', 'noises2', 'noises3', 'air', 'voices', 'visits', 'declined', 'night1', 'night2', 'last', 'long', 'wide', 'laptop', 'small', 'narrow', 'keys', 'links', 'phone'].map((p) => ['test/browser.cjs', p])], bad = [], began = Date.now();
const one = (job) => new Promise((done) => { let out = ''; const p = spawn(process.execPath, job); p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; }); p.on('close', (code) => { if (code) { bad.push(job.join(' ')); console.log(`FAILED ${job.join(' ')}\n${out}`); } else console.log(`ok ${job.join(' ')}`); done(); }); });
await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await one(jobs.shift()); }));
console.log(bad.length ? `failed: ${bad}` : `everything ok in ${Math.round((Date.now() - began) / 1000)} s`); process.exit(bad.length ? 1 : 0);
