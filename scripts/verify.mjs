// Checks every question in the fixed bank: 4 different options, a valid key, no broken text, no duplicates.
import { TOPICS, idsFor, getQ, pick, typesFor, SUBJECTS, isRight, RAW } from '../src/data/bank.js'
let bad = 0, tot = 0; const by = {}, seen = new Map()
for (const t of TOPICS) { const ids = idsFor(t.id); let dup = 0; for (const id of ids) { const q = getQ(id); tot++; const k = JSON.stringify([q.q, q.list, q.list2, q.viz, q.figOpts, q.code, q.di?.id, q.passage]); if (seen.has(k)) dup++; seen.set(k, id); const e = []; if (!q.nat && !q.msq && q.a < 0 || !isRight(q, q.nat ? q.val : q.msq || q.a)) e.push('key'); if (new Set(q.o).size !== q.o.length) e.push('dup option'); if (!q.nat && q.o.length < 4 && q.o.length !== 2) e.push('few options ' + q.o.length); if (q.lang !== 'js' && /NaN|undefined|Infinity/.test(JSON.stringify(q))) e.push('text'); if (!q.e || !q.h && !q.sc && !['critical', 'grammar', 'sentence_skills', 'verbal_reasoning', 'vocabulary'].includes(q.t) && q.s !== 'coding') e.push('no hint/expl'); if (e.length) { bad++; console.log(id, e.join(), q.q.slice(0, 80), q.o, q.a) } } (by[t.s] ||= []).push(`${t.id} ${ids.length}/${typesFor(t.id)}${dup ? ` (dup ${dup})` : ''}`) }
for (const s in by) console.log(`\n${SUBJECTS[s].name}: ${by[s].join(', ')}`); console.log('\nTOTAL', tot, 'bad', bad)
console.log(pick(['percentages', 'series'], 8, { seed: 'x' }), pick(['oop_basics'], 10).length)

import { SHORT } from '../src/data/shortcuts.js'
for (const t in SHORT) if (SHORT[t].length !== RAW[t].filter(x => !/^[mxyzr]/.test(x.key)).length) console.log('SHORTCUT COUNT', t, SHORT[t].length, RAW[t].length)

import { ALT, OPTS, TWAY } from '../src/data/ways.js'
for (const t in SHORT) if (ALT[t]?.length !== SHORT[t].length || !OPTS[t]) console.log('SECOND WAY COUNT', t, ALT[t]?.length, SHORT[t].length)
for (const t in RAW) if (!ALT[t] && !TWAY[t]) console.log('NO SECOND WAY', t)
