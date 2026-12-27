# Runs every model solution of the coding problems against its tests
import json, subprocess, sys
L = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "import {CODING} from './src/data/tech.js';console.log(JSON.stringify(CODING))"]))
bad = 0
for c in L:
    g = {}; exec(f"def {c['fn']}({c['args']}):\n    {c['py']}", g)
    for a, want in c['tests']:
        got = g[c['fn']](*json.loads(json.dumps(a)))
        if got != want or type(got) is not type(want): bad += 1; print(c['id'], a, got, want)
print('coding problems', len(L), 'bad', bad); sys.exit(bool(bad))
