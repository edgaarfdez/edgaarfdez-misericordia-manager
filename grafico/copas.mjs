// Localiza las copas y troncos dibujados como poliedros en cualquier lote del territorio, los retira de la malla
// y anota su posición y tamaño exactos. El árbol sigue donde estaba: solo cambia cómo se dibuja. Módulo puro.
const HOJAS=[0x476547,0x547743,0x659050,0x749451,0x344a30,0x4c643c,0x647747,0x354f35,0x41633b,0x567947,0x71914f,
 0x3d5a39,0x4b6945,0x527949,0x69884b,0x849e60,0x647b41,0x415b37,0x597745,0x466737,0x728a47,0x4e6b3c,0x5b7a42,0x688a4b,0x46613a]
const TRONCOS=[0x765741,0x695949,0x665541,0x765844,0x654e3a,0x6f6352,0x594637]
const lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4
const clave=(r,g,b)=>Math.round(r*1023)*1048576+Math.round(g*1023)*1024+Math.round(b*1023)
const conj=l=>new Map(l.map(h=>[clave(lin((h>>16)/255),lin((h>>8&255)/255),lin((h&255)/255)),h]))
const H=conj(HOJAS),T=conj(TRONCOS)
export const copas=[],troncos=[]
copas.version=0
const vistos=new Set()
function componentes(pos,tris){
 const padre=new Map(),raiz=k=>{let r=k;while(padre.get(r)!==r)r=padre.get(r);while(padre.get(k)!==r){const n=padre.get(k);padre.set(k,r);k=n}return r}
 const v=(t,j)=>{const i=t*9+j*3;return Math.round(pos[i]*50)+','+Math.round(pos[i+1]*50)+','+Math.round(pos[i+2]*50)}
 for(const t of tris){const k=[v(t,0),v(t,1),v(t,2)];for(const a of k)if(!padre.has(a))padre.set(a,a);const r=raiz(k[0]);padre.set(raiz(k[1]),r);padre.set(raiz(k[2]),r)}
 const g=new Map()
 for(const t of tris){const r=raiz(v(t,0));if(!g.has(r))g.set(r,[]);g.get(r).push(t)}
 return [...g.values()].map(l=>{
  const a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9]
  for(const t of l)for(let j=0;j<9;j++){const q=pos[t*9+j];if(q<a[j%3])a[j%3]=q;if(q>b[j%3])b[j%3]=q}
  return {t:l,a,b,c:a.map((q,i)=>(q+b[i])/2),d:a.map((q,i)=>b[i]-q)}
 })
}
// ralo<1: arbolado de fondo, con menos hojas y más grandes
export function anotarCopa(x,y,z,rx,ry,rz,color=0x5b7a42,especie=0,ralo=1){
 const k=[x,y,z].map(v=>Math.round(v*4)).join()
 if(vistos.has(k))return;vistos.add(k)
 copas.push({x,y,z,rx,ry,rz,color,especie,ralo});copas.version++
}
export function anotarTronco(x,y0,z,y1,r,copa){
 const k='t'+[x,z].map(v=>Math.round(v*2)).join()
 if(vistos.has(k))return;vistos.add(k)
 troncos.push({x,y0,z,y1,r,copa});copas.version++
}
// Devuelve {pos,rgb} sin las copas. Si no hay ninguna, devuelve los mismos arrays.
export function extraerCopas({pos,rgb},matorral=false){
 const h=[],t=[],n=pos.length/9
 for(let i=0;i<n;i++){const k=clave(rgb[i*9],rgb[i*9+1],rgb[i*9+2]);if(H.has(k)||matorral&&rgb[i*9+1]>rgb[i*9]*1.15&&rgb[i*9+1]>rgb[i*9+2]*1.8)h.push(i);else if(T.has(k))t.push(i)}
 if(h.length<8)return {pos,rgb,copas:0}
 const fuera=new Set(),nuevas=[]
 for(const c of componentes(pos,h)){
  const [w,al,d]=c.d,r=(w+d)/2
  // Volumen de copa, no césped, seto recortado ni jardinera
  if(c.t.length<12||al<(matorral?.5:.7)||w<.6||d<.6||Math.max(w,d)>24||al>22||Math.max(w,d)/Math.min(w,d)>1.9||al/r<.35)continue
  let R=0,G=0,B=0;for(const q of c.t){R+=rgb[q*9];G+=rgb[q*9+1];B+=rgb[q*9+2]}
  const m=c.t.length,s=v=>Math.round(255*(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055))
  const color=s(R/m)<<16|s(G/m)<<8|s(B/m)
  nuevas.push(c);for(const q of c.t)fuera.add(q)
  anotarCopa(...c.c,w/2*(matorral?1.2:1),al/2*(matorral?1.25:1),d/2*(matorral?1.2:1),color,matorral?1:0)
 }
 if(!nuevas.length)return {pos,rgb,copas:0}
 for(const c of componentes(pos,t)){
  const [w,al,d]=c.d;if(al<1.2||Math.max(w,d)>4)continue
  const [x,,z]=c.c,cerca=nuevas.filter(q=>Math.hypot(q.c[0]-x,q.c[2]-z)<Math.max(1.4,q.d[0]*.75)&&q.b[1]>c.a[1])
  if(!cerca.length)continue
  for(const q of c.t)fuera.add(q)
  const y1=cerca.reduce((s,q)=>s+q.c[1],0)/cerca.length,copa=Math.max(...cerca.map(q=>Math.hypot(q.c[0]-x,q.c[2]-z)+q.d[0]/2))
  anotarTronco(x,c.a[1],z,y1,Math.max(.09,Math.min(w,d,.62)/2),copa)
 }
 const P=[],C=[]
 for(let i=0;i<n;i++)if(!fuera.has(i))for(let j=0;j<9;j++){P.push(pos[i*9+j]);C.push(rgb[i*9+j])}
 return {pos:P,rgb:C,copas:nuevas.length}
}
