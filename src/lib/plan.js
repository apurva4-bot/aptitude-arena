// Autopilot: works out what to do today from your real results, and ticks steps by itself.
import { get, put, setting, setSetting, dayKey } from './store.js'
import { stats, nextTopic, dueCards, isDone, dailyIds, makeQuiz, levelFor, DAY } from './engine.js'
import { TOPIC, metaOf, topicsOf } from '../data/bank.js'
import { recallDone } from './recall.js'
import { paper, MOCKS } from '../data/papers.js'
const today = ts => dayKey(ts) === dayKey()
export function plan(S = get()) {
  const st = stats(S), saved = setting('plan', null), topic = saved?.d === dayKey() && TOPIC[saved.t] ? saved.t : nextTopic(S, st).t, T = Object.values(S.tests), day = T.filter(t => today(t.at)), due = dueCards(S).filter(c => c.k.startsWith('q:') && metaOf(c.k.slice(2))).map(c => c.k.slice(2)), lv = levelFor(topic, st), n = TOPIC[topic].name, L = []
  L.push({ id: 'recall', name: 'Quick recall: tables and percentages', mins: 2, done: recallDone(S), to: '/recall' })
  if (due.length || day.some(t => t.tag === 'plan:rev')) L.push({ id: 'rev', name: `Fix ${due.length || ''} question${due.length === 1 ? '' : 's'} you missed before`.replace('  ', ' '), mins: Math.max(3, Math.min(15, due.length) * 1.5), done: !due.length || day.some(t => t.tag === 'plan:rev'), cfg: () => ({ name: 'Revision: missed questions', tag: 'plan:rev', kind: 'practice', mode: 'practice', sections: [{ name: 'Missed', ids: due.slice(0, 15) }] }) })
  L.push({ id: 'learn', name: `Read the lesson: ${n}`, mins: 12, done: isDone(S, topic) || S.topics[topic]?.read === dayKey(), to: `/t/${topic}` })
  L.push({ id: 'quiz', name: `10 questions on ${n}${lv ? `, ${['', 'beginner', 'intermediate', 'advanced'][lv]} level` : ''}`, mins: 12, done: day.some(t => t.topic === topic), cfg: () => ({ name: n, topic, tag: 'plan:quiz', kind: 'practice', mode: 'practice', sections: [{ name: n, ids: makeQuiz([topic], 10, { d: lv }) }] }) })
  L.push({ id: 'daily', name: 'Daily challenge: 20 mixed questions', mins: 22, done: day.some(t => t.kind === 'daily'), cfg: () => ({ name: 'Daily challenge', kind: 'daily', mode: 'timed', sections: [{ name: 'Mixed', ids: dailyIds() }] }) })
  if (setting('gate', false)) L.push({ id: 'gate', name: 'GATE set: 5 questions', mins: 10, done: day.some(t => t.tag === 'plan:gate'), cfg: () => ({ name: 'GATE set', tag: 'plan:gate', gate: true, kind: 'practice', mode: 'timed', sections: [{ name: 'GATE', ids: makeQuiz(topicsOf('gate').map(t => t.id), 5) }] }) })
  L.push({ id: 'words', name: '5 English words with a timer', mins: 5, done: !!S.words[dayKey()]?.done, to: '/english' })
  const mocks = T.filter(t => (t.kind === 'mock' || t.kind === 'company')), doneToday = mocks.some(t => today(t.at)); if (st.all.n > 60 && (doneToday || !mocks.some(t => t.at > Date.now() - 7 * DAY))) { const m = MOCKS[1], k = Array.from({ length: m.count }, (_, i) => i + 1).find(i => !T.some(t => t.tag === `paper:${m.id}:${i}`)) || 1; L.push({ id: 'mock', name: 'Weekly mock test', mins: 42, done: doneToday, cfg: () => paper(m, k) }) }
  return { steps: L, topic, next: L.find(x => !x.done) }
}
// Fix today's topic the first time you act, so the plan does not change under you
export const lock = p => { if (setting('plan', null)?.d !== dayKey()) setSetting('plan', { d: dayKey(), t: p.topic }) }
export const readLesson = t => { if (get().topics[t]?.read !== dayKey()) put('topics', t, { read: dayKey() }) }
