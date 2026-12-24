import { useEffect, useRef, useState } from 'react'
import { opts, mark } from '../lib/recall.js'
import { mmss } from './ui.jsx'
import { addTime } from '../lib/engine.js'
// One quick fact at a time. Wrong ones are asked again at the end.
export default function Drill({ facts, typed, onDone, done }) {
  const [L, setL] = useState(facts), [i, setI] = useState(0), [c, setC] = useState(null), [t, setT] = useState(''), [ok, setOk] = useState(0), t0 = useRef(Date.now()), [end, setEnd] = useState(0), inp = useRef(null), f = L[i], [o, setO] = useState(() => opts(facts[0])), firstRun = i < facts.length
  useEffect(() => { if (typed) inp.current?.focus() }, [i, typed])
  const go = () => { if (i + 1 < L.length) { setO(opts(L[i + 1])); setI(i + 1); setC(null); setT('') } else { const s = (Date.now() - t0.current) / 1000; setEnd(s); addTime(Math.min(s, 900)); onDone?.(ok, facts.length) } }
  const norm = x => String(x).replace(/[\s%,]/g, ''), good = v => norm(v) === norm(f.a)
  const ans = v => { if (c != null || v === '') return; setC(v); const g = good(v); if (firstRun) { mark(f.id, g); if (g) setOk(ok + 1) } if (!g) setL([...L, f]) }
  useEffect(() => { if (c != null && good(c)) { const x = setTimeout(go, 420); return () => clearTimeout(x) } }, [c]) // eslint-disable-line
  if (end) return <div className="grid gap-3"><p className="m-0 font-head text-2xl">{ok} of {facts.length} right the first time</p><p className="m-0">Time: {mmss(end)}. {ok === facts.length ? 'Excellent recall.' : 'The ones you missed will come back first next time.'}</p>{done}</div>
  return <div className="grid gap-4"><div className="flex justify-between text-mute"><span>{firstRun ? `${i + 1} of ${facts.length}` : 'Once more'}</span><span>{ok} right</span></div><p className="m-0 py-3 text-center font-head text-[clamp(30px,9vw,46px)]">{f.q}</p>
    {typed ? <form className="flex gap-2.5" onSubmit={e => { e.preventDefault(); c == null ? ans(t.trim()) : go() }}><input ref={inp} id="drill-in" className="field text-center text-xl" autoComplete="off" inputMode={/^[\d.]+$/.test(f.a) ? 'decimal' : 'text'} aria-label="Your answer" value={t} readOnly={c != null} onChange={e => setT(e.target.value)} /><button className="btn btn-p">{c == null ? 'Check' : 'Next'}</button></form> : <div className="grid grid-cols-2 gap-2.5">{o.map(x => <button key={x} disabled={c != null} onClick={() => ans(x)} className={`min-h-14 rounded-2xl border-2 text-xl font-semibold ${c != null && good(x) ? 'border-good bg-[color-mix(in_srgb,var(--good)_15%,var(--card))]' : c === x ? 'border-bad' : 'border-line bg-card enabled:hover:bg-sunk'}`}>{x}</button>)}</div>}
    {c != null && !good(c) && <div role="status" className="grid gap-3 rounded-2xl bg-sunk p-4"><p className="m-0"><b>{f.q} = {f.a}</b></p><p className="m-0">{f.tip}</p>{!typed && <button className="btn btn-p w-fit" onClick={go}>Next</button>}</div>}</div>
}
