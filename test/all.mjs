// Runs every part of the tests, four at a time.
import { spawn } from 'node:child_process';
import cases from '../js/cases/index.js';
const jobs = [['test/rules.mjs', 'games'], ...cases.map((c) => ['test/rules.mjs', c.id]), ...['desktop', 'sound', 'last', 'long', 'wide', 'laptop', 'small', 'narrow', 'keys', 'phone'].map((p) => ['test/browser.cjs', p])], bad = [], began = Date.now();
const one = (job) => new Promise((done) => { let out = ''; const p = spawn(process.execPath, job); p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; }); p.on('close', (code) => { if (code) { bad.push(job[1]); console.log(`FAILED ${job[1]}\n${out}`); } else console.log(`ok ${job[1]}`); done(); }); });
await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await one(jobs.shift()); }));
console.log(bad.length ? `failed: ${bad}` : `everything ok in ${Math.round((Date.now() - began) / 1000)} s`); process.exit(bad.length ? 1 : 0);
