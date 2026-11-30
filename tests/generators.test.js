// Run with: node tests/generators.test.js
// Runs every fluency generator and every exam-style (Foundation / Higher) generator many times
// and checks for errors, empty output, NaN, undefined, Infinity or null.
const { TOPICS } = require('../js/questions.js');
require('../js/exam-questions.js');
require('../js/vocational-questions.js');
const CONTEXTS = globalThis.GCSE_CONTEXTS, VOC = globalThis.GCSE_VOCATIONAL;

let failures = 0;
const ids = new Set();
const bad = (r) => [r && r.q, r && r.a].some((s) => typeof s !== 'string' || !s || /NaN|undefined|Infinity|null|\[object/.test(s));

function check(label, gen, runs) {
  for (let i = 0; i < runs; i++) {
    let r;
    try { r = gen(); } catch (e) { console.error(`${label} threw: ${e.message}`); failures++; return; }
    if (bad(r)) { console.error(`${label} produced bad output:`, r); failures++; return; }
  }
}

for (const t of TOPICS) {
  if (ids.has(t.id)) { console.error(`Duplicate id ${t.id}`); failures++; }
  ids.add(t.id);
  check(t.id, t.gen, 2000);
  if (!t.exam) { console.error(`${t.id} has no exam-style questions`); failures++; continue; }
  check(`${t.id} (Foundation)`, t.exam.F, 1000);
  check(`${t.id} (Higher)`, t.exam.H, 1000);
}
// Vocational contexts: every themed topic, in every context, at both tiers.
let vocCount = 0;
for (const id of Object.keys(VOC)) {
  if (!TOPICS.some((t) => t.id === id)) { console.error(`Vocational generator for unknown topic ${id}`); failures++; }
  for (const P of CONTEXTS) {
    for (const tier of ['F', 'H']) {
      if (VOC[id](P, tier) === null) continue; // this context has no version; the app falls back
      vocCount++;
      check(`${id} (${P.label}, ${tier})`, () => VOC[id](P, tier), 300);
    }
  }
}
console.log(`${TOPICS.length} topics checked (fluency, Foundation and Higher), ${vocCount} vocational versions checked, ${failures} failure(s).`);
process.exit(failures ? 1 : 0);
