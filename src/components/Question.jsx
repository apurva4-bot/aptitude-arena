import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, X, Lightbulb } from 'lucide-react'
import { Viz, DIChart, Fig } from './Fig.jsx'
import { Lines, LV } from './ui.jsx'
import { TOPIC, SUBJECTS, formulaFor, answerText, isRight, sampleOf } from '../data/bank.js'
const ROM = 'ABCDE'
export function Body({ q, reveal }) {
  return <div className="grid gap-4">
    {q.di && <DIChart s={q.di} reveal={reveal} />}
    {q.passage && <blockquote className="m-0 max-h-80 overflow-auto rounded-2xl bg-sunk p-4">{q.passage}</blockquote>}
    <p className="m-0 max-w-[70ch] text-[18px] leading-relaxed">{q.q}</p>
    {q.list && <ul className={`m-0 grid gap-1.5 pl-5 ${q.t === 'input_output' ? 'font-mono text-[15px]' : ''}`}>{q.list.map((l, i) => <li key={i}>{l}</li>)}</ul>}
    {q.list2 && <div className="grid gap-1.5 rounded-2xl bg-sunk p-4">{q.list2.map((l, i) => <p key={i} className="m-0 font-medium">{l}</p>)}</div>}
    {q.code && <div><p className="m-0 mb-1.5 text-sm font-semibold text-mute">{{ text: 'Pseudocode', java: 'Java style', python: 'Python style', sql: 'Tables and query', js: 'JavaScript' }[q.lang]}</p><pre className="code">{q.code}</pre></div>}
    <Viz v={q.viz} />
  </div>
}
// Number answers (NAT): type a value. live = save every key press (exams), otherwise a Check button.
function NumAns({ q, chosen, pickOne, reveal, live }) {
  const [v, setV] = useState(chosen ?? ''), ok = reveal && isRight(q, chosen), set = x => { const y = x.replace(/[^\d.\-]/g, ''); setV(y); if (live) pickOne(y) }
  return <form className="grid gap-2.5" onSubmit={e => { e.preventDefault(); if (!live && String(v).trim()) pickOne(v) }}><label className="grid max-w-xs gap-1 font-semibold">Type your answer<input id={`nat-${q.id}`} className={`field text-xl ${reveal ? ok ? 'border-good' : 'border-bad' : ''}`} inputMode="decimal" autoComplete="off" value={reveal ? chosen ?? '' : v} readOnly={reveal} onChange={e => set(e.target.value)} /></label>{reveal ? <p className="m-0 font-semibold">Correct answer: {answerText(q)}{q.tol > 0 && ' (a small rounding difference is accepted)'}</p> : <div className="flex flex-wrap gap-2.5">{!live && <button className="btn btn-p" disabled={!String(v).trim()}>Check</button>}<button type="button" className="btn" onClick={() => set(String(v).startsWith('-') ? String(v).slice(1) : `-${v}`)}>+ / −</button></div>}</form>
}
// Several correct options (MSQ): all of them must be chosen, and no others
function ManyAns({ q, chosen, pickOne, reveal, live, order }) {
  const [loc, setLoc] = useState([]), sel = (reveal || live ? chosen : loc) || [], tog = i => { const n = sel.includes(i) ? sel.filter(x => x !== i) : [...sel, i].sort(); live ? pickOne(n) : setLoc(n) }
  return <div className="grid gap-2.5"><p className="m-0 font-semibold">Choose every correct option. There can be one or more.</p>{order.map(i => { const o = q.o[i], on = sel.includes(i), r = q.msq.includes(i); return <button key={i} role="checkbox" aria-checked={on} disabled={reveal} onClick={() => tog(i)} className={`flex min-h-12 items-center gap-3 rounded-2xl border-2 px-3.5 py-2.5 text-left ${reveal && r ? 'border-good bg-[color-mix(in_srgb,var(--good)_13%,var(--card))]' : reveal && on ? 'border-bad bg-[color-mix(in_srgb,var(--bad)_11%,var(--card))]' : on ? 'border-brand bg-sunk' : 'border-line bg-card hover:bg-sunk'}`}><span className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 ${on ? 'border-brand bg-brand text-onb' : 'border-mute'}`}>{on && <Check size={16} />}</span><span className="grow">{o}</span>{reveal && r && <Check size={18} className="shrink-0 text-good" aria-label="Correct answer" />}{reveal && on && !r && <X size={18} className="shrink-0 text-bad" aria-label="Wrong" />}</button> })}{!live && !reveal && <button className="btn btn-p w-fit" disabled={!sel.length} onClick={() => pickOne(sel)}>Check</button>}</div>
}
// state: chosen index, reveal: show right and wrong
export function Options({ q, chosen, pickOne, reveal, wrongs = [], live, order = q.o.map((_, i) => i) }) {
  if (q.nat) return <NumAns key={q.id} {...{ q, chosen, pickOne, reveal, live }} />
  if (q.msq) return <ManyAns key={q.id} {...{ q, chosen, pickOne, reveal, live, order }} />
  const cls = i => reveal && i === q.a ? 'border-good bg-[color-mix(in_srgb,var(--good)_13%,var(--card))]' : (reveal && chosen === i) || wrongs.includes(i) ? 'border-bad bg-[color-mix(in_srgb,var(--bad)_11%,var(--card))]' : chosen === i ? 'border-brand bg-sunk' : 'border-line bg-card hover:bg-sunk'
  const mark = i => reveal && i === q.a ? <Check size={18} className="shrink-0 text-good" aria-label="Correct answer" /> : (reveal && chosen === i) || wrongs.includes(i) ? <X size={18} className="shrink-0 text-bad" aria-label="Wrong" /> : null
  if (q.figOpts) return <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{order.map((i, n) => <button key={i} disabled={reveal || wrongs.includes(i)} aria-pressed={chosen === i} onClick={() => pickOne(i)} className={`grid min-h-11 place-items-center gap-1 rounded-2xl border-2 p-2.5 ${cls(i)}`}><Fig f={q.figOpts[i]} size={104} sq={q.sq} box={!q.sq} hi={reveal && i === q.a ? q.reveal : null} label={`Option ${ROM[n]}`} /><span className="flex items-center gap-1 font-semibold">{ROM[n]} {mark(i)}</span></button>)}</div>
  return <div className={`grid gap-2.5 ${q.o.every(o => o.length < 26) ? 'sm:grid-cols-2' : ''}`}>{order.map((i, n) => <button key={i} disabled={reveal || wrongs.includes(i)} aria-pressed={chosen === i} onClick={() => pickOne(i)} className={`flex min-h-12 items-center gap-3 rounded-2xl border-2 px-3.5 py-2.5 text-left ${cls(i)}`}><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sunk text-sm font-semibold">{ROM[n]}</span><span className={`grow ${/^[●■▲✚]/.test(q.o[i]) ? 'text-2xl leading-none' : q.code || q.t === 'input_output' ? 'font-mono' : ''}`}>{q.o[i]}</span>{mark(i)}</button>)}</div>
}
const Trace = ({ p }) => <div className="scroll"><table className="t font-mono text-[14px]"><thead><tr><th>Step</th><th>What happens</th>{p.vars.map(v => <th key={v}>{v}</th>)}</tr></thead><tbody>{p.trace.map((r, i) => <tr key={i}><td>{i + 1}</td><td className="whitespace-nowrap">{r.s}</td>{p.vars.map(v => <td key={v} className="whitespace-nowrap">{r.v[v] ?? '–'}</td>)}</tr>)}</tbody></table>{p.more > 0 && <p className="text-mute">…and {p.more} more steps that follow the same pattern.</p>}</div>
// Several ways to the same answer. If one does not click, one tap shows the next.
function Ways({ q }) {
  const [i, setI] = useState(0), W = [q.sc && ['Fastest way', <p className="m-0">{q.sc}</p>], q.pop && ['Popular exam trick', <p className="m-0">{q.pop}</p>, 1], q.alt && ['Another way', <p className="m-0">{q.alt}</p>, 1], q.opt && ['Use the options', <p className="m-0">{q.opt}</p>], ['Step by step', <><Lines t={q.e} />{q.ev && <Viz v={q.ev} />}{q.trace && <Trace p={q.trace} />}</>]].filter(Boolean), k = Math.min(i, W.length - 1), ex = q.opt ? sampleOf(q.t, +q.id.split('.')[1]) : ''
  return <div className="grid gap-3"><p className="m-0"><b>{W.length} ways to solve this.</b> Not clear? Try the next one.</p><div role="tablist" aria-label="Ways to solve" className="flex flex-wrap gap-2">{W.map(([n], j) => <button key={n} role="tab" aria-selected={j === k} onClick={() => setI(j)} className={`min-h-11 rounded-xl border px-3 font-semibold ${j === k ? 'border-transparent bg-brand text-onb' : 'border-line bg-card hover:bg-sunk'}`}>{j + 1}. {n}</button>)}</div>
    <div role="tabpanel" className="grid gap-3 rounded-xl border-l-4 border-brand2 bg-card px-3.5 py-3">{W[k][1]}{W[k][2] && ex && ex !== q.q && /\d/.test(q.pop || q.alt) && <p className="m-0 text-sm text-mute">The numbers here come from an example, not from your question. Similar example: {ex}</p>}</div>{k < W.length - 1 && <button className="btn w-fit" onClick={() => setI(k + 1)}>I did not get it, show the next way</button>}</div>
}
export function Explain({ q }) {
  const f = formulaFor(q), t = TOPIC[q.t], how = t.how || ['Say what is asked in your own words.', 'Write down what is given, with units.', 'Choose the rule that links the two.', 'Check that the answer is a sensible size.']
  return <div className="grid gap-4 rounded-2xl bg-sunk p-4"><Ways key={q.id} q={q} />{f && <p className="m-0"><b>Formula: </b>{f.name}: {f.f}</p>}<details><summary className="min-h-11 py-2 font-semibold">Understand this type better: {q.c}</summary><div className="grid gap-3 pt-1"><div><p className="m-0 font-semibold">How to start next time</p><ol className="m-0 pl-5">{how.map(x => <li key={x}>{x}</li>)}</ol></div>{q.h && <div><p className="m-0 font-semibold">The key idea</p><p className="m-0">{q.h}</p></div>}<div><p className="m-0 font-semibold">Traps in {t.name}</p><ul className="m-0 pl-5">{t.miss.map(x => <li key={x}>{x}</li>)}</ul></div><Link className="font-semibold text-brand underline" to={`/t/${q.t}`}>Read the full lesson</Link></div></details></div>
}
export const Meta = ({ q }) => <div className="flex flex-wrap gap-2"><span className="chip" style={{ color: SUBJECTS[q.s].color }}>{TOPIC[q.t].name}</span><span className="chip">{LV[q.d]}</span>{q.s === 'gate' && <span className="chip">{q.marks} mark{q.marks > 1 ? 's' : ''}{q.nat ? ', number answer' : q.msq ? ', choose all' : ''}</span>}<span className="chip">about {q.time} s</span></div>
// Hint button used in practice
export const Hint = ({ t }) => { const [o, s] = useState(false); return t ? o ? <p className="m-0 flex gap-2 rounded-2xl bg-sunk p-3.5"><Lightbulb size={20} className="shrink-0 text-warn" />{t}</p> : <button className="btn w-fit" onClick={() => s(true)}><Lightbulb size={18} />Show a hint</button> : null }
