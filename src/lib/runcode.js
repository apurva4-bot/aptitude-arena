// Talks to public/py/worker.js. Anything that runs longer than 5 seconds is stopped.
let w = null
export function runCode(lang, code, fn, tests, onState) {
  return new Promise(res => {
    if (!w) w = new Worker(new URL('py/worker.js', document.baseURI))
    const id = Math.random(); let t
    const arm = (ms, err) => { clearTimeout(t); t = setTimeout(() => { w?.terminate(); w = null; res({ err }) }, ms) }
    arm(30000, 'LOAD timeout')
    w.onerror = e => { clearTimeout(t); w = null; res({ err: 'LOAD ' + (e.message || '') }) }
    w.onmessage = e => { const d = e.data; if (d.id !== id) return; if (d.load) return onState('load'); if (d.run) { onState('run'); return arm(5000, 'Stopped after 5 seconds. Is there an endless loop?') } clearTimeout(t); res(d) }
    w.postMessage({ lang, code, fn, tests, id })
  })
}
