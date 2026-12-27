// Draws the seamless cheetah print used by the Vintage Cheetah Kitty theme
import { writeFileSync } from 'fs'
import { rng } from '../src/lib/rng.js'
const r = rng('meow-7'), S = 220, P = [], f = x => Math.round(x * 10) / 10, dist = (a, b) => { const d = i => { const z = Math.abs(a[i] - b[i]); return Math.min(z, S - z) }; return Math.hypot(d(0), d(1)) }
for (let t = 0; t < 9000; t++) { const big = t < 5000, p = [r.f() * S, r.f() * S, big ? 10 + r.f() * 5 : 2.5 + r.f() * 2.5, big]; if (P.every(q => dist(p, q) > p[2] + q[2] + (big ? 8 : 6))) P.push(p) }
const curve = (x, y, R, a, b, sq, tilt) => { const n = 5, pts = Array.from({ length: n }, (_, i) => { const t = a + (b - a) * i / (n - 1), k = R * (.86 + r.f() * .28), u = k * Math.cos(t), v = k * sq * Math.sin(t); return [x + u * Math.cos(tilt) - v * Math.sin(tilt), y + u * Math.sin(tilt) + v * Math.cos(tilt)] }); let d = `M${f(pts[0][0])} ${f(pts[0][1])}`; for (let i = 1; i < n - 1; i++) d += `Q${f(pts[i][0])} ${f(pts[i][1])} ${f((pts[i][0] + pts[i + 1][0]) / 2)} ${f((pts[i][1] + pts[i + 1][1]) / 2)}`; return d + `T${f(pts[n - 1][0])} ${f(pts[n - 1][1])}` }
let o = ''
for (const [x, y, R, big] of P) {
  let g; if (!big) g = `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(R)}" ry="${f(R * .7)}" fill="#2e1710" transform="rotate(${r.i(0, 180)} ${f(x)} ${f(y)})"/>`
  else { const n = r.i(2, 3), s = r.f() * 6, sq = .72 + r.f() * .2, tl = r.f() * 3; g = `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(R * .8)}" ry="${f(R * .66)}" fill="#b9743a"/>`; for (let i = 0; i < n; i++) { const a = s + i * 6.283 / n; g += `<path d="${curve(x, y, R, a, a + 6.283 / n - .75, sq, tl)}" stroke-width="${f(4.4 + r.f() * 2.6)}"/>` } }
  const m = R + 6; for (const dx of [0, S, -S]) for (const dy of [0, S, -S]) if (x + dx > -m && x + dx < S + m && y + dy > -m && y + dy < S + m) o += dx || dy ? `<g transform="translate(${dx} ${dy})">${g}</g>` : g
}
writeFileSync('src/cheetah.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}"><rect width="${S}" height="${S}" fill="#dfa866"/><g fill="none" stroke="#2e1710" stroke-linecap="round" stroke-linejoin="round">${o}</g></svg>`)
