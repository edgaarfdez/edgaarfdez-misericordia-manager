// node audit/mise41/cuadriculas.mjs · Auditoría de las 18 cuadrículas de la orilla: superficie de suelo por cuadrícula, piezas, asiento de cada edificio
import {build} from 'esbuild';import {writeFileSync,readFileSync,mkdtempSync} from 'node:fs';import {tmpdir} from 'node:os'
const T=mkdtempSync(tmpdir()+'/m41-')
await build({stdin:{contents:`export {PIEZAS41} from './mise41/edificios41.js';export {pavimento41,bordillos41} from './mise41/suelo41.js';export {cierres41,paseo41,poniente41,mobiliario41,SENALES} from './mise41/entorno41.js';export {pabellon,mercado,turismo,galceran} from './real/singular41.js';export {puntos41} from './mise41/puntos.js';export {suelo} from './altimetria';export {celda} from './atlas31.mjs'`,resolveDir:process.cwd()},bundle:true,format:'esm',platform:'node',loader:{'.bin':'binary'},outfile:T+'/m.mjs',logLevel:'error'})
const M=await import(T+'/m.mjs'),{suelo,celda}=M
const lote=()=>{const t=[],tri=(a,b,c,k)=>t.push([a,b,c,k]);return {t,tri,quad:(a,b,c,d,k)=>{tri(a,b,c,k);tri(a,c,d,k)},anchor(){},exacto(){},block(x,y,z,w,h,d,k,a=0){const s=Math.sin(a),c=Math.cos(a),q=(i,j)=>[x+(c*w*i-s*d*j)/2,y,z+(s*w*i+c*d*j)/2],p=[q(-1,-1),q(1,-1),q(1,1),q(-1,1)],u=p.map(([x,y,z])=>[x,y+h,z]);this.quad(...u,k);for(let i=0;i<4;i++){const j=(i+1)%4;this.quad(p[i],p[j],u[j],u[i],k)}}}}
const de=f=>{const b=lote();f(b);return b.t},CEL=['A1','A2','A3','B1','B2','B3','C1','C2','C3','D1','D2','D3','D4','D5','E1','F1','G1','H1'],C=Object.fromEntries(CEL.map(k=>[k,{suelo:0,bordillo:0,cierres:0,paseo:0,mobiliario:0,senales:0,puntos:0,edificios:[]}]))
const cen=t=>[(t[0][0]+t[1][0]+t[2][0])/3,(t[0][2]+t[1][2]+t[2][2])/3],area=t=>Math.abs((t[1][0]-t[0][0])*(t[2][2]-t[0][2])-(t[1][2]-t[0][2])*(t[2][0]-t[0][0]))/2
let fuera=0,nulos=0,maxDesnivel=0
for(const t of de(M.pavimento41)){const k=celda(...cen(t));if(!t.flat().slice(0,9).every(v=>typeof v!=='number'||Number.isFinite(v)))nulos++;if(C[k])C[k].suelo+=area(t);else fuera+=area(t);const [x,z]=cen(t),y=(t[0][1]+t[1][1]+t[2][1])/3;maxDesnivel=Math.max(maxDesnivel,Math.abs(y-suelo(x,z)))}
for(const [n,f] of [['bordillo',M.bordillos41],['cierres',b=>M.cierres41(b,[])],['paseo',b=>{M.paseo41(b);M.poniente41(b)}],['mobiliario',M.mobiliario41]])for(const t of de(f)){const c=C[celda(...cen(t))];if(c)c[n]++}
for(const [x,z] of M.SENALES){const c=C[celda(x,z)];if(c)c.senales++}for(const p of M.puntos41){const c=C[celda(p.x,p.z)];if(c)c.puntos++}
const E=[];for(const [n,f] of [...Object.entries(M.PIEZAS41),['pabellon_piedra',M.pabellon],['mercado',M.mercado],['turismo',M.turismo],['galceran',M.galceran]]){
 const t=de(f),v=t.flatMap(q=>q.slice(0,3)),lo=Math.min(...v.map(q=>q[1])),hi=Math.max(...v.map(q=>q[1])),base=v.filter(q=>q[1]<lo+.02),holgura=Math.max(...base.map(q=>q[1]-suelo(q[0],q[2]))),x=v.reduce((s,q)=>s+q[0],0)/v.length,z=v.reduce((s,q)=>s+q[2],0)/v.length,sm=Math.max(...base.map(q=>suelo(q[0],q[2]))),k=celda(x,z)
 E.push({edificio:n,cuadricula:k,triangulos:t.length,base_bajo_terreno_m:+(-holgura).toFixed(2),emerge_m:+(hi-sm).toFixed(1),estado:holgura<0&&hi-sm>2.5?'Correcto':'REVISAR'});C[k]?.edificios.push(n)}
console.table(E);let csv='\ufeffcuadrícula,suelo reconstruido (m²),bordillos (triángulos),cierres (triángulos),paseo (triángulos),mobiliario (triángulos),señales,puntos de interacción,edificios propios\n'
for(const k of CEL){const c=C[k];csv+=[k,Math.round(c.suelo),c.bordillo,c.cierres,c.paseo,c.mobiliario,c.senales,c.puntos,c.edificios.join(' · ')].join()+'\n'}
console.log(csv,'suelo fuera de las 18:',Math.round(fuera),'m² · vértices no numéricos:',nulos,'· separación máxima suelo–terreno:',maxDesnivel.toFixed(2),'m')
writeFileSync('docs-misericordia-real/CUADRICULAS_18.csv',csv);writeFileSync('docs-misericordia-real/ASIENTO_EDIFICIOS.csv','\ufeff'+Object.keys(E[0]).join()+'\n'+E.map(e=>Object.values(e).join()).join('\n')+'\n')
process.exit(E.some(e=>e.estado!=='Correcto')||nulos?1:0)
