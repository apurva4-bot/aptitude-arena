// Scoring, spaced revision and analytics. No React in here.
import { get, put, uid, dayKey, setting } from './store.js'
import { getQ, metaOf, TOPICS, TOPIC, SUBJECTS, idsFor, pick } from '../data/bank.js'
export const DAY = 864e5, GAPS = [0, 1, 3, 7, 14, 30]
const startOf = (ts = Date.now()) => { const d = new Date(ts); d.setHours(0, 0, 0, 0); return +d }
// ---- spaced revision: right answers move you to a longer gap, wrong answers bring you back
export function schedule(key, good) { const c = get().srs[key], st = good ? Math.min((c?.st ?? 0) + 1, GAPS.length - 1) : (c ? Math.max(0, c.st - 2) : 0); put('srs', key, { st, due: startOf() + GAPS[st] * DAY, last: Date.now(), n: (c?.n || 0) + 1, off: false }) }
export const ensure = (key, st = 0) => { if (!get().srs[key] || get().srs[key].off) put('srs', key, { st, due: startOf() + GAPS[st] * DAY, last: Date.now(), n: 0, off: false }) }
export const dueCards = (S = get()) => Object.entries(S.srs).filter(([, c]) => !c.off && c.due <= Date.now()).map(([k, c]) => ({ k, ...c })).sort((a, b) => a.due - b.due)
// ---- recording answers
export function record(id, chosen, ok, secs, mode) {
  const at = Date.now(), skipped = chosen == null; put('attempts', uid(), { i: id, k: skipped ? -1 : ok ? 1 : 0, t: Math.min(Math.round(secs), 1200), at, c: chosen, m: mode })
  if (!skipped && !ok) { const m = get().mistakes[id]; put('mistakes', id, { sel: chosen, at, t: Math.round(secs), n: (m?.n || 0) + 1, done: false, off: false }); schedule(`q:${id}`, false) }
  else if (ok && get().mistakes[id] && !get().mistakes[id].off) schedule(`q:${id}`, true)
}
export function addTime(secs) { const d = dayKey(); put('time', d, { s: (get().time[d]?.s || 0) + Math.round(secs) }) }
// ---- statistics
const roll = () => ({ n: 0, ok: 0, sec: 0 })
export function stats(S = get()) {
  const all = roll(), sub = {}, top = {}, days = {}, diff = { 1: roll(), 2: roll(), 3: roll() }; let skipped = 0
  for (const a of Object.values(S.attempts)) { const m = metaOf(a.i); if (!m) continue; if (a.k < 0) { skipped++; continue } const dk = dayKey(a.at); for (const o of [all, sub[m.s] ||= roll(), top[m.t] ||= { ...roll(), over: 0, last: 0 }, days[dk] ||= roll(), diff[m.d]]) { o.n++; o.ok += a.k; o.sec += a.t } if (a.t > m.time * 1.4) top[m.t].over++; top[m.t].last = Math.max(top[m.t].last, a.at) }
  const rep = {}; for (const [id, m] of Object.entries(S.mistakes)) if (!m.off && m.n > 1) { const t = id.split('.')[0]; rep[t] = (rep[t] || 0) + 1 }
  const ranked = Object.entries(top).filter(([, v]) => v.n >= 4).map(([t, v]) => ({ t, acc: v.ok / v.n, avg: v.sec / v.n, ...v })).sort((a, b) => a.acc - b.acc)
  return { all, skipped, sub, top, days, diff, rep, weak: ranked.filter(x => x.acc < .7).slice(0, 5), strong: [...ranked].reverse().filter(x => x.acc >= .7).slice(0, 5), slow: ranked.filter(x => x.over / x.n > .4), ranked }
}
export const pct = o => o?.n ? Math.round(o.ok / o.n * 100) : null
export const isDone = (S, t) => !!S.topics[t]?.done
export const progress = (S = get()) => Math.round(TOPICS.filter(t => isDone(S, t.id)).length / TOPICS.length * 100)
export function streak(S = get()) { const act = new Set([...Object.values(S.attempts).map(a => dayKey(a.at)), ...Object.values(S.writing).map(a => dayKey(a.at)), ...Object.keys(S.words).filter(d => S.words[d].done), ...Object.keys(S.time).filter(d => S.time[d].s >= 60)]); let n = 0, d = Date.now(); if (!act.has(dayKey(d))) d -= DAY; while (act.has(dayKey(d))) { n++; d -= DAY } return n }
// ---- what to study next: your weak topics first, then your focus list, then the normal order
export function nextTopic(S = get(), st = stats(S)) { const f = setting('focus', []), w = st.weak[0]; if (w) return { t: w.t, why: `Your accuracy here is ${Math.round(w.acc * 100)}% over ${w.n} questions.` }; const x = f.find(t => !isDone(S, t)); if (x) return { t: x, why: 'It is on your focus list and not finished yet.' }; const y = TOPICS.find(t => !isDone(S, t.id) && (t.s !== 'gate' || setting('gate', false))); return y ? { t: y.id, why: 'It is the next lesson you have not finished.' } : { t: TOPICS[0].id, why: 'You have finished every lesson. Revise from the start.' } }
export const seenMap = (S = get()) => { const m = {}; for (const a of Object.values(S.attempts)) m[a.i] = (m[a.i] || 0) + 1; return m }
// Level that fits you now: easy below 50%, medium below 80%, hard above
export const levelFor = (t, st = stats()) => { const v = st.top[t]; return !v || v.n < 5 ? 0 : v.ok / v.n < .5 ? 1 : v.ok / v.n < .8 ? 2 : 3 }
export function makeQuiz(topics, n, o = {}) { return pick(topics, n, { seen: seenMap(), seed: uid(), ...o }) }
const T = s => TOPICS.filter(t => t.s === s).map(t => t.id)
export function dailyIds() { const seed = 'daily' + dayKey(), st = stats(), weak = st.weak.map(w => w.t), f = setting('focus', []), q = (s, n) => { const all = T(s), hot = [...weak, ...f].filter(t => all.includes(t)); const a = hot.length ? pick(hot, Math.ceil(n / 2), { seed: seed + s }) : []; return [...a, ...pick(all.filter(t => !a.some(i => i.startsWith(t + '.'))), n - a.length, { seed: seed + s + 'b' })] }; return [...q('quant', 5), ...q('logical', 3), ...q('analytical', 1), ...q('verbal', 4), ...q('di', 2), ...q('pseudo', 3), ...q('visual', 2)] }
// ---- tests
export function finishTest(run) {
  const items = run.sections.flatMap((s, si) => s.ids.map((i, k) => ({ i, si, c: run.ans[`${si}-${k}`]?.c ?? null, t: Math.round(run.ans[`${si}-${k}`]?.t || 0), ok: run.ans[`${si}-${k}`]?.ok ? 1 : 0, m: run.ans[`${si}-${k}`]?.m ? 1 : 0 })))
  const id = uid(), right = items.filter(x => x.ok).length, wrong = items.filter(x => x.c != null && !x.ok).length
  if (!run.saved) items.forEach(x => record(x.i, x.c, !!x.ok, x.t, run.mode))
  const mk = x => run.gate ? getQ(x.i).marks : 1, max = items.reduce((a, x) => a + mk(x), 0), pen = items.reduce((a, x) => { if (x.c == null || x.ok) return a; const q = getQ(x.i); return a + (run.gate ? (q.nat || q.msq ? 0 : q.marks / 3) : run.neg || 0) }, 0)
  const used = Math.min(Math.round((Date.now() - run.start) / 1000), run.limit || 1e9), score = Math.round((items.reduce((a, x) => a + (x.ok ? mk(x) : 0), 0) - pen) * 100) / 100
  put('tests', id, { name: run.name, kind: run.kind || 'practice', mode: run.mode, at: Date.now(), neg: run.neg || 0, sec: run.sections.map(s => s.name), items, right, wrong, skip: items.length - right - wrong, total: items.length, max, pen: Math.round(pen * 100) / 100, score, used, tag: run.tag || '', topic: run.topic || '', mix: run.mix || '' })
  if (run.topic && items.length >= 5) { const good = right / items.length >= .7; schedule(`topic:${run.topic}`, good) }
  return id
}
export { SUBJECTS, TOPIC, idsFor }
