import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { CheckCircle2, Play, ArrowRight } from 'lucide-react'
import { useStore, put, setting } from '../lib/store.js'
import { stats, pct, isDone, ensure, schedule, nextTopic } from '../lib/engine.js'
import { SUBJECTS, TOPIC, TOPICS, topicsOf, idsFor, typesFor, getQ, DI_SETS, DIQ } from '../data/bank.js'
import { FORMULAS } from '../data/formulas.js'
import { Card, H, Bar, Tabs, Ring, LV, Lines, Empty } from '../components/ui.jsx'
import { Body, Explain, Options } from '../components/Question.jsx'
import { DIChart } from '../components/Fig.jsx'
import { start } from '../components/Runner.jsx'
import QuizSetup from '../components/QuizSetup.jsx'
import { FormulaCard } from './Formulas.jsx'
import { SHORT } from '../data/shortcuts.js'
import { SHEET } from '../data/recall.js'
import { Sheet, ShortList } from './Recall.jsx'
import { readLesson } from '../lib/plan.js'
import Flash from '../components/Flash.jsx'
import { CodeList } from './Code.jsx'
export const TopicTile = ({ t, S, st }) => { const v = st.top[t.id], c = SUBJECTS[t.s].color; return <Link to={`/t/${t.id}`} className="card flex flex-col gap-2.5 transition-shadow hover:shadow-lg"><div className="flex items-start justify-between gap-2"><h3 className="m-0 text-lg">{t.name}</h3>{isDone(S, t.id) && <CheckCircle2 size={22} className="shrink-0 text-good" aria-label="Finished" />}</div><p className="m-0 text-mute">{LV[t.lv]}, {idsFor(t.id).length} questions</p><div className="mt-auto flex items-center gap-3"><Bar v={v ? pct(v) : 0} color={c} label="Accuracy" /><span className="shrink-0 text-sm text-mute">{v ? `${pct(v)}% right` : 'New'}</span></div></Link> }
export function Learning() { const S = useStore(), st = stats(S), nx = nextTopic(S, st), f = setting('focus', []).filter(t => TOPIC[t]); return <div><H title="My learning" sub="Pick up where you stopped, or work through your focus list." /><Card tint="var(--c-quant)" className="mb-6"><h2 className="m-0 text-xl">Next: {TOPIC[nx.t].name}</h2><p className="mb-3 mt-1">{nx.why}</p><Link className="btn btn-p" to={`/t/${nx.t}`}>Open the lesson<ArrowRight size={18} /></Link></Card>{f.length > 0 && <><h2 className="mb-3 text-xl">Your focus list</h2><div className="mb-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{f.map(t => <TopicTile key={t} t={TOPIC[t]} S={S} st={st} />)}</div></>}{Object.entries(SUBJECTS).map(([k, s]) => { const ts = topicsOf(k), d = ts.filter(t => isDone(S, t.id)).length; return <Link key={k} to={`/s/${k}`} className="grid gap-1.5 border-b border-line py-3.5"><span className="flex justify-between gap-3"><b className="font-head font-medium">{s.name}</b><span className="text-mute">{d} of {ts.length} lessons</span></span><Bar v={d / ts.length * 100} color={s.color} label={s.name} /></Link> })}</div> }
const INTRO = { quant: 'Start with Number System and Percentages. Most other topics use them.', di: 'Read charts quickly and calculate only what you need. Speed and accuracy are shown separately after each set.', logical: 'Every arrangement puzzle here was solved by computer to make sure it has exactly one answer.', analytical: 'Careful reading, assumptions and arguments.', verbal: 'Grammar first, then vocabulary, then reading. Each answer explains why the other options are wrong.', visual: 'The figures are drawn live. Choose a figure and see the reason at once.', pseudo: 'Read code, trace it with a table and predict the output. Every program was really run to get its answer.', gate: 'Exam-level aptitude for everyone, and the Data Science and AI (DA) core. It has single-choice, choose-all and type-a-number questions, with GATE marks.', coding: 'Core computer science questions, plus coding problems you solve on your own and test here.' }
export default function Subject() {
  const { s } = useParams(), S = useStore(), st = stats(S), sub = SUBJECTS[s]; if (!sub) return <Empty title="Page not found">Use the menu to go on.</Empty>
  const ts = topicsOf(s), v = st.sub[s], sp = v ? Math.round(v.sec / v.n) : null
  return <div key={s}><H title={sub.name} color={sub.color} sub={INTRO[s]} right={<div className="flex items-center gap-5"><Ring v={Math.round(ts.filter(t => isDone(S, t.id)).length / ts.length * 100)} color={sub.color} size={72} /><div><p className="m-0">{v ? `${pct(v)}% accuracy` : 'No answers yet'}</p><p className="m-0 text-mute">{sp ? `${sp} s per question` : 'Speed shows here later'}</p></div></div>} />
    {s === 'coding' && <CodeList />}
    <h2 className="mb-3 text-xl">{s === 'coding' ? 'Theory lessons' : 'Lessons'}</h2><div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{ts.map(t => <TopicTile key={t.id} t={t} S={S} st={st} />)}</div>
    {s === 'di' && <DISets />}
    <Card><h2 className="m-0 mb-4 text-xl">Mixed practice in {sub.name}</h2><QuizSetup topics={ts.map(t => t.id)} name={`${sub.short} mixed practice`} /></Card></div>
}
export function DISets({ topic }) { const nav = useNavigate(), L = DI_SETS.filter(x => !topic || x.topic === topic), go = (x, m) => { const ids = DIQ[x.id].map((_, i) => `${x.topic}.${x.id}-${i}.0`); start({ name: x.title, kind: 'practice', topic: x.topic, mode: m, sections: [{ name: 'Set', ids }], limit: m === 'exam' ? ids.length * 75 : 0 }); nav('/run') }; return <div className="mb-8"><h2 className="mb-3 text-xl">Practice sets</h2><div className="grid gap-4 md:grid-cols-2">{L.map(x => <Card key={x.id}><DIChart s={x} /><p className="mb-3 mt-3 text-mute">{LV[x.d]}, {DIQ[x.id].length} questions</p><div className="flex flex-wrap gap-2.5"><button className="btn btn-p" onClick={() => go(x, 'practice')}><Play size={17} />Practise</button><button className="btn" onClick={() => go(x, 'exam')}>Timed, {Math.round(DIQ[x.id].length * 1.25)} min</button></div></Card>)}</div></div> }
const Step = ({ n, h, children }) => <li className="grid grid-cols-[34px_1fr] gap-3"><span className="grid h-8 w-8 place-items-center rounded-full bg-brand font-semibold text-onb">{n}</span><div><p className="m-0 font-semibold">{h}</p>{children}</div></li>
function Worked({ x }) { const [s, set] = useState(false); return <Card className="grid gap-4"><h2 className="m-0 text-xl">Worked example</h2><p className="m-0 text-[18px]">{x.q}</p><ol className="m-0 grid list-none gap-4 p-0"><Step n="1" h="What does the question mean?">{x.mean}</Step><Step n="2" h="What is given?">{x.given}</Step><Step n="3" h="What do we need?">{x.find}</Step><Step n="4" h="Formula"><span className="font-head">{x.f}</span></Step><Step n="5" h="Why this formula?">{x.why}</Step><Step n="6" h="Solve step by step"><ul className="m-0 grid gap-1 pl-5">{x.steps.map(z => <li key={z}>{z}</li>)}</ul></Step><Step n="7" h="Shortcut">{x.short}</Step><Step n="8" h="Your turn"><p className="m-0">{x.tq}</p>{s ? <p className="m-0 mt-1 font-semibold text-good">Answer: {x.ta}</p> : <button className="btn mt-2" onClick={() => set(true)}>I solved it. Show the answer</button>}</Step></ol></Card> }
function Example({ t }) { const ids = idsFor(t.id), [k, setK] = useState(0), [c, setC] = useState(null), q = getQ(ids[k * 3 % ids.length]); return <Card className="grid gap-4"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="m-0 text-xl">Worked example</h2><button className="btn" onClick={() => { setK(k + 1); setC(null) }}>Another example</button></div><Body q={q} reveal={c != null} /><Options q={q} chosen={c} pickOne={setC} reveal={c != null} />{c == null ? <button className="btn w-fit" onClick={() => setC(q.nat ? String(q.val) : q.msq || q.a)}>Show me the solution</button> : <Explain q={q} />}</Card> }
export function Topic() {
  const { t: id } = useParams(); if (!TOPIC[id]) return <Empty title="Lesson not found">Use the menu to go on.</Empty>
  return <Lesson id={id} />
}
function Lesson({ id }) {
  const t = TOPIC[id], S = useStore(), [tab, setTab] = useState('learn'), st = stats(S), v = st.top[id], done = isDone(S, id), fs = t.cat ? FORMULAS.filter(f => t.cat.includes(f.cat)) : [], list = topicsOf(t.s), nx = list[list.indexOf(t) + 1]
  useEffect(() => { const x = setTimeout(() => readLesson(id), 45000); return () => clearTimeout(x) }, [id])
  const mark = () => { put('topics', id, { done: !done, at: Date.now() }); if (!done) ensure(`topic:${id}`, 1) }
  const cards = [...Object.entries(t.subs).map(([a, b]) => ({ k: `s:${id}:${a}`, a, b })), ...fs.map(f => ({ k: `f:${f.id}`, a: f.name, b: `${f.f}\n${f.when}` }))]
  return <div key={id}><p className="m-0 mb-1"><Link to={`/s/${t.s}`} style={{ color: SUBJECTS[t.s].color }} className="font-semibold">{SUBJECTS[t.s].name}</Link></p><H title={t.name} sub={`${LV[t.lv]}. ${idsFor(id).length} questions of ${typesFor(id)} different types.${v ? ` You are ${pct(v)}% accurate over ${v.n}.` : ''}`} right={<button className={`btn ${done ? '' : 'btn-p'}`} onClick={mark}><CheckCircle2 size={18} />{done ? 'Finished. Undo' : 'Mark as finished'}</button>} />
    <Tabs v={tab} set={setTab} tabs={[['learn', 'Learn'], ...(fs.length || SHORT[id] || SHEET[id] ? [['formulas', 'Formulas and shortcuts']] : []), ['practice', 'Practice'], ['cards', 'Flashcards']]} />
    {tab === 'learn' && <div className="grid gap-5"><p className="m-0 max-w-[68ch] text-[18px] leading-relaxed">{t.intro}</p>
      <div className="grid gap-x-8 gap-y-3.5 md:grid-cols-2">{Object.entries(t.subs).map(([a, b]) => <div key={a} className="border-t border-line pt-3"><h3 className="m-0 text-[17px]">{a}</h3><p className="m-0 mt-0.5 text-mute">{b}</p></div>)}</div>
      {t.how && <Card tint={SUBJECTS[t.s].color}><h2 className="m-0 mb-3 text-xl">How to solve it</h2><ol className="m-0 grid gap-1.5 pl-6">{t.how.map(x => <li key={x}>{x}</li>)}</ol></Card>}
      {t.ex && <Worked x={t.ex} />}<Example t={t} />
      <div className="grid gap-5 md:grid-cols-2"><Card tint="var(--c-logical)"><h2 className="m-0 mb-2 text-xl">Shortcuts</h2><ul className="m-0 grid gap-1.5 pl-5">{t.tricks.map(x => <li key={x}>{x}</li>)}</ul></Card><Card tint="var(--c-verbal)"><h2 className="m-0 mb-2 text-xl">Common mistakes</h2><ul className="m-0 grid gap-1.5 pl-5">{t.miss.map(x => <li key={x}>{x}</li>)}</ul></Card></div>
      <div className="flex flex-wrap gap-2.5"><button className="btn btn-p" onClick={() => { setTab('practice'); scrollTo(0, 0) }}>Practise now</button>{nx && <Link className="btn" to={`/t/${nx.id}`}>Next lesson: {nx.name}</Link>}</div></div>}
    {tab === 'formulas' && <div className="grid gap-7">{fs.length > 0 && <div className="grid gap-4 md:grid-cols-2">{fs.map(f => <FormulaCard key={f.id} f={f} S={S} />)}</div>}{SHORT[id] && <section><h2 className="m-0 mb-2 text-xl">The fastest way for each question type</h2><ShortList t={id} /></section>}{(SHEET[id] || []).map(x => <Sheet key={x} id={x} />)}</div>}
    {tab === 'practice' && <div className="grid gap-6">{t.s === 'di' && <DISets topic={id} />}<Card><QuizSetup topics={[id]} topic={id} name={t.name} /></Card></div>}
    {tab === 'cards' && <Flash cards={cards} onGrade={(c, g) => { ensure(c.k); schedule(c.k, g) }} />}</div>
}
