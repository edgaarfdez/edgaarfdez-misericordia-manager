// Vuelca la geometría de real/ (coordenadas del juego, y = cota absoluta) y los datos para la integración.
// node real/fuente/exportar.mjs <carpeta temporal>   →  después python3 real/fuente/maestros.py <carpeta temporal>
import {build} from 'esbuild'
import {writeFileSync,readFileSync,mkdirSync} from 'node:fs'
const T=process.argv[2];mkdirSync(T,{recursive:true})
await build({stdin:{contents:`export {aceras40} from './real/aceras40.js';export {explanada40} from './real/explanada40.js';export {praza40,TERRAZAS} from './real/praza40.js';export {singular40,puntos40} from './real/singular40.js';export {suelo} from './altimetria';export {desplazar} from './altimetria';export {celda,uv} from './atlas31.mjs'`,resolveDir:process.cwd()},bundle:true,format:'esm',platform:'node',loader:{'.bin':'binary'},outfile:T+'/m.mjs',logLevel:'error'})
const M=await import(T+'/m.mjs')
function lote(){
 const G=new Map(),t=(a,b,c,k)=>{if(!G.has(k))G.set(k,[]);G.get(k).push(...a,...b,...c)}
 return {G,tri:t,quad:(a,b,c,d,k)=>{t(a,b,c,k);t(a,c,d,k)},anchor(){},exacto(){},block(x,y,z,w,h,d,k,a=0){
  const s=Math.sin(a),c=Math.cos(a),q=(i,j)=>[x+(c*w*i-s*d*j)/2,y,z+(s*w*i+c*d*j)/2],p=[q(-1,-1),q(1,-1),q(1,1),q(-1,1)],u=p.map(([x,y,z])=>[x,y+h,z])
  this.quad(...u,k);for(let i=0;i<4;i++){const j=(i+1)%4;this.quad(p[i],p[j],u[j],u[i],k)}}}
}
const S=[],guarda=(n,O,f,extra={})=>{const b=lote();f(b);let tris=0;const m=[];for(const [k,v] of b.G){tris+=v.length/9;m.push([k,v.map(q=>+q.toFixed(4))])}S.push({n,O,tris,m,...extra});console.log(n,tris,'triángulos',m.length,'colores')}
const lugares=[]
guarda('explanada_noriega_varela',[-108,0,490],b=>M.explanada40(b));guarda('praza_maior',[-53.6,0,577],b=>M.praza40(b,true,lugares))
for(const [n,id,O] of [['concello','104364177',[-72.55,0,598.32]],['estacion_autobuses','151347026',[150.3,0,495]],['supermercado','129208828',[199.5,0,514.7]]]){guarda(n,O,b=>M.singular40(b,id,true),{osm:id});guarda(n+'_lejano',O,b=>M.singular40(b,id,false),{osm:id})}
writeFileSync(T+'/mallas.json',JSON.stringify(S))
writeFileSync('real/entrega/datos/puntos_interaccion.json',JSON.stringify({nota:'Coordenadas de juego [x, y, z]; y = altitud − 4,37 m. Solo datos: la simulación no los lee todavía.',terrazas:M.TERRAZAS.map(t=>({...t,mesas:lugares.filter(l=>l.terraza===t.id).map(({mesa,asientos})=>({mesa,asientos}))})),...M.puntos40()},null,1))
// Auditoría de aceras por cuadrícula
const J=f=>JSON.parse(readFileSync(f)),A=J('real/aceras40.json'),V=J('viario20.json'),C={},c=k=>C[k]??={antes:0,ahora:0,firme:0,bordillo:0,vados:0,prot:0}
const ar=(a,b,d,e,f,g)=>Math.abs((d-a)*(g-b)-(e-b)*(f-a))/2e6
for(const [n,,,v] of V.surfaces)if(['acera','borde','rua','praza'].includes(n))for(let i=0;i<v.length;i+=6){const x=(v[i]+v[i+2]+v[i+4])/3e3,z=(v[i+1]+v[i+3]+v[i+5])/3e3,k=M.celda(x,z);if(!k)continue;const s=ar(...v.slice(i,i+6));c(k).antes+=s;if(z<330||x>-135&&x<-28&&z<497)c(k).prot+=s}
for(const [,,v] of A.pavimento)for(let i=0;i<v.length;i+=9){const k=M.celda((v[i]+v[i+3]+v[i+6])/3e3,(v[i+1]+v[i+4]+v[i+7])/3e3);if(k)c(k).ahora+=ar(v[i],v[i+1],v[i+3],v[i+4],v[i+6],v[i+7])}
for(const v of A.calzada)for(let i=0;i<v.length;i+=6){const k=M.celda((v[i]+v[i+2]+v[i+4])/3e3,(v[i+1]+v[i+3]+v[i+5])/3e3);if(k)c(k).firme+=ar(...v.slice(i,i+6))}
for(const [,,v] of A.bordillos)for(let i=0;i+5<v.length;i+=3){const k=M.celda(v[i]/1e3,v[i+1]/1e3);if(k)c(k).bordillo+=Math.hypot(v[i+3]-v[i],v[i+4]-v[i+1])/1e3}
for(const v of A.vados){const k=M.celda(v[0],v[1]);if(k)c(k).vados++}
let o='\ufeffcuadrícula,estado,aceras antes (m²),de ellas en zona protegida (m²),pavimento reconstruido (m²),devuelto a calzada (m²),bordillo (m),vados\n'
for(const L of 'ABCDEFGH')for(let i=1;i<9;i++){const k=L+i,q=C[k];o+=[k,!q||q.antes+q.ahora<5?'Sin aceras en los datos':q.ahora<5?'Auditada; zona protegida sin tocar':q.prot>5?'Reconstruida salvo la parte protegida':'Reconstruida',...(q?[q.antes,q.prot,q.ahora,q.firme,q.bordillo].map(Math.round):[0,0,0,0,0]),q?.vados??0].join()+'\n'}
writeFileSync('docs-viveiro-real/ACERAS_64_CUADRICULAS.csv',o)
