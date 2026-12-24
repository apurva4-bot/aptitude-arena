// Runs the learner's code away from the page, so an endless loop can be stopped. Python runs through Skulpt.
let ready = false
const py = x => x === true ? 'True' : x === false ? 'False' : x === null ? 'None' : Array.isArray(x) ? '[' + x.map(py).join(', ') + ']' : typeof x === 'object' ? '{' + Object.entries(x).map(([k, v]) => JSON.stringify(k) + ': ' + py(v)).join(', ') + '}' : JSON.stringify(x)
const S = x => JSON.stringify(x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort()) : x)
onmessage = async e => {
  const { lang, code, fn, tests, id } = e.data
  try {
    if (lang === 'py') {
      if (!ready) { postMessage({ id, load: 1 }); importScripts('skulpt.min.js', 'skulpt-stdlib.js'); ready = true }
      postMessage({ id, run: 1 })
      let out = ''
      Sk.configure({ output: t => { out += t }, read: f => { if (Sk.builtinFiles === undefined || Sk.builtinFiles.files[f] === undefined) throw new Error('File not found: ' + f); return Sk.builtinFiles.files[f] }, __future__: Sk.python3 })
      const tail = tests.map(([a, x]) => `try:\n    __r = ${fn}(${a.map(py).join(', ')})\n    __r = list(__r) if isinstance(__r, tuple) else __r\n    print("\\n@@" + ("1" if __r == ${py(x)} and type(__r) == type(${py(x)}) else "0") + repr(__r))\nexcept Exception as __e:\n    print("\\n@@0" + type(__e).__name__ + ": " + str(__e))`).join('\n')
      await Sk.misceval.asyncToPromise(() => Sk.importMainWithBody('<your code>', false, code + '\n\n' + tail + '\n', true))
      return postMessage({ id, res: out.split('\n').filter(l => l.startsWith('@@')).map(l => ({ ok: l[2] === '1', got: l.slice(3) })) })
    }
    postMessage({ id, run: 1 })
    const f = new Function(code + `;return typeof ${fn} === "function" ? ${fn} : null`)()
    if (!f) return postMessage({ id, err: `Function ${fn} was not found. Keep its name.` })
    postMessage({ id, res: tests.map(([a, x]) => { try { const r = f(...structuredClone(a)); return { ok: S(r) === S(x), got: S(r) ?? 'undefined' } } catch (er) { return { ok: false, got: String(er) } } }) })
  } catch (er) { postMessage({ id, err: (lang === 'py' && !ready ? 'LOAD ' : '') + String(er && er.toString ? er.toString() : er).replace('on line', 'near line') }) }
}
