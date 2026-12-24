// node audit/fluido/presupuesto.mjs resultados.json → falla si alguna vista supera su presupuesto. Se usa después de npm run medir.
import fs from 'node:fs'
const L=JSON.parse(fs.readFileSync(new URL('./presupuesto.json',import.meta.url))),R=JSON.parse(fs.readFileSync(process.argv[2]??'resultados.json')).filas;let mal=0
for(const [k,r] of Object.entries(R)){const l=L[k]??L[k.split(' ')[0]];for(const c in l)if(r[c]>l[c]){mal++;console.log('✗',k,c,r[c],'>',l[c])}}
console.log(mal?mal+' excesos':'Dentro del presupuesto');process.exit(mal?1:0)
