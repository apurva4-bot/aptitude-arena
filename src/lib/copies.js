// A second, separate copy of your progress in the browser's database (IndexedDB): one per day, last 7 days.
const N = 'aptitude-arena-copies'
const open = () => new Promise((ok, no) => { try { const r = indexedDB.open(N, 1); r.onupgradeneeded = () => r.result.createObjectStore('days'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) } catch (e) { no(e) } })
const tx = async (mode, f) => { const d = await open(); try { return await new Promise((ok, no) => { const t = d.transaction('days', mode), r = f(t.objectStore('days')); t.oncomplete = () => ok(r?.result); t.onerror = () => no(t.error) }) } finally { d.close() } }
let last = 0, timer = null
export function keepCopy(day, text) { if (typeof indexedDB === 'undefined') return; clearTimeout(timer); timer = setTimeout(async () => { last = Date.now(); try { await tx('readwrite', s => s.put(text, day)); const k = await tx('readonly', s => s.getAllKeys()); for (const x of k.sort().slice(0, -7)) await tx('readwrite', s => s.delete(x)) } catch { /* private window or blocked */ } }, Date.now() - last > 20000 ? 300 : 5000) }
export const listCopies = async () => { try { return (await tx('readonly', s => s.getAllKeys())).sort().reverse() } catch { return [] } }
export const readCopy = day => tx('readonly', s => s.get(day))
export const lastCopy = async () => { const k = await listCopies(); return k[0] ? readCopy(k[0]) : null }
export const clearCopies = () => { clearTimeout(timer); return tx('readwrite', s => s.clear()).catch(() => { }) }
