// One engine for all tests. Deadlines are real clock times, so a reload or a sleeping tab cannot stop the timer.
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Flag, ChevronLeft, ChevronRight, Clock, Pause } from 'lucide-react'
import { getQ, isRight, isBlank, orderOf, shuffleIds } from '../data/bank.js'
import { finishTest, record, addTime } from '../lib/engine.js'
import { put, get, uid } from '../lib/store.js'
import { Body, Options, Explain, Meta, Hint } from './Question.jsx'
import { mmss, Modal } from './ui.jsx'
const LIVE = 'aa-live'
let live = null; try { live = JSON.parse(localStorage.getItem(LIVE)) } catch { /* no saved test */ }
// A damaged or outdated test is dropped, so it cannot block the app
try { if (live && !(live.id && live.ans && live.sections.length && live.sections[live.si].ids[live.qi] && live.sections.every(x => x.ids.every(i => getQ(i))))) live = null } catch { live = null }
const keep = r => { live = r; try { r ? localStorage.setItem(LIVE, JSON.stringify(r)) : localStorage.removeItem(LIVE) } catch { /* memory only */ } }
export const liveRun = () => live
/** start({name, mode:'practice'|'timed'|'exam'|'speed'|'sectional', sections:[{name, ids, secs}], limit, perQ, neg}) */
export function start(cfg) { const now = Date.now(); cfg = { ...cfg, sections: cfg.sections.map(s => ({ ...s, ids: shuffleIds(s.ids) })) }; keep({ id: uid(), mix: uid(), ans: {}, si: 0, qi: 0, start: now, end: cfg.limit ? now + cfg.limit * 1000 : 0, secEnd: cfg.mode === 'sectional' ? now + cfg.sections[0].secs * 1000 : 0, qStart: now, qEnd: cfg.perQ ? now + cfg.perQ * 1000 : 0, saved: cfg.mode === 'practice', ...cfg }) }
export default function Runner() {
  const nav = useNavigate(), [r, setR] = useState(live), [now, setNow] = useState(Date.now()), [ask, setAsk] = useState(false), [wrongs, setW] = useState([]), done = useRef(false), ref = useRef(r)
  ref.current = r
  const upd = f => { const n = f(structuredClone(ref.current)); ref.current = n; keep(n); setR(n) }
  useEffect(() => { if (!r) nav('/', { replace: true }); const i = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(i) }, []) // eslint-disable-line
  const key = r && `${r.si}-${r.qi}`, sec = r?.sections[r.si], practice = r?.mode === 'practice', perQ = !!r?.perQ
  const clock = n => { const t = Date.now(), k = `${n.si}-${n.qi}`, a = n.ans[k] ||= { c: null, t: 0 }; if (!(practice && a.shown)) a.t += (t - n.qStart) / 1000; n.qStart = t; return n }
  const finish = () => { if (done.current) return; done.current = true; const n = clock(structuredClone(ref.current)); addTime(Math.min((Date.now() - n.start) / 1000, n.limit || 7200)); const id = finishTest(n); if (n.kind === 'game') { const g = get().games[n.game]; put('games', n.game, { plays: (g?.plays || 0) + 1 }) } keep(null); nav(`/report/${id}`, { replace: true }) }
  const go = (si, qi) => { setW([]); upd(n => { clock(n); if (si !== n.si && n.mode === 'sectional') n.secEnd = Date.now() + n.sections[si].secs * 1000; n.si = si; n.qi = qi; if (n.perQ) n.qEnd = Date.now() + n.perQ * 1000; return n }); scrollTo(0, 0) }
  const last = r && r.qi === sec.ids.length - 1, lastSec = r && r.si === r.sections.length - 1
  const next = () => !last ? go(r.si, r.qi + 1) : !lastSec ? go(r.si + 1, 0) : finish()
  useEffect(() => { if (!r || done.current) return; if (r.end && now >= r.end) return finish(); if (r.secEnd && now >= r.secEnd) return lastSec ? finish() : go(r.si + 1, 0); if (r.perQ && now >= r.qEnd) next() }, [now]) // eslint-disable-line
  // Keyboard: 1 to 5 choose, arrows move, M marks for review
  const keys = useRef(null); useEffect(() => { const f = e => { if (e.target.closest('input,textarea,select,[role=dialog]') || e.ctrlKey || e.metaKey || e.altKey) return; keys.current?.(e) }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [])
  if (!r) return null
  const q = getQ(sec.ids[r.qi]), a = r.ans[key] || { c: null }, order = orderOf(q, r.mix), left = r.end ? (r.end - now) / 1000 : 0
  const choose = i => {
    if (practice) { const ok = isRight(q, i), first = !a.shown && !wrongs.length; if (first) { const secs = (a.t || 0) + (Date.now() - r.qStart) / 1000; record(q.id, i, ok, secs, 'practice') } if (!ok) { setW(w => [...w, i]); if (first) upd(n => { clock(n); n.ans[key].c = i; n.ans[key].ok = false; return n }); return } upd(n => { clock(n); const x = n.ans[key]; if (q.nat || q.msq) { x.ok = x.c == null; x.c = i } else if (x.c == null) { x.c = i; x.ok = true } x.shown = true; return n }); return }
    upd(n => { clock(n); const v = isBlank(i) || (n.mode !== 'speed' && !q.nat && !q.msq && a.c === i) ? null : i; Object.assign(n.ans[key], { c: v, ok: isRight(q, v) }); return n }); if (r.mode === 'speed' && !q.nat && !q.msq) setTimeout(next, 120)
  }
  const show = () => { if (a.c == null && !wrongs.length) record(q.id, null, false, (Date.now() - r.qStart) / 1000, 'practice'); upd(n => { clock(n); n.ans[key].shown = true; return n }) }
  const flag = () => upd(n => { clock(n); n.ans[key].m = !n.ans[key].m; return n })
  const canBack = !perQ && r.mode !== 'speed'
  keys.current = e => { if (ask) return; const n = order[+e.key - 1]; if (n != null && !q.nat && !q.msq && !(practice && (a.shown || wrongs.includes(n)))) choose(n); else if (e.key === 'ArrowRight' && !(last && (lastSec || r.mode === 'sectional'))) next(); else if (e.key === 'ArrowLeft' && canBack && r.qi) go(r.si, r.qi - 1); else if (e.key.toLowerCase() === 'm' && canBack && !practice) flag() }
  const all = r.sections.flatMap((s, si) => s.ids.map((_, qi) => ({ si, qi, k: `${si}-${qi}` }))), answered = all.filter(x => r.ans[x.k]?.c != null).length, marked = all.filter(x => r.ans[x.k]?.m).length
  const secLeft = r.secEnd ? (r.secEnd - now) / 1000 : perQ ? (r.qEnd - now) / 1000 : 0
  const Time = ({ s, l }) => <span role="timer" className={`chip text-[16px] tabular-nums ${s < 30 ? 'bg-bad text-onb' : ''}`}><Clock size={16} />{mmss(s)}{l && <span className="font-medium"> {l}</span>}</span>
  return <div className="mx-auto max-w-5xl">
    <div className="sticky top-0 z-20 -mx-4 mb-5 flex flex-wrap items-center gap-2.5 border-b border-line bg-page px-4 py-3"><div className="mr-auto"><p className="m-0 font-head">{r.name}</p><p className="m-0 text-sm text-mute">{r.sections.length > 1 ? `${sec.name}: ` : ''}question {r.qi + 1} of {sec.ids.length}</p></div>{r.end > 0 && <Time s={left} l="left" />}{r.secEnd > 0 && <Time s={secLeft} l="in section" />}{perQ && <Time s={secLeft} l="this question" />}{!r.end && !r.secEnd && !perQ && <span className="chip tabular-nums"><Clock size={16} />{mmss((now - r.start) / 1000)}</span>}<button className="btn" onClick={() => practice ? finish() : setAsk(true)}>{practice ? 'Finish' : 'Submit'}</button></div>
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_230px]">
      <div className="grid content-start gap-5"><Meta q={q} /><Body q={q} reveal={practice && a.shown} /><Options key={q.id} q={q} order={order} chosen={a.c} pickOne={choose} live={!practice} reveal={practice && a.shown} wrongs={practice ? wrongs : []} />
        {practice && !a.shown && <div className="flex flex-wrap items-start gap-2.5"><Hint key={q.id} t={q.h} /><button className="btn" onClick={show}>Show the solution</button></div>}
        {practice && !a.shown && wrongs.length > 0 && <p role="status" className="m-0 font-semibold text-bad">Not quite. Try again, or look at the solution.</p>}
        {practice && a.shown && <Explain q={q} />}
        <div className="flex flex-wrap gap-2.5">{canBack && <button className="btn" disabled={!r.qi && (r.mode === 'sectional' || !r.si)} onClick={() => r.qi ? go(r.si, r.qi - 1) : go(r.si - 1, r.sections[r.si - 1].ids.length - 1)}><ChevronLeft size={18} />Previous</button>}{canBack && !practice && <button className="btn" aria-pressed={!!a.m} onClick={flag}><Flag size={18} fill={a.m ? 'currentColor' : 'none'} />{a.m ? 'Marked' : 'Mark for review'}</button>}<button className="btn btn-p ml-auto" onClick={() => last && lastSec && !practice ? setAsk(true) : last && !lastSec && r.mode === 'sectional' ? setAsk('sec') : next()}>{last && lastSec ? 'Finish' : last && r.sections.length > 1 ? 'Next section' : a.c == null && !practice ? 'Skip' : 'Next'}<ChevronRight size={18} /></button></div></div>
      <aside className="card h-fit"><p className="m-0 mb-2 font-semibold">{answered} of {all.length} answered</p>{r.sections.map((s, si) => <div key={si} className="mb-3">{r.sections.length > 1 && <p className="m-0 mb-1 text-sm text-mute">{s.name}</p>}<div className="grid grid-cols-8 gap-1.5 lg:grid-cols-5">{s.ids.map((_, qi) => { const x = r.ans[`${si}-${qi}`], cur = si === r.si && qi === r.qi; return <button key={qi} disabled={!canBack || (r.mode === 'sectional' && si !== r.si)} onClick={() => go(si, qi)} aria-label={`Question ${qi + 1}, ${x?.c != null ? 'answered' : 'not answered'}${x?.m ? ', marked for review' : ''}`} aria-current={cur} className={`relative min-h-9 rounded-lg text-sm font-semibold ${x?.c != null ? 'bg-brand text-onb' : x ? 'bg-[color-mix(in_srgb,var(--bad)_20%,var(--card))]' : 'bg-sunk'} ${cur ? 'ring-2 ring-ink' : ''}`}>{qi + 1}{x?.m && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-card bg-brand2" />}</button> })}</div></div>)}<p className="m-0 text-sm text-mute">Filled: answered. Red tint: seen, not answered. Dot: marked.</p>{r.gate && <p className="m-0 mt-2 text-sm">Wrong single choice: −⅓ (1 mark) or −⅔ (2 marks). No minus for number or choose-all questions.</p>}{r.neg > 0 && <p className="m-0 mt-2 text-sm">Wrong answer: −{r.neg}</p>}</aside>
    </div>
    {ask && <Modal title={ask === 'sec' ? 'Leave this section?' : 'Submit the test?'} close={() => setAsk(false)}><p className="mt-0">{ask === 'sec' ? 'You cannot come back to this section.' : `${answered} answered, ${all.length - answered} not answered, ${marked} marked for review.`}</p><div className="flex flex-wrap gap-2.5"><button className="btn btn-p" onClick={() => { setAsk(false); ask === 'sec' ? go(r.si + 1, 0) : finish() }}>{ask === 'sec' ? 'Next section' : 'Submit'}</button><button className="btn" onClick={() => setAsk(false)}>Keep working</button></div></Modal>}
  </div>
}
