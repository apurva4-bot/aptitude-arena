// Makes and solves the puzzles used by Assess2.jsx (no React here, so scripts can test them)
const V = [[0, -1], [1, 0], [0, 1], [-1, 0]], NAMES = ['Up', 'Right', 'Down', 'Left'], seq = (n, f) => Array.from({ length: n }, (_, i) => f(i))
const turn = g => seq(3, y => seq(3, x => { const c = g[2 - x][y]; return c && { a: c.a == null ? null : (c.a + 1) % 4 } }))
// A block keeps its two arrow layouts. rot = turns made so far
export const view = b => { let g = b.L[b.lay]; for (let i = 0; i < b.rot; i++) g = turn(g); return g }
export const fly = (p, B) => { const N = p.k * 3, W = B.map(view); let c = [0, p.r0]; const path = [], seen = new Set(); for (; ;) { const [x, y] = c; if (x === N && y === p.r1) return { ok: true, path }; if (x < 0 || y < 0 || x >= N || y >= N || seen.has(c.join())) return { ok: false, path }; const q = W[Math.floor(y / 3) * p.k + Math.floor(x / 3)][y % 3][x % 3]; seen.add(c.join()); path.push(c); if (!q || q.a == null) return { ok: false, path }; c = [x + V[q.a][0], y + V[q.a][1]] } }
export function rocket(r, k) {
  for (; ;) {
    const N = k * 3, r0 = r.i(0, N - 1), A = {}; let y = r0
    for (let x = 0; x < N; x++) { const t = r.f() < .55 ? Math.max(0, Math.min(N - 1, y + r.i(-3, 3))) : y; while (y !== t) { const d = t > y ? 2 : 0; A[[x, y]] = d; y += d ? 1 : -1 } A[[x, y]] = 1 }
    const order = [], B = seq(k * k, i => { const bx = i % k * 3, by = Math.floor(i / k) * 3, on = seq(3, b => seq(3, a => A[[bx + a, by + b]])), used = on.flat().some(z => z != null), cell = on.map(l => l.map(a => a != null ? { a } : r.f() < (used ? .15 : .3) ? { a: null } : null)); let L1; do L1 = cell.map(l => l.map(c => c && { a: r.f() < .15 ? null : r.i(0, 3) })); while (used && JSON.stringify(L1) === JSON.stringify(cell)); const off = r.i(0, 3); let g = cell, h = L1; for (let t = 0; t < off; t++) { g = turn(g); h = turn(h) } return { L: [g, h], rot: 0, off, lay: r.i(0, 1), used } })
    for (const key of Object.keys(A)) { const [x, z] = key.split(',').map(Number), i = Math.floor(z / 3) * k + Math.floor(x / 3); if (!order.includes(i)) order.push(i) }
    const p = { k, r0, r1: y, B, order }; if (!fly(p, B).ok && order.filter(i => B[i].off || B[i].lay).length >= k && fly(p, B.map(b => ({ ...b, rot: (4 - b.off) % 4, lay: 0 }))).ok) return p
  }
}
// Movable blocks. Piece 0 is the ball. State = list of [x, y]
const cells = (p, st, skip) => { const s = new Set(p.rocks.map(String)); st.forEach(([x, y], i) => { if (i === skip) return; for (let a = 0; a < p.size[i][0]; a++) for (let b = 0; b < p.size[i][1]; b++) s.add(`${x + a},${y + b}`) }); return s }
export const moveB = (p, st, i, d) => { const [dx, dy] = V[NAMES.indexOf(d)], [w, h] = p.size[i]; if (i && (w > h ? dy : dx)) return null; const x = st[i][0] + dx, y = st[i][1] + dy; if (x < 0 || y < 0 || x + w > p.W || y + h > p.H) return null; const o = cells(p, st, i); for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) { const k = `${x + a},${y + b}`; if (o.has(k) || (i && k === p.hole + '')) return null } return st.map((c, j) => j === i ? [x, y] : c) }
export const solveB = (p, cap = 9000) => { const K = s => s.join('|'), seen = new Map([[K(p.start), null]]), q = [p.start]; for (let h = 0; h < q.length && h < cap; h++) { const s = q[h]; for (let i = 0; i < s.length; i++) for (const d of NAMES) { const n = moveB(p, s, i, d); if (!n || seen.has(K(n))) continue; seen.set(K(n), [K(s), i, d]); if (n[0] + '' === p.hole + '') { const o = []; let k = K(n); while (seen.get(k)) { const [a, j, e] = seen.get(k); o.unshift([j, e]); k = a } return o } q.push(n) } } return null }
export function blocks(r, lo) {
  let best = null
  for (let t = 0; t < 160; t++) {
    const p = { W: 4, H: 6, hole: [r.p([0, 3]), 0], rocks: [], size: [[1, 1]], start: [[r.i(0, 3), 5]] }, free = (x, y, w, h) => { const o = cells(p, p.start, -1); o.add(p.hole + ''); for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) if (x + a >= 4 || y + b >= 6 || o.has(`${x + a},${y + b}`)) return false; return true }
    for (let i = 0, n = r.i(2, 4); i < n; i++) { const x = r.i(0, 3), y = r.i(0, 4); if (free(x, y, 1, 1)) p.rocks.push([x, y]) }
    for (let g = 0, n = r.i(3, 4); g < 25 && p.size.length <= n; g++) { const [w, h] = r.p([[2, 1], [2, 1], [1, 2], [1, 3]]), x = r.i(0, 3), y = r.i(0, 5); if (free(x, y, w, h)) { p.size.push([w, h]); p.start.push([x, y]) } }
    const sol = solveB(p, 5000); if (!sol || !sol.some(m => m[0])) continue; p.sol = sol; if (sol.length >= lo) return p; if (!best || sol.length > best.sol.length) best = p
  }
  return best || blocks(r, lo)
}
export function blind(r, n) {
  for (; ;) {
    const X = seq(n, () => seq(n, () => r.f() < .32)); X[0][0] = false
    const way = (a, b) => { const S = { [a]: null }, q = [a]; while (q.length) { const c = q.shift(); if (c + '' === b + '') { const o = []; let k = c + ''; while (S[k]) { o.unshift(NAMES[S[k][1]].toLowerCase()); k = S[k][0] } return o } V.forEach(([dx, dy], i) => { const x = c[0] + dx, y = c[1] + dy; if (x < 0 || y < 0 || x >= n || y >= n || X[y][x] || [x, y] in S) return; S[[x, y]] = [c + '', i]; q.push([x, y]) }) } return null }
    const o = r.sh(seq(n * n, i => [i % n, Math.floor(i / n)]).filter(([x, y]) => !X[y][x] && x + y > 1)); if (o.length < 5) continue; const [key, exit] = o, a = way([0, 0], key), b = way(key, exit); if (!a || !b || a.length + b.length < n + 1) continue
    return { n, X, key, exit, path: [...a, ...b] }
  }
}
// Rooms with hidden walls, one-way doors and one or two keys
export function rooms(r, lv) {
  const n = lv < 3 ? 3 : lv < 5 ? 4 : lv < 7 ? 5 : 6, keys = lv < 3 ? 1 : 2, all = seq(n * n, i => i), open = new Set(), nb = i => [i % n && i - 1, i % n < n - 1 && i + 1, i >= n && i - n, i < n * n - n && i + n].filter(x => x !== false && (x !== 0 || i === 1 || i === n)), seen = new Set([0]), st = [0]
  while (st.length) { const c = st[st.length - 1], o = nb(c).filter(x => !seen.has(x)); if (!o.length) { st.pop(); continue } const x = r.p(o); seen.add(x); open.add(`${c}>${x}`); open.add(`${x}>${c}`); st.push(x) }
  all.forEach(i => nb(i).forEach(j => { if (!open.has(`${i}>${j}`) && !open.has(`${j}>${i}`) && r.f() < .3) { open.add(`${i}>${j}`); if (lv < 2 || r.f() < .4) open.add(`${j}>${i}`) } }))
  const [s, d, ...k] = r.sh(all), K = k.slice(0, keys), way = (a, b) => { const S = { [a]: null }, q = [a]; while (q.length) { const c = q.shift(); if (c === b) { const o = []; let z = c; while (S[z] != null) { o.unshift(z - S[z] === 1 ? 'right' : z - S[z] === -1 ? 'left' : z > S[z] ? 'down' : 'up'); z = S[z] } return o } for (const x of nb(c)) if (!(x in S) && open.has(`${c}>${x}`)) { S[x] = c; q.push(x) } } return null }
  const T = keys === 1 ? [[s, K[0], d]] : [[s, K[0], K[1], d], [s, K[1], K[0], d]], P = T.map(t => t.slice(1).flatMap((x, i) => way(t[i], x))).sort((a, b) => a.length - b.length)[0]
  return { n, s, d, K, open, path: P }
}
