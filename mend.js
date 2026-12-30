#!/usr/bin/env node
// node mend.js workflow.json > workflow.new.json      node mend.js --steps > three-steps.json
const fs = require('fs'), S = require('./speech.js'), a = process.argv[2];
if (!a) { console.error('node mend.js workflow.json > workflow.new.json'); process.exit(2); }
if (a === '--steps') { console.log(JSON.stringify(S.sample(), null, 2)); process.exit(0); }
let w = JSON.parse(fs.readFileSync(a, 'utf8').replace(/^\uFEFF/, '')); if (Array.isArray(w)) w = w[0];
const r = S.mend(w); r.done.forEach((d) => console.error(`exchanged: "${d.step}" (voice ${d.voice}, ${d.format})`)); if (!r.done.length) console.error('no OpenAI "Generate audio" step in this file');
console.log(JSON.stringify(r.workflow, null, 2));
