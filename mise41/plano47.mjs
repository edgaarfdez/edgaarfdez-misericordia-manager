// Exterior de la vivienda del presidente: medidas compartidas por el dibujo, los vecinos y las pruebas. Sin three.js.
// Marco de la fachada: u a lo largo (de la nave hacia la capilla), v hacia la calle. Cotas absolutas.
export const P47=[[-25.05,-.61],[-14.35,3.66],[-10.31,-6.02],[-20.09,-10.33]]
/** Cota de la puerta: asiento de la casa sobre el terreno (casa47.js comprueba que sigue siendo este). */
export const COTA_PUERTA47=0.1313
const L=Math.hypot(P47[1][0]-P47[0][0],P47[1][1]-P47[0][1]),t=[(P47[1][0]-P47[0][0])/L,(P47[1][1]-P47[0][1])/L],n=[-t[1],t[0]]
export const uv47=(x,z)=>{const a=x-P47[0][0],b=z-P47[0][1];return [a*t[0]+b*t[1],a*n[0]+b*n[1]]}
export const xz47=(u,v)=>[P47[0][0]+t[0]*u+n[0]*v,P47[0][1]+t[1]*u+n[1]*v]
export const GIRO47=Math.atan2(t[1],t[0])
/** Parcela por dentro de sus cierres: tapia de la calle, tapia de la capilla y costado de la nave. Polígono convexo. */
export const PARCELA47=[[-10.6,14.2],[-30.45,9.84],[-20.9,-15.61],[-17.8,-15],[-8.2,-12.3]]
/** Escalones de la puerta: meseta y tres peldaños que la rodean, para llegar andando desde cualquier lado. */
export const GRADAS47={u:5.8,w:1.9,fondo:1.15,huella:.30,n:4}
/** Altura del suelo pisable. y0: cota de la puerta; suelo: cota del pavimento en ese punto. */
export function grada47(x,z,y0,suelo){
 const [u,v]=uv47(x,z),G=GRADAS47,d=Math.max(Math.abs(u-G.u)-G.w/2,v-G.fondo);if(v<-.4||d>=G.huella*(G.n-1))return suelo
 const c=y0-.02,h=(c-suelo)/G.n;return c-h*Math.max(0,Math.ceil(d/G.huella-1e-6))
}
const area=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2
/** Parte un polígono convexo por la recta a→b: [lado izquierdo, lado derecho]. Los vértices pueden llevar más datos: se interpolan. */
export function parte47(p,a,b){
 const f=q=>(b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]),I=[],D=[]
 p.forEach((q,i)=>{const r=p[(i+1)%p.length],x=f(q),y=f(r);if(x>=0)I.push(q);if(x<=0)D.push(q);if(x*y<0){const k=x/(x-y),m=q.map((v,j)=>v+(r[j]-v)*k);I.push(m);D.push(m)}})
 const ok=q=>q.length>2&&Math.abs(area(q))>1e-5?q:null;return [ok(I),ok(D)]
}
/** Lo que queda de p fuera del convexo c, en trozos convexos; y lo de dentro. */
export function fuera47(p,c){const s=area(c)>0?c:[...c].reverse(),r=[];let q=p;for(let i=0;i<s.length&&q;i++){const [I,D]=parte47(q,s[i],s[(i+1)%s.length]);if(D)r.push(D);q=I}return {fuera:r,dentro:q}}
const inset=(a,b,d)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),k=[-(b[1]-a[1])/l*d,(b[0]-a[0])/l*d];return [[a[0]+k[0],a[1]+k[1]],[b[0]+k[0],b[1]+k[1]]]}
/** Zonas: césped delante a la derecha, césped detrás y pavimento en todo lo demás. */
export function zonas47(){
 const S=area(PARCELA47)>0?PARCELA47:[...PARCELA47].reverse();let R=S,B=S
 const recta=(A,q,a,b)=>parte47(A,a,b)[parte47([q,[q[0]+.01,q[1]],[q[0],q[1]+.01]],a,b)[0]?0:1]
 // Delante: entre el paseo de la fachada, el acceso a la puerta y las tapias, con 60 cm de paso junto a ellas
 const cen=xz47(12.5,5.5);R=recta(R,cen,xz47(8.7,0),xz47(8.7,9));R=recta(R,cen,xz47(0,2.5),xz47(9,2.5))
 for(let i=0;i<S.length;i++){const a=S[i],b=S[(i+1)%S.length];if(Math.hypot(b[0]-a[0],b[1]-a[1])<4)continue;R=recta(R,cen,...inset(a,b,.62))}
 B=recta(B,xz47(6,-14),xz47(0,-12.1),xz47(9,-12.1))
 const pav=[];for(const q of fuera47(S,R).fuera)pav.push(...(B?fuera47(q,B).fuera:[q]))
 return {cesped:[R,B].filter(Boolean),pavimento:pav,frontal:R,trasero:B}
}
