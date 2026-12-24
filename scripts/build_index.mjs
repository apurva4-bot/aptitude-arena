// Chooses, for every question type, variants that are valid and not repeats of each other.
import fs from 'fs'
import { RAW, TOPIC, getQ } from '../src/data/bank.js'
const out = {}, seen = new Set()
for (const t in RAW) { if (!TOPIC[t]) continue; out[t] = {}; for (const x of RAW[t]) { const l = []; for (let s = 0; l.length < x.seeds && s < (x.seeds > 1 ? 60 : 1); s++) { const q = getQ(`${t}.${x.key}.${s}`), k = JSON.stringify([q.q, q.list, q.list2, q.viz, q.figOpts, q.code, q.di?.id, q.passage]) + (q.q.length < 45 ? q.o.join() : ''); if (seen.has(k) || (!q.nat && q.o.length < 4 && q.o.length !== 2) || (!q.nat && !q.msq && q.a < 0)) continue; seen.add(k); l.push(s) } out[t][x.key] = l } }
fs.writeFileSync('src/data/bank_index.json', JSON.stringify(out))
