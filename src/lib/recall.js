// Daily quick recall: missed facts come back first, then facts you have not seen.
import { DECKS, FACT } from '../data/recall.js'
import { get, put, dayKey } from './store.js'
import { DAY } from './engine.js'
const sh = a => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[x[i], x[j]] = [x[j], x[i]] } return x }
const GAP = [0, 1, 3, 7, 14, 30]
export const opts = f => sh([f.a, ...sh([...new Set(f.w)].filter(x => x !== f.a)).slice(0, 3)])
const rank = (S, f) => { const r = S.rec[f.id]; return !r ? 1 : r.st === 0 ? 0 : r.at + GAP[r.st] * DAY < Date.now() ? .5 : 2 + r.st }
export const pickFacts = (deck, n, S = get()) => sh(DECKS[deck].facts).sort((a, b) => rank(S, a) - rank(S, b)).slice(0, n)
export const todayFacts = () => sh([...pickFacts('tb', 3), ...pickFacts('fm', 1), ...pickFacts('pf', 3), ...pickFacts('pu', 1), ...pickFacts(Math.random() < .5 ? 'sq' : 'cu', 1), ...pickFacts('rt', 1)])
export const mark = (id, ok) => { const r = get().rec[id]; put('rec', id, { st: ok ? Math.min(5, (r?.st ?? 0) + 1) : 0, n: (r?.n || 0) + 1, miss: (r?.miss || 0) + (ok ? 0 : 1), at: Date.now() }) }
export const known = (S, deck) => DECKS[deck].facts.filter(f => S.rec[f.id]?.st > 0).length
export const missed = S => Object.entries(S.rec).filter(([id, r]) => r.st === 0 && FACT[id]).map(([id]) => FACT[id])
export const recallDone = (S, d = dayKey()) => S.set.recall?.v?.d === d
