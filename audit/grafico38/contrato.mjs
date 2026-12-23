// Regenera audit/grafico38/world-cambios.json: pares [texto 0.38, texto 0.37] que convierten world.js en el de la base.
// La prueba de integración los deshace uno a uno y después sigue comprobando la firma histórica de siempre.
import {execSync} from 'node:child_process'
import fs from 'node:fs'
const BASE='0ec859c' // 0.37.0-alpha.1 con la geometría urbana de Claude
const antes=execSync('git show '+BASE+':world.js',{maxBuffer:1e8}).toString(),ahora=fs.readFileSync('world.js','utf8')
fs.writeFileSync('/tmp/w-antes.js',antes);fs.writeFileSync('/tmp/w-ahora.js',ahora)
let d;try{d=execSync('diff -U2 /tmp/w-antes.js /tmp/w-ahora.js').toString()}catch(e){d=e.stdout.toString()}
const pares=d.split(/^@@.*@@\n/m).slice(1).map(h=>{
 const l=h.split('\n').filter((x,i,a)=>!(i===a.length-1&&x===''))
 return [l.filter(x=>x[0]!=='-').map(x=>x.slice(1)).join('\n')+'\n',l.filter(x=>x[0]!=='+').map(x=>x.slice(1)).join('\n')+'\n']
})
let s=ahora
for(const [n,a] of pares){if(s.split(n).length!==2)throw Error('Bloque ambiguo: '+n.slice(0,120));s=s.replace(n,()=>a)}
if(s!==antes)throw Error('La reversión no reproduce la base')
fs.writeFileSync('audit/grafico38/world-cambios.json',JSON.stringify(pares,null,1)+'\n')
console.log(pares.length,'bloques reversibles')
