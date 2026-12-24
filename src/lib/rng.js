// Small seeded random generator, so every question can be rebuilt exactly from its ID.
export function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
export function rng(seed) {
  let a = typeof seed === 'string' ? hash(seed) : seed >>> 0
  const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const r = {
    f, i: (lo, hi) => lo + Math.floor(f() * (hi - lo + 1)),
    s: (lo, hi, step) => lo + step * Math.floor(f() * (Math.floor((hi - lo) / step) + 1)),
    p: arr => arr[Math.floor(f() * arr.length)],
    sh: arr => { const x = [...arr]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1));[x[i], x[j]] = [x[j], x[i]] } return x },
    n: (k = 1) => { const x = r.sh(NAMES); return k === 1 ? x[0] : x.slice(0, k) }
  }
  return r
}
export const NAMES = ['Asha', 'Rohan', 'Meera', 'Kabir', 'Isha', 'Dev', 'Nisha', 'Arjun', 'Tara', 'Vikram', 'Sana', 'Neel', 'Pooja', 'Aman', 'Kavya', 'Rahul']
export const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a)
export const lcm = (a, b) => a / gcd(a, b) * b
export const fact = n => n < 2 ? 1 : n * fact(n - 1)
export const nCr = (n, k) => k < 0 || k > n ? 0 : Math.round(fact(n) / fact(k) / fact(n - k))
export const nPr = (n, k) => Math.round(fact(n) / fact(n - k))
export const fr = (n, d) => { const g = gcd(n, d); return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}` }
export const ratio = (a, b) => { const g = gcd(a, b); return `${a / g} : ${b / g}` }
export const near = (a, b, e = 1e-6) => Math.abs(a - b) < e
export const rd = (x, k = 2) => Math.round(x * 10 ** k) / 10 ** k
export const num = x => typeof x === 'number' ? rd(x).toLocaleString('en-IN') : x
