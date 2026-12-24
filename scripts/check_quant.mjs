import * as a from '../src/data/quant1.js'; import * as b from '../src/data/quant2.js'; import { rng, num } from '../src/lib/rng.js'
let n = 0, bad = 0
for (const [t, L] of Object.entries({ ...a, ...b })) L.forEach(([d, c, f], i) => {
  let ok = 0, skip = 0, uniq = new Set()
  for (let s = 0; s < 400; s++) { const x = f(rng(`${t}${i}.${s}`)); if (x.bad) { skip++; continue } n++; uniq.add(x.q)
    const err = !x.v ? 'v' : (typeof x.a === 'number' && !isFinite(x.a)) ? 'nan' : /NaN|undefined|Infinity|-0\b/.test(x.q + x.e) ? 'text' : (typeof x.a === 'number' && x.a < 0 && !/net|Solve/.test(x.q)) ? 'neg' : ''
    if (err) { bad++; if (bad < 25) console.log(err, t, i, c, x.q, x.a, x.v) } else ok++ }
  if (skip > 330 || uniq.size < 3) console.log('few', t, i, c, 'skip', skip, 'uniq', uniq.size)
})
console.log('checked', n, 'bad', bad)
