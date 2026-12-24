// Vuelca cada pieza de la orilla y los cuatro singulares de la villa (coordenadas del juego, cota absoluta).
// node mise41/fuente/exportar.mjs <temporal>  →  python3 real/fuente/maestros.py <temporal> mise41/entrega  →  node mise41/fuente/optimizar.mjs
import {build} from 'esbuild'
import {writeFileSync,mkdirSync} from 'node:fs'
const T=process.argv[2];mkdirSync(T,{recursive:true})
await build({stdin:{contents:`export {PIEZAS41} from './mise41/edificios41.js';export {pavimento41,bordillos41,parterres41} from './mise41/suelo41.js';export {cierres41,paseo41,poniente41,mobiliario41,postes41} from './mise41/entorno41.js';export {pabellon,mercado,turismo,galceran} from './real/singular41.js';export {puntos41} from './mise41/puntos.js'`,resolveDir:process.cwd()},bundle:true,format:'esm',platform:'node',loader:{'.bin':'binary'},outfile:T+'/m.mjs',logLevel:'error'})
const M=await import(T+'/m.mjs')
function lote(){
 const G=new Map(),t=(a,b,c,k)=>{if(!G.has(k))G.set(k,[]);G.get(k).push(...a,...b,...c)}
 return {G,tri:t,quad:(a,b,c,d,k)=>{t(a,b,c,k);t(a,c,d,k)},anchor(){},exacto(){},block(x,y,z,w,h,d,k,a=0){
  const s=Math.sin(a),c=Math.cos(a),q=(i,j)=>[x+(c*w*i-s*d*j)/2,y,z+(s*w*i+c*d*j)/2],p=[q(-1,-1),q(1,-1),q(1,1),q(-1,1)],u=p.map(([x,y,z])=>[x,y+h,z])
  this.quad(...u,k);for(let i=0;i<4;i++){const j=(i+1)%4;this.quad(p[i],p[j],u[j],u[i],k)}}}
}
const S=[],guarda=(n,f,extra={})=>{const b=lote();f(b);let tris=0,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const m=[];for(const [k,v] of b.G){tris+=v.length/9;m.push([k,v.map(q=>+q.toFixed(4))]);for(let i=0;i<v.length;i+=3){x0=Math.min(x0,v[i]);x1=Math.max(x1,v[i]);z0=Math.min(z0,v[i+2]);z1=Math.max(z1,v[i+2])}}
 S.push({n,O:[+((x0+x1)/2).toFixed(2),0,+((z0+z1)/2).toFixed(2)],tris,m,...extra});console.log(n,tris,'triángulos',m.length,'colores')}
for(const [n,f] of Object.entries(M.PIEZAS41))guarda('orilla_'+n.replace(/[A-Z]/g,c=>'_'+c.toLowerCase()),f)
guarda('orilla_suelo',b=>{M.pavimento41(b);M.bordillos41(b);M.parterres41(b)});guarda('orilla_cierres',b=>M.cierres41(b,[]));guarda('orilla_paseo',b=>{M.paseo41(b);M.poniente41(b)});guarda('orilla_mobiliario',b=>{M.mobiliario41(b);M.postes41(b)})
for(const [n,f,osm] of [['villa_pabellon_piedra',M.pabellon,'192763329'],['villa_praza_de_abastos',M.mercado,'190079009'],['villa_oficina_turismo',M.turismo,'192005996'],['villa_centro_benito_galceran',M.galceran,'189575313']])guarda(n,b=>f(b),{osm})
writeFileSync(T+'/mallas.json',JSON.stringify(S))
writeFileSync('mise41/entrega/datos/puntos_interaccion.json',JSON.stringify({nota:'Coordenadas de juego [x, z] y radio en metros. «accion» abre una ficha existente; «aviso» marca un punto preparado sin sistema detrás.',puntos:M.puntos41},null,1))
