import { useNavigate, Link } from 'react-router-dom'
import { Check, Play } from 'lucide-react'
import { useStore } from '../lib/store.js'
import { plan, lock } from '../lib/plan.js'
import { start } from './Runner.jsx'
import { Card } from './ui.jsx'
export const usePlan = () => { const S = useStore(), nav = useNavigate(), p = plan(S), go = s => { lock(p); if (s.to) return nav(s.to); start(s.cfg()); nav('/run') }; return { ...p, go } }
export default function Plan() {
  const { steps, next, go } = usePlan(), n = steps.filter(s => s.done).length, left = steps.filter(s => !s.done).reduce((a, s) => a + s.mins, 0)
  return <Card className="border-2 border-brand"><div className="mb-3 flex flex-wrap items-center justify-between gap-3"><div><h2 className="m-0 text-2xl">Today’s plan</h2><p className="m-0 text-mute">{next ? `${n} of ${steps.length} done, about ${Math.round(left)} minutes left. Steps tick themselves.` : 'All done for today. See you tomorrow.'}</p></div>{next && <button className="btn btn-p px-6" onClick={() => go(next)}><Play size={18} />{n ? 'Do the next step' : 'Start my day'}</button>}</div>
    <ol className="m-0 grid list-none p-0">{steps.map(s => <li key={s.id} className="border-t border-line"><button onClick={() => go(s)} className="flex min-h-12 w-full items-center gap-3 rounded-lg px-1 py-2 text-left hover:bg-sunk"><span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 ${s.done ? 'border-good bg-good text-page' : s === next ? 'border-brand' : 'border-line'}`}>{s.done && <Check size={17} strokeWidth={3} aria-label="Done" />}</span><span className={`grow ${s.done ? 'text-mute line-through' : s === next ? 'font-semibold' : ''}`}>{s.name}</span><span className="shrink-0 text-sm text-mute">{Math.round(s.mins)} min</span></button></li>)}</ol></Card>
}
// Shown on a report: one tap to the next step
export function NextStep() { const { next, go } = usePlan(); return next ? <Card tint="var(--c-quant)" className="mb-5 flex flex-wrap items-center justify-between gap-3"><span><b>Next in today’s plan: </b>{next.name}</span><button className="btn btn-p" onClick={() => go(next)}><Play size={18} />Go on</button></Card> : <Card tint="var(--c-logical)" className="mb-5">Today’s plan is complete. <Link className="font-semibold text-brand" to="/">Back to the dashboard</Link></Card> }
