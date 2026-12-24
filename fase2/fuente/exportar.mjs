// Vuelca las piezas de la fase II (coordenadas del juego, cota absoluta).
// node fase2/fuente/exportar.mjs <temporal>  →  python3 real/fuente/maestros.py <temporal> fase2/entrega  →  node mise41/fuente/optimizar.mjs fase2/entrega
import {build} from 'esbuild'
import {writeFileSync,mkdirSync} from 'node:fs'
const T=process.argv[2];mkdirSync(T,{recursive:true})
await build({stdin:{contents:`export * from './fase2/suelo42.js';export * from './fase2/xardin42.js';export * from './fase2/conservatorio42.js';export * from './fase2/mobiliario42.js';export * from './fase2/puente42.js';export * from './fase2/rosa42.js';export * from './fase2/remates42.js';export * from './fase2/monumento42.js';export * from './fase2/monolito42.js';export {porta42} from './fase2/porta42.js'`,resolveDir:process.cwd(),loader:'js'},bundle:true,format:'esm',platform:'node',outfile:T+'/m.mjs',loader:{'.bin':'binary','.png':'dataurl','.jpg':'dataurl','.webp':'dataurl'},external:['node:*'],logLevel:'error'})
const M=await import(T+'/m.mjs')
function lote(){
 const G=new Map(),t=(a,b,c,k)=>{if(!G.has(k))G.set(k,[]);G.get(k).push(...a,...b,...c)}
 return {G,tri:t,quad:(a,b,c,d,k)=>{t(a,b,c,k);t(a,c,d,k)},anchor(){},exacto(){},block(x,y,z,w,h,d,k,a=0){
  const s=Math.sin(a),c=Math.cos(a),q=(i,j)=>[x+(c*w*i-s*d*j)/2,y,z+(s*w*i+c*d*j)/2],p=[q(-1,-1),q(1,-1),q(1,1),q(-1,1)],u=p.map(([x,y,z])=>[x,y+h,z])
  this.quad(...u,k);for(let i=0;i<4;i++){const j=(i+1)%4;this.quad(p[i],p[j],u[j],u[i],k)}}}
}
const S=[],guarda=(n,f)=>{const b=lote();f(b);let tris=0,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const m=[];for(const [k,v] of b.G){tris+=v.length/9;m.push([k,v.map(q=>+q.toFixed(4))]);for(let i=0;i<v.length;i+=3){x0=Math.min(x0,v[i]);x1=Math.max(x1,v[i]);z0=Math.min(z0,v[i+2]);z1=Math.max(z1,v[i+2])}}
 S.push({n,O:[+((x0+x1)/2).toFixed(2),0,+((z0+z1)/2).toFixed(2)],tris,m});console.log(n,tris)}
guarda('fase2_suelo',b=>{M.enlosado42(b);M.boca42(b);M.firme42(b);M.bordillos42(b)});guarda('fase2_rosa_dos_ventos',b=>{M.rosa42(b);M.rosaMuebles42(b)});guarda('fase2_quiosco',M.quiosco42);guarda('fase2_conservatorio',M.conservatorio42)
guarda('fase2_xardin_e_peirao',b=>{M.muelle42(b);M.xardin42(b);M.pabellon42(b);M.monolito42(b)});guarda('fase2_mobiliario',b=>{M.mobiliario42(b);M.postes42(b)});guarda('fase2_ponte_varanda',M.herrajes42);guarda('fase2_monumento_pastor_diaz',M.monumento42);guarda('fase2_remates',M.remates42)
writeFileSync(T+'/mallas.json',JSON.stringify(S))
// Porta de Carlos V con su textura: posición, uv y color de vértice
const g=M.porta42().geometry;writeFileSync(T+'/porta.json',JSON.stringify({p:Array.from(g.attributes.position.array),u:Array.from(g.attributes.uv.array)}))
