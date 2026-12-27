// One door to every question. An ID such as "profit_loss.3.2" always rebuilds the same question.
import * as q1 from './quant1.js'
import * as q2 from './quant2.js'
import * as R from './reasoning.js'
import * as RT from './reasoning_text.js'
import * as V from './verbal.js'
import * as T from './tech.js'
import * as VIS from './visual.js'
import { DI_SETS, diQuestions } from './di.js'
import PS from './pseudo.json' with { type: 'json' }
import { QUANT } from './topics_quant.js'
import { OTHER } from './topics_other.js'
import { GATE } from './topics_gate.js'
import * as GQ from './gate.js'
import { SHORT } from './shortcuts.js'
import { ALT, OPTS, TWAY } from './ways.js'
import { POP } from './tricks.js'
import MINE from './my_questions.js'
import { MORE } from './more.js'
import { LOGIC } from './more_logic.js'
import { VISUAL } from './more_visual.js'
import { CORE } from './more_core.js'
import { TECH } from './more_tech.js'
import { ASSESS } from './more_assess.js'
import { READ2 } from './more_reading.js'
import { FORMULAS } from './formulas.js'
import INDEX from './bank_index.json' with { type: 'json' }
import { rng, num, hash } from '../lib/rng.js'

export const SUBJECTS = {
  quant: { name: 'Quantitative Aptitude', short: 'Quant', color: 'var(--c-quant)' }, di: { name: 'Data Interpretation', short: 'DI', color: 'var(--c-di)' },
  logical: { name: 'Logical Reasoning', short: 'Logical', color: 'var(--c-logical)' }, analytical: { name: 'Analytical Reasoning', short: 'Analytical', color: 'var(--c-analytical)' },
  verbal: { name: 'Verbal Ability', short: 'Verbal', color: 'var(--c-verbal)' }, visual: { name: 'Non-Verbal & Visual Reasoning', short: 'Visual', color: 'var(--c-visual)' },
  pseudo: { name: 'Pseudocode & Programming Logic', short: 'Pseudocode', color: 'var(--c-pseudo)' }, coding: { name: 'Coding Aptitude', short: 'Coding', color: 'var(--c-coding)' },
  gate: { name: 'GATE Level Preparation', short: 'GATE', color: 'var(--c-gate)' },
}
export const TOPICS = [...QUANT.map(t => ({ ...t, s: 'quant' })), ...OTHER.filter(t => t.s === 'di'), ...OTHER.filter(t => t.s !== 'di'), ...GATE]
export const TOPIC = Object.fromEntries(TOPICS.map(t => [t.id, t]))
export const topicsOf = s => TOPICS.filter(t => t.s === s)

const PC = { pseudo_basics: ['vars', 'operators'], pseudo_conditions: ['conditions'], pseudo_loops: ['for_loops', 'while_loops', 'nested_loops', 'break_continue'], pseudo_arrays: ['arrays', 'strings'], pseudo_functions: ['functions', 'recursion'], pseudo_algos: ['sorting', 'searching', 'stack_queue', 'complexity', 'debugging'] }
const nice = s => s[0].toUpperCase() + s.slice(1).replace(/_/g, ' ')
const TPL = {} // topic -> [{key, d, c, seeds, make(seed)}]
const add = (topic, list, seeds) => { TPL[topic] = list.map((x, i) => {
  if (Array.isArray(x) && typeof x[2] === 'function') return { key: String(i), d: x[0], c: x[1], seeds: typeof seeds === 'function' ? seeds(list.length) : seeds, make: s => x[2](rng(`${topic}.${i}.${s}`)) }
  const o = Array.isArray(x) ? { d: x[0], c: x[1], q: x[2], a: x[3], w: x[4], e: x[5], h: x[6] } : x
  return { key: String(i), d: o.d, c: o.c, seeds: 1, make: () => o } }) }
Object.entries({ ...q1, ...q2 }).forEach(([t, l]) => add(t, l, l.length < 10 ? 4 : 3))
Object.entries(R).filter(([t]) => TOPIC[t]).forEach(([t, l]) => add(t, l, n => Math.max(3, Math.ceil(30 / n))))
Object.entries(RT).filter(([t]) => TOPIC[t]).forEach(([t, l]) => add(t, l))
Object.entries(V).filter(([t]) => TOPIC[t]).forEach(([t, l]) => add(t, l, 5))
Object.entries(T).filter(([t]) => TOPIC[t]).forEach(([t, l]) => add(t, l))
Object.entries(VIS).filter(([t]) => TOPIC[t]).forEach(([t, l]) => add(t, l, n => Math.max(8, Math.ceil(24 / n))))
Object.entries(GQ).filter(([t]) => TOPIC[t]).forEach(([t, l]) => { add(t, l, 1); TPL[t].forEach((x, i) => { const f = l[i][2]; x.seeds = f.length ? 4 : 1 }) })
const DIQ = {}
for (const s of DI_SETS) { DIQ[s.id] = diQuestions(s); (TPL[s.topic] ||= []).push(...DIQ[s.id].map((x, i) => ({ key: `${s.id}-${i}`, d: x.d, c: x.c, seeds: 1, set: s.id, make: () => ({ ...x, di: s }) }))) }
for (const [t, cs] of Object.entries(PC)) TPL[t] = PS.filter(p => cs.includes(p.c)).map(p => ({ key: p.id, d: p.d, c: nice(p.c), seeds: 1, make: () => ({ d: p.d, c: nice(p.c), q: 'What will this code print?', a: p.a, w: p.w, code: p.code, lang: p.style, e: `${p.note}\nThe code prints ${p.a}.`, h: 'Make a table with one column for each variable. Do one line at a time.', trace: p }) }))

// Extra types get keys x0, x1 … so older question IDs never change
for (const [t, l] of Object.entries(MORE)) if (TPL[t]) l.forEach((x, i) => TPL[t].push({ key: `x${i}`, d: x[0], c: x[1], seeds: x[2].length ? 4 : 1, make: s => x[2](rng(`${t}.x${i}.${s}`)) }))
// y0, y1 … = more_logic.js, more_visual.js and more_core.js. Add new types at the END of a topic list, never in the middle
for (const [t, l] of Object.entries({ ...LOGIC, ...VISUAL, ...CORE })) if (TPL[t]) l.forEach((x, i) => TPL[t].push({ key: `y${i}`, d: x[0], c: x[1], seeds: x[2].length ? (LOGIC[t] ? 6 : VISUAL[t] ? 8 : 4) : 1, make: s => x[2](rng(`${t}.y${i}.${s}`)) }))
// z0, z1 … = more_tech.js, r0, r1 … = more_reading.js
for (const [t, l] of Object.entries({ ...TECH, ...ASSESS })) l.forEach((x, i) => (TPL[t] ||= []).push({ key: `z${i}`, d: x[0], c: x[1], seeds: x[2].length ? (t === 'game_style' ? 14 : 5) : 1, make: s => x[2](rng(`${t}.z${i}.${s}`)) }))
READ2.forEach((x, i) => TPL.reading.push({ key: `r${i}`, d: x.d, c: x.c, seeds: 1, make: () => x }))
for (const m of MINE) if (TPL[m.topic] && m.q && m.wrong?.length >= 3) TPL[m.topic].push({ key: `m${hash(m.q).toString(36)}`, d: m.level || 2, c: m.concept || 'My own question', seeds: 1, make: () => ({ q: m.q, a: String(m.answer), w: m.wrong.map(String), e: m.why || `The answer is ${m.answer}.`, sc: m.shortcut }) })

const TIME = { quant: [45, 75, 110], di: [50, 75, 100], logical: [45, 75, 110], analytical: [50, 70, 90], verbal: [30, 45, 60], visual: [30, 45, 70], pseudo: [45, 75, 110], coding: [25, 35, 50], gate: [60, 90, 150] }
// The index lists the variants that passed every check, with repeats removed (see scripts/build_index.mjs)
for (const t in TPL) for (const x of TPL[t]) x.sl = INDEX[t]?.[x.key] || [0]
const cache = new Map()
const fmt = (x, u = '') => typeof x !== 'number' ? String(x) : u === '₹' ? `₹${num(x)}` : u === '%' || u === '°' ? `${num(x)}${u}` : `${num(x)}${u}`
const isNum = x => typeof x === 'number'
export function getQ(id) {
  if (cache.has(id)) return cache.get(id)
  const [topic, key, sd] = id.split('.'), t = TPL[topic]?.find(x => x.key === key); if (!t || !TOPIC[topic]) return null
  let s = +sd, x = t.make(s), guard = 0; while (x.bad && guard++ < 60) x = t.make(s += 1000)
  const r = rng(id + 'o'), a = fmt(x.a, x.u); let o
  if (x.nat) o = []
  else if (x.msq) o = r.sh(x.opts)
  else if (x.opts) o = x.opts
  else {
    o = [a]; for (const w of x.w) { if (isNum(w) && (!isFinite(w) || (w < 0 && x.a >= 0))) continue; const f = fmt(w, x.u); if (!o.includes(f)) o.push(f); if (o.length === 4) break }
    if (isNum(x.a)) { const st = Math.abs(x.a) >= 100 ? Math.round(Math.abs(x.a) * .1 / 5) * 5 || 5 : Number.isInteger(x.a) ? Math.max(1, Math.round(Math.abs(x.a) * .15)) : .5; for (let k = 1; o.length < 4; k++) for (const v of [x.a + st * k, x.a - st * k]) { const f = fmt(v, x.u); if (o.length < 4 && !o.includes(f) && (v > 0 || x.a < 0)) o.push(f) } }
    o = o.every(z => /^[A-D]$/.test(z)) ? [...o].sort() : r.sh(o)
  }
  const sub = TOPIC[topic].s, d = x.d || t.d
  const q = { id, s: sub, t: topic, d, c: x.c || t.c, q: x.q, list: x.list, list2: x.list2, passage: x.passage, code: x.code, lang: x.lang, trace: x.trace, viz: x.viz, ev: x.ev, reveal: x.reveal, di: x.di, figOpts: x.figOpts, sq: x.sq, o, fixed: !!x.nat || (!!x.opts && !x.msq) || o.every(z => /^[A-D]$/.test(z)), a: o.indexOf(x.figOpts ? x.a : a), nat: !!x.nat, val: x.nat ? x.a : undefined, tol: x.tol || 0, msq: x.msq ? x.msq.map(i => o.indexOf(x.opts[i])).sort() : null, marks: sub === 'gate' ? (d === 3 ? 2 : 1) : 1, sc: x.sc || SHORT[topic]?.[+key] || null, pop: POP[topic]?.[+key] || null, alt: x.alt || ALT[topic]?.[+key] || TWAY[topic] || null, opt: x.opts || x.nat || x.msq ? null : OPTS[topic] || null, e: x.e, h: x.h, time: x.time > 1 ? x.time : TIME[sub][d - 1] }
  cache.set(id, q); return q
}
// The order in which options are shown in one attempt. Labels such as A, B, C, D or "Only I follows" never move.
export const orderOf = (q, mix) => { const l = q.o.map((_, i) => i); return !mix || q.fixed ? l : rng(mix + q.id).sh(l) }
// New question order for one attempt. Questions on the same chart or passage stay together.
export const shuffleIds = (ids, seed = String(Math.random())) => { const g = new Map(); for (const id of ids) { const q = getQ(id), k = q?.di?.id || q?.passage || id; g.set(k, [...(g.get(k) || []), id]) } const r = rng(seed); return r.sh([...g.values()]).flatMap(x => r.sh(x)) }
// One place that knows how to judge and show every answer type
export const isRight = (q, c) => c == null || c === '' ? false : q.nat ? isFinite(c) && String(c).trim() !== '' && Math.abs(+c - q.val) <= (q.tol || 0) + 1e-9 : q.msq ? Array.isArray(c) && c.length === q.msq.length && q.msq.every(i => c.includes(i)) : c === q.a
export const isBlank = c => c == null || c === '' || (Array.isArray(c) && !c.length)
export const answerText = q => q.nat ? num(rd3(q.val)) : q.msq ? q.msq.map(i => q.o[i]).join('; ') : q.o[q.a]
export const choiceText = (q, c) => isBlank(c) ? '' : q.nat ? String(c) : q.msq ? c.map(i => q.o[i]).join('; ') : q.o[c]
const rd3 = x => Math.round(x * 1000) / 1000
export const formulaFor = q => { const c = TOPIC[q.t].cat; if (!c) return null; const w = q.c.toLowerCase().split(/\W+/).filter(z => z.length > 3); let best = null, sc = 0; for (const f of FORMULAS) if (c.includes(f.cat)) { const n = `${f.name} ${f.when}`.toLowerCase(), k = w.filter(z => n.includes(z)).length; if (k > sc) { sc = k; best = f } } return best }
// IDs in the fixed bank, first variant of every type first
export const idsFor = (topic, d) => { const t = (TPL[topic] || []).filter(x => !d || x.d === d), m = Math.max(0, ...t.map(x => x.sl.length)), out = []; for (let s = 0; s < m; s++) for (const x of t) if (s < x.sl.length) out.push(`${topic}.${x.key}.${x.sl[s]}`); return out }
export const metaOf = id => { const [t, k] = id.split('.'), x = TPL[t]?.find(z => z.key === k); return x && TOPIC[t] ? { t, s: TOPIC[t].s, d: x.d, time: TIME[TOPIC[t].s][x.d - 1] } : null }
export const typesFor = topic => (TPL[topic] || []).length
// Pick n questions that differ in type as much as possible. Unseen questions come first.
export function pick(topics, n, { d = 0, seed = String(Math.random()), seen = {}, fresh = false } = {}) {
  const r = rng(seed), per = topics.map(t => { let l = (TPL[t] || []).filter(x => !d || x.d === d); if (!l.length) l = (TPL[t] || []); return { t, l: r.sh(l), i: 0 } }).filter(p => p.l.length), out = [], used = new Set(); let guard = 0
  const order = r.sh(per)
  while (out.length < n && order.length && guard++ < n * 60) {
    const p = order[guard % order.length], x = p.l[p.i++ % p.l.length], random = x.seeds > 1
    let id = x.sl.map(z => `${p.t}.${x.key}.${z}`).filter(z => !used.has(z)).sort((a, b) => (seen[a] || 0) - (seen[b] || 0))[0]
    if (random && (fresh || !id || (seen[id] || 0) > 1)) { const g = `${p.t}.${x.key}.${r.i(100, 99999)}`, q = getQ(g); if (q && (q.o.length === 4 || x.d && q.o.length === 2 || q.o.length === 5 || q.nat || q.msq)) id = g }
    if (id && !used.has(id)) { used.add(id); out.push(id) }
  }
  return out
}
export { DI_SETS, DIQ }
// The sample question that the example numbers in ways.js and tricks.js refer to
export const sampleOf = (t, i) => { const x = TPL[t]?.[i]; return x ? getQ(`${t}.${x.key}.${x.sl[0]}`)?.q : '' }
export const RAW = TPL
export const COUNTS = () => { const c = {}; for (const t of TOPICS) c[t.id] = { types: typesFor(t.id), n: idsFor(t.id).length }; return c }
