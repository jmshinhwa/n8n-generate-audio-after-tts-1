#!/usr/bin/env node
// node mend.js workflow.json > workflow.new.json      node mend.js --steps > three-steps.json
const fs = require('fs'), S = require('./speech.js'), a = process.argv[2];
if (!a) { console.error('node mend.js workflow.json > workflow.new.json'); process.exit(2); }
if (a === '--steps') { console.log(JSON.stringify(S.sample(), null, 2)); process.exit(0); }
let w = JSON.parse(fs.readFileSync(a, 'utf8').replace(/^\uFEFF/, '')); if (Array.isArray(w)) w = w[0];
// speech asked for in another way (an HTTP step, code, an agent's tool) ends the same day. It isn't exchanged here, only named. A server of your own or Azure isn't meant
const others = ((w && w.nodes) || []).filter((n) => {
  if (!n || !n.parameters || /stickyNote$/.test(n.type || '')) return false;
  if (/(^|\.)openAiTool$/.test(n.type || '')) return n.parameters.resource === 'audio' && (n.parameters.operation || 'generate') === 'generate';
  if (/(^|\.)openAi$/.test(n.type || '')) return false;
  const t = JSON.stringify(n.parameters), hosts = t.match(/https?:\/\/[^\/"'\s:\\]+/gi) || [], theirs = hosts.some((h) => /\/\/api\.openai\.com$/i.test(h));
  if (hosts.length && !theirs) return false;
  return (theirs && /audio\/speech/.test(t)) || /(^|[^\w-])(tts-1(-hd)?|gpt-4o-mini-tts)(?![\w]|-(?!20))/.test(t);
}).map((n) => n.name);
const r = S.mend(w); r.done.forEach((d) => console.error(`exchanged: "${d.step}" (voice ${d.voice}, ${d.format})`)); if (!r.done.length) console.error('no OpenAI "Generate audio" step in this file');
others.forEach((n) => console.error(`not exchanged: "${n}" asks OpenAI for speech in another way, and that ends on January 6, 2027, too. Put the three steps there by hand (three-steps.json)`));
console.log(JSON.stringify(r.workflow, null, 2));
