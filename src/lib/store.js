// Everything you do is stored as small records. Each record has a time stamp (u), so two devices can be merged safely.
import { useSyncExternalStore } from 'react'
import { keepCopy, lastCopy, clearCopies } from './copies.js'
const KEY = 'aptitude-arena-v1', MAPS = ['attempts', 'mistakes', 'topics', 'srs', 'fm', 'tests', 'games', 'time', 'writing', 'set', 'psy', 'sched', 'puz', 'words', 'mywords', 'rec']
const blank = () => Object.fromEntries(MAPS.map(m => [m, {}]))
let S = blank(), ver = 0; const subs = new Set(), dirty = new Set()
try { const x = JSON.parse(localStorage.getItem(KEY)); if (x) S = { ...blank(), ...x } } catch { /* storage may be blocked: the app still works for this visit */ }
let tl, tr
const saveLocal = () => { const t = JSON.stringify(S); try { localStorage.setItem(KEY, t) } catch { /* full or blocked: the second copy below still works */ } keepCopy(day(Date.now()), t) }
const emit = () => { ver++; subs.forEach(f => f()) }
export const get = () => S
export const useStore = () => { useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), () => ver); return S }
export function put(map, id, patch) { S = { ...S, [map]: { ...S[map], [id]: { ...S[map][id], ...patch, u: Date.now() } } }; dirty.add(docOf(map, id)); emit(); clearTimeout(tl); tl = setTimeout(saveLocal, 250); clearTimeout(tr); tr = setTimeout(push, 4000) }
export const setting = (k, d) => S.set[k]?.v ?? d
export const setSetting = (k, v) => put('set', k, { v })
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
const day = ts => { const d = new Date(ts); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
export const dayKey = (ts = Date.now()) => day(ts)
// ---- account sync (only where the page host offers a database). Local storage stays the first copy.
const docOf = (m, id) => m === 'attempts' ? `attempts_${day(S.attempts[id].at).slice(0, 9)}` : m === 'tests' ? `tests_${day(S.tests[id].at).slice(0, 7)}` : m
const inDoc = (m, doc) => Object.fromEntries(Object.entries(S[m]).filter(([id]) => docOf(m, id) === doc))
let db = null, base = '', status = 'local'; export const syncStatus = () => status
const merge = (m, inc) => { let ch = false; const n = { ...S[m] }; for (const id in inc) if (!n[id] || (inc[id].u || 0) > (n[id].u || 0)) { n[id] = inc[id]; ch = true } if (ch) S = { ...S, [m]: n }; return ch }
let busy = false
async function push() { if (!db || busy) return; busy = true; try { while (dirty.size) { const doc = [...dirty][0], m = doc.split('_')[0]; dirty.delete(doc); try { await db.doc(`${base}/${doc}`).set({ json: JSON.stringify(inDoc(m, doc)) }) } catch (e) { dirty.add(doc); throw e } } status = 'synced' } catch { status = 'offline' } finally { busy = false; emit() } }
async function pull() { const snap = await db.collection(base).get(); let ch = false; const remote = {}; for (const d of snap.docs) { const id = d.id, m = id.split('_')[0]; if (!MAPS.includes(m)) continue; try { const v = JSON.parse(d.data().json); remote[id] = v; ch = merge(m, v) || ch } catch { /* skip a broken document */ } } for (const m of MAPS) for (const id in S[m]) { const k = docOf(m, id); if (!remote[k]?.[id] || remote[k][id].u < S[m][id].u) dirty.add(k) } if (ch) saveLocal(); status = 'synced'; emit(); push() }
export async function startSync() { try { const c = window.claude; if (!c?.use) return; const [d, u] = await Promise.all([c.use('db'), c.use('user')]); if (!d || !u) return; const id = await u.id(); if (!id) return; db = d; base = `data/users/${id}`; await pull(); document.addEventListener('visibilitychange', () => document.hidden ? push() : pull().catch(() => { })) } catch { status = 'offline'; emit() } }
export const exportAll = () => JSON.stringify({ app: 'aptitude-arena', at: new Date().toISOString(), data: S }, null, 1)
export function importAll(text) { const x = JSON.parse(text); if (x.app !== 'aptitude-arena') throw new Error('This is not an Aptitude Arena backup file.'); for (const m of MAPS) if (x.data[m]) { merge(m, x.data[m]); Object.keys(S[m]).forEach(id => dirty.add(docOf(m, id))) } saveLocal(); emit(); push() }
// If the browser lost the main copy, the second copy brings everything back by itself
export async function heal() { try { if (Object.keys(S.attempts).length || Object.keys(S.set).length || Object.keys(S.rec).length) return false; const t = await lastCopy(); if (!t) return false; const x = JSON.parse(t); let ch = false; for (const m of MAPS) if (x[m]) ch = merge(m, x[m]) || ch; if (ch) { saveLocal(); emit() } return ch } catch { return false } }
export const restoreCopy = t => importAll(JSON.stringify({ app: 'aptitude-arena', data: JSON.parse(t) }))
export async function shareFile(name, text) { try { const f = new File([text], name, { type: 'application/json' }); if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], title: name }); return 'saved' } } catch (e) { if (e.name === 'AbortError') return 'cancelled' } return saveFile(name, text) }
export async function resetAll() { const docs = new Set(MAPS.flatMap(m => Object.keys(S[m]).map(id => docOf(m, id)))); S = blank(); dirty.clear(); saveLocal(); try { localStorage.removeItem('aa-live') } catch { /* blocked */ } clearCopies(); emit(); if (db) for (const d of docs) await db.doc(`${base}/${d}`).delete().catch(() => { }) }
export async function saveFile(name, text) { try { const d = await window.claude?.use?.('downloads'); if (d) { await d.save({ filename: name, data: text }); return 'saved' } } catch { return 'cancelled' } if (window.claude?.use) return 'blocked'; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text])); a.download = name; a.click(); return 'saved' }
