import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Play } from 'lucide-react'
import { Pills } from './ui.jsx'
import { start } from './Runner.jsx'
import { makeQuiz } from '../lib/engine.js'
export const TIMERS = [[0, 'No timer'], [30, '30 s'], [45, '45 s'], [60, '60 s'], [90, '90 s'], [120, '2 min'], [180, '3 min'], ['c', 'Custom']]
const MODES = [['practice', 'Practice'], ['timed', 'Timed practice'], ['exam', 'Exam'], ['speed', 'Speed challenge']]
const ABOUT = { practice: 'Hints, instant explanations and as many tries as you want.', timed: 'No hints. The timer runs for each question. Results come at the end.', exam: 'One total time, a question palette and mark for review. It submits itself when time ends.', speed: 'Short time per question and no going back.' }
export default function QuizSetup({ topics, name, topic, kind = 'practice', n0 = 10, extra }) {
  const nav = useNavigate(), [mode, setMode] = useState('practice'), [n, setN] = useState(n0), [d, setD] = useState(0), [t, setT] = useState(60), [c, setC] = useState(75), [neg, setNeg] = useState(0), [mins, setM] = useState(0)
  const secs = t === 'c' ? Math.max(5, +c || 60) : t
  const go = () => { const ids = makeQuiz(topics, n, { d }); const total = mins ? mins * 60 : Math.round(ids.length * 75); start({ name, topic, kind, mode, sections: [{ name, ids }], limit: mode === 'exam' ? total : 0, perQ: mode === 'speed' ? Math.min(secs || 30, 60) : mode === 'timed' ? secs : 0, neg: mode === 'exam' ? neg : 0 }); nav('/run') }
  return <div className="grid gap-5"><div><p className="m-0 mb-2 font-semibold">Mode</p><Pills label="Mode" opts={MODES} v={mode} set={setMode} /><p className="m-0 mt-2 text-mute">{ABOUT[mode]}</p></div>
    <div><p className="m-0 mb-2 font-semibold">Difficulty</p><Pills label="Difficulty" opts={[[0, 'Mixed'], [1, 'Beginner'], [2, 'Intermediate'], [3, 'Advanced']]} v={d} set={setD} /></div>
    <div><p className="m-0 mb-2 font-semibold">Questions</p><Pills label="Number of questions" opts={[5, 10, 15, 20, 30].map(x => [x, x])} v={n} set={setN} /></div>
    {(mode === 'timed' || mode === 'speed') && <div><p className="m-0 mb-2 font-semibold">Time for each question</p><Pills label="Timer" opts={mode === 'speed' ? TIMERS.slice(1, 4) : TIMERS} v={t} set={setT} />{t === 'c' && <label className="mt-2 flex max-w-56 items-center gap-2">Seconds <input id="custom-secs" className="field" type="number" min="5" max="1200" value={c} onChange={e => setC(e.target.value)} /></label>}</div>}
    {mode === 'exam' && <div className="flex flex-wrap gap-5"><label className="grid gap-1 font-semibold">Total minutes<input id="exam-mins" className="field max-w-40" type="number" min="1" max="240" value={mins || Math.round(n * 1.25)} onChange={e => setM(+e.target.value)} /></label><div><p className="m-0 mb-1 font-semibold">Minus marks for a wrong answer</p><Pills label="Negative marking" opts={[[0, 'None'], [.25, '¼'], [.33, '⅓'], [.5, '½']]} v={neg} set={setNeg} /></div></div>}
    {extra}<button className="btn btn-p w-fit px-6" onClick={go} disabled={!topics.length}><Play size={18} />Start</button></div>
}
