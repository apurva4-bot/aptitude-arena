// Makes many game puzzles and proves that each one can be solved
import { rng } from '../src/lib/rng.js'
import { rocket, fly, blocks, moveB, blind, rooms } from '../src/games/puzzles2.js'
let bad = 0; const D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }, t = Date.now()
for (let s = 0; s < 150; s++) {
  const r = rng('g' + s), p = rocket(r, 2 + s % 2); if (!fly(p, p.B.map(b => ({ ...b, rot: (4 - b.off) % 4, lay: 0 }))).ok || fly(p, p.B).ok) { bad++; console.log('rocket', s) }
  if (s < 40) { const b = blocks(r, 4 + s % 7); let st = b.start; for (const [i, d] of b.sol) st = st && moveB(b, st, i, d); if (!st || st[0] + '' !== b.hole + '') { bad++; console.log('blocks', s) } }
  const h = blind(r, 4 + s % 3); let c = [0, 0], k = false; for (const d of h.path) { c = [c[0] + D[d][0], c[1] + D[d][1]]; if (h.X[c[1]][c[0]]) bad++; k ||= c + '' === h.key + '' } if (!k || c + '' !== h.exit + '') { bad++; console.log('blind', s) }
  const m = rooms(r, 1 + s % 8); let q = m.s; const got = new Set(); for (const d of m.path) { const z = q + D[d][0] + D[d][1] * m.n; if (!m.open.has(`${q}>${z}`)) bad++; q = z; if (m.K.includes(q)) got.add(q) } if (q !== m.d || got.size !== m.K.length) { bad++; console.log('rooms', s) }
}
console.log('game puzzles checked, bad', bad, Date.now() - t, 'ms'); if (bad) process.exit(1)
