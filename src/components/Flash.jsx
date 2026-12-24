import { useState } from 'react'
import { Lines, Empty } from './ui.jsx'
export default function Flash({ cards, onGrade, end = 'You have gone through all the cards.' }) {
  const [i, setI] = useState(0), [o, setO] = useState(false), [list] = useState(cards), c = list[i]
  if (!c) return <Empty title="Done">{end}{list.length > 0 && <div className="mt-3"><button className="btn" onClick={() => { setI(0); setO(false) }}>Go again</button></div>}</Empty>
  const g = ok => { onGrade?.(c, ok); setO(false); setI(i + 1) }
  return <div className="mx-auto grid max-w-xl gap-4"><p className="m-0 text-mute">Card {i + 1} of {list.length}</p><button onClick={() => setO(!o)} className="grid min-h-64 place-items-center rounded-3xl border border-line bg-hero p-7 text-center text-[var(--hero-ink)]"><div><div className="font-head text-2xl"><Lines t={c.a} /></div>{o ? <Lines t={c.b} className="mt-5 text-[18px] text-[var(--brand2)]" /> : <p className="mt-5 text-[var(--hero-mute)]">Say the answer, then tap to check</p>}</div></button>{o && <div className="grid grid-cols-2 gap-3"><button className="btn" onClick={() => g(false)}>I forgot it</button><button className="btn btn-p" onClick={() => g(true)}>I knew it</button></div>}</div>
}
