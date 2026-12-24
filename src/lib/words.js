import { WORDS } from '../data/english.js'
import { get, put, dayKey } from './store.js'
export const allWords = (S = get()) => [...WORDS, ...Object.values(S.mywords).filter(w => !w.off).map(w => ({ ...w, mine: true }))]
export const findWord = (w, S) => allWords(S).find(x => x.w === w)
// Words for a day are chosen once and then stay fixed for that day
export function todayWords(n = 5) { const S = get(), d = dayKey(), have = S.words[d]?.list; if (have) return have; const used = new Set(Object.values(S.words).flatMap(x => x.list || [])), pool = allWords(S), list = [...pool.filter(w => w.mine && !used.has(w.w)), ...pool.filter(w => !w.mine && !used.has(w.w))].slice(0, n).map(w => w.w); if (list.length < n) list.push(...pool.filter(w => !list.includes(w.w)).sort((a, b) => (S.srs[`w:${a.w}`]?.st || 0) - (S.srs[`w:${b.w}`]?.st || 0)).slice(0, n - list.length).map(w => w.w)); put('words', d, { list }); return list }
export const wordStreak = S => { let n = 0; const d = new Date(); if (!S.words[dayKey(+d)]?.done) d.setDate(d.getDate() - 1); while (S.words[dayKey(+d)]?.done) { n++; d.setDate(d.getDate() - 1) } return n }
