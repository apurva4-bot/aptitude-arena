// Ready-made mock papers. A paper number always gives the same questions, so you can compare attempts.
import { MIX, COMPANIES } from './companies.js'
import { pick, getQ } from './bank.js'
const R = [...MIX.logical, ...MIX.analytical], GA = ['gate_quant', 'gate_logic', 'gate_spatial', 'gate_verbal'], DA = ['gate_prob', 'gate_la', 'gate_calc', 'gate_dsa', 'gate_db', 'gate_ml', 'gate_ai']
const B = (id, name, about, count, secs, x = {}) => ({ id, name, about, count, secs: secs.map(([n, t, k, m, d]) => ({ name: n, topics: t, n: k, mins: m, d })), ...x })
export const MOCKS = [
  B('full', 'Full Placement Mock', 'Five sections, like a long campus test', 15, [['Quantitative aptitude', MIX.quant, 18, 25], ['Data interpretation', MIX.di, 8, 11], ['Reasoning', [...R, ...MIX.visual], 20, 27], ['Verbal ability', MIX.verbal, 20, 18], ['Pseudocode', MIX.pseudo, 14, 18]]),
  B('mixed', 'Mixed Aptitude Mock', 'Quant, reasoning and verbal', 15, [['Quantitative aptitude', [...MIX.quant, ...MIX.di], 12, 16], ['Reasoning', R, 12, 16], ['Verbal ability', MIX.verbal, 12, 10]]),
  B('quant', 'Quantitative Aptitude Mock', 'All 18 topics', 20, [['Quantitative aptitude', MIX.quant, 25, 35]]), B('hard', 'Hard Quant Mock', 'Advanced level only', 10, [['Quantitative aptitude', MIX.quant, 20, 35, 3]]), B('lr', 'Logical Reasoning Mock', 'Series to critical reasoning', 15, [['Reasoning', R, 25, 35]]),
  B('verbal', 'Verbal Ability Mock', 'Grammar, words and reading', 5, [['Verbal ability', MIX.verbal, 25, 22]]), B('di', 'Data Interpretation Mock', 'Tables, charts and caselets', 5, [['Data interpretation', MIX.di, 20, 25]]), B('pseudo', 'Pseudocode Mock', 'Output prediction and debugging', 3, [['Pseudocode', MIX.pseudo, 15, 19]]), B('visual', 'Non-Verbal Reasoning Mock', 'Figures, cubes and patterns', 10, [['Visual reasoning', MIX.visual, 25, 22]]), B('tech', 'Technical Aptitude Mock', 'Pseudocode and CS basics', 3, [['Pseudocode', MIX.pseudo, 15, 18], ['CS fundamentals', MIX.coding, 15, 10]]),
]
const g = { gate: true, group: 'gate' }
export const GATE_MOCKS = [
  B('ga', 'GATE General Aptitude', '15 marks, the same size as in the exam', 15, [['General Aptitude, 1 mark', GA, 5, 7, 2], ['General Aptitude, 2 marks', GA, 5, 13, 3]], g),
  B('da', 'GATE DA core', '44 marks on maths, coding, databases, ML and AI', 8, [['DA core, 1 mark', DA, 16, 24, 2], ['DA core, 2 marks', DA, 14, 42, 3]], g),
  B('dafull', 'GATE DA full paper', '100 marks, the same size as the exam', 3, [['General Aptitude', GA, 5, 7, 2], ['General Aptitude, 2 marks', GA, 5, 13, 3], ['DA core, 1 mark', DA, 25, 55, 2], ['DA core, 2 marks', DA, 30, 105, 3]], g),
]
export const COMPANY_MOCKS = COMPANIES.map(c => ({ id: `co-${c.id}`, name: c.id === 'other' ? 'General company mock' : `${c.name}-style mock`, about: 'Our own practice paper', count: 8, secs: c.mock, kind: 'company' }))
export const ALL_MOCKS = [...MOCKS, ...GATE_MOCKS, ...COMPANY_MOCKS]
export const NPAPERS = ALL_MOCKS.reduce((a, m) => a + m.count, 0)
const sum = (a, f) => a.reduce((x, y) => x + f(y), 0)
export const size = m => [sum(m.secs, s => s.n), sum(m.secs, s => s.mins)]
export function paper(m, k) {
  const used = new Set(), text = new Set(), sections = m.secs.map((s, i) => { const l = pick(s.topics, s.n * 2, { d: s.d || 0, seed: `${m.id}#${k}#${i}`, fresh: true }), ids = []; for (const id of l) { const q = getQ(id), z = q.q + (q.list || '') + (q.code || '') + (q.di?.id || '') + (q.figOpts ? id : ''); if (ids.length < s.n && !used.has(id) && !text.has(z)) { used.add(id); text.add(z); ids.push(id) } } const grp = x => /^(di_|reading)/.test(x) ? x : ''; if (ids.some(grp)) ids.sort((a, b) => grp(a) < grp(b) ? -1 : grp(a) > grp(b) ? 1 : 0); return { name: s.name, ids, secs: s.mins * 60 } }), multi = m.secs.length > 1 && !m.gate
  return { name: `${m.name} ${k}`, kind: m.kind || 'mock', tag: `paper:${m.id}:${k}`, gate: !!m.gate, mode: multi ? 'sectional' : 'exam', sections, limit: multi ? 0 : size(m)[1] * 60, neg: 0 }
}
