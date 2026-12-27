import { rng } from '../src/lib/rng.js'
import { LOGIC } from '../src/data/more_logic.js'; import { VISUAL } from '../src/data/more_visual.js'; import { CORE } from '../src/data/more_core.js'; import { TECH } from '../src/data/more_tech.js'; import { ASSESS } from '../src/data/more_assess.js'
// Tests every type in more_logic.js, more_visual.js and more_core.js many times. Run with a word at the end to print one sample of each.
const N = 200
let n=0,bad=0
for (const [p,M] of [['y',{ ...LOGIC, ...VISUAL, ...CORE }],['z',{ ...TECH, ...ASSESS }]]) for (const [t,L] of Object.entries(M)) L.forEach(([d,c,f],i)=>{const u=new Set();let sk=0;const T=Date.now(),k=f.length?N:1;let last;for(let s=0;s<k;s++){const x=f(rng(`${t}.${p}${i}.${s}`));if(x.bad){sk++;continue}last=x;n++;u.add(x.q+(x.list||'')+(x.list2||'')+JSON.stringify([x.viz,x.figOpts,x.a,x.w]));const o=x.opts||[x.a,...(x.w||[])];const e=x.v===false?'check':x.lang!=='js'&&/NaN|undefined|Infinity/.test(JSON.stringify(x))?'text':!x.e||!x.sc?'noexp':!x.nat&&!x.msq&&(new Set(o.map(String)).size<(typeof x.a==='number'||x.opts?.length===2?2:4)||x.opts&&!x.opts.includes(x.a)||!x.opts&&x.w.map(String).slice(0,3).includes(String(x.a)))?'options':typeof x.a==='number'&&!x.nat&&(p==='z'?x.a<0:x.a<=0)?'sign':'';if(e&&bad++<20)console.log(e,t,c,x.q,x.a,x.w)}
const ms=((Date.now()-T)/k).toFixed(0);if(k>1&&(sk>k*.6||u.size<6)||ms>60)console.log('NOTE',t,c,'skip',sk,'uniq',u.size,'ms',ms);if(process.argv[2])console.log(`\n## ${t} / ${c}\n${last.q}\n${(last.list||[]).join('\n')}${last.list2?'\n'+last.list2.join('\n'):''}\n=> ${last.a} | ${(last.opts||last.w||[]).join(' | ')}\n${last.e}`)})
console.log('new types checked',n,'bad',bad)
if (bad) process.exit(1)
