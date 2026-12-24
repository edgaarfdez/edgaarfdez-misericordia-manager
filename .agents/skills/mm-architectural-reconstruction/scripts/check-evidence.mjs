// Valida un registro de evidencias: cada elemento necesita certeza y, si es A o B, fuente.
import fs from 'node:fs'
export function validar(reg){
 const e=[],ids=new Set()
 for(const r of reg){
  if(!r.id||ids.has(r.id))e.push(`${r.id}: id ausente o repetido`);ids.add(r.id)
  if(!['A','B','C'].includes(r.certeza))e.push(`${r.id}: certeza debe ser A, B o C`)
  if(r.certeza!=='C'&&!(r.fuentes?.length))e.push(`${r.id}: certeza ${r.certeza} sin fuente`)
  if(r.certeza==='C'&&!r.hipotesis)e.push(`${r.id}: certeza C sin explicar la hipótesis`)}
 return e
}
if(process.argv[1]===import.meta.filename){
 if(process.argv[2]==='--selftest'){const e=validar([{id:'a',certeza:'A',fuentes:['foto']},{id:'b',certeza:'B'},{id:'c',certeza:'C',hipotesis:'simetría'}]);if(e.length!==1)throw Error(e);console.log('OK detecta:',e[0])}
 else{const e=validar(JSON.parse(fs.readFileSync(process.argv[2])));console.log(e.join('\n')||'OK');process.exit(e.length?1:0)}
}
