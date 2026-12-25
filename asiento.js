// Asiento de los inmuebles sobre la rasante real de sus calles.
//
// Hasta la 0.36.12 cada edificio bajaba en bloque a la cota MÍNIMA de su huella: en cuanto la calle subía,
// la planta baja, los portales y parte de los pisos quedaban bajo tierra. Aquí el forjado se alinea con la
// calle de la fachada principal y cada vano consulta la rasante que tiene delante:
//   · g(l)      terreno a medio metro de la fachada, en la estación l;
//   · calle(l)  planta que funciona como planta baja en ese punto (puede ser negativa: semisótano a la calle baja,
//               o mayor que cero: la calle alta entra por una planta superior);
//   · las plantas por debajo de calle(l) quedan contra el terreno y no llevan huecos.
// Todas las cotas de este módulo están en el espacio de modelo del cuerpo rígido (y = mundo - ancla).
import {suelo,Hmodelo} from './altimetria'
import ajustes from './asiento.json'
import doc from './fachadas_doc.json' with {type:'json'}
import puntos from './tapados.json'
// Vanos que darían contra la pared de un colindante más alto (audit/urbano/tapados.py), por celdas de un metro.
const ciegos=new Map()
for(const q of puntos){const k=Math.round(q[0])+4096*Math.round(q[1]);if(!ciegos.has(k))ciegos.set(k,[]);ciegos.get(k).push(q)}
function ciego(x,z,y){
 for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const q of ciegos.get(Math.round(x)+i+4096*(Math.round(z)+j))||[])if(Math.hypot(q[0]-x,q[1]-z)<.65&&y<q[2])return true
 return false
}
export const asientos=new Map()          // id -> cuerpos asentados (auditoría y entrega a Astra)
export const portales=new Map()          // id -> puertas dibujadas, en coordenadas de juego
const largo=(p,j)=>{const a=p[j],b=p[(j+1)%p.length];return Math.hypot(b[0]-a[0],b[1]-a[1])}
// Terreno delante del lado j, muestreado cada metro y medio.
function rasanteLado(p,j,d=.5){
 const [x,z]=p[j],[u,v]=p[(j+1)%p.length],L=Math.hypot(u-x,v-z)||1,C=(u-x)/L,S=(v-z)/L,n=Math.max(2,Math.ceil(L/1.5)),q=[]
 for(let k=0;k<=n;k++){const l=L*k/n;q.push(suelo(x+C*l+S*d,z+S*l-C*d))}
 return q
}
function calcular(id,p,s,y0,step,h,alto,visto){
 let j=-1
 for(const nivel of [2,1]){
  p.forEach((_,k)=>{if(s[k]===nivel&&largo(p,k)>1.2&&(j<0||largo(p,k)>largo(p,j)))j=k})
  if(j>=0)break
 }
 const a=ajustes[id]||(visto!=null?{frente:visto,bajo:0}:{})
 if(a.frente!=null)j=a.frente
 if(j<0)return null
 const f=rasanteLado(p,j),media=f.reduce((a,b)=>a+b,0)/f.length,alta=Math.max(...f),baja=Math.min(...f)
 const objetivo=(alta-baja>3?media:Math.max(media,alta-.6))+.1
 let lo=1e9,hi=-1e9
 for(let k=0;k<p.length;k++)for(const y of rasanteLado(p,k,0)){lo=Math.min(lo,y);hi=Math.max(hi,y)}
 // Las plantas inventariadas pueden contarse desde la calle baja: el forjado de una planta entera se
 // hace coincidir con la calle principal, conservando en ella al menos el 60 % de las plantas.
 const n=a.bajo??Math.max(0,Math.min(h-Math.max(1,Math.ceil(h*.6)),Math.floor((objetivo-lo)/step+.2)))
 let k=objetivo-n*step-y0
 // Un cuerpo bajo nunca queda tapado por la calle alta.
 k=Math.max(k,hi+Math.min(2.4,alto*.75)-(y0+alto))
 if(a.cota!=null)k=a.cota-y0                    // forjado fijado por documentación propia del edificio
 return {k:k+(a.dy||0),lado:j,plantasBajoCalle:n,terreno:[+lo.toFixed(2),+hi.toFixed(2)],calle:+objetivo.toFixed(2)}
}
// Fija el ancla del cuerpo. cuerpos: todos los del inmueble; y0(fila) da la cota del forjado de planta baja.
export function asentar(b,id,fila,cuerpos,y0,step){
 const propio=f=>f.s?.some((v,j)=>v===2&&largo(f.p,j)>=3)
 let ref=fila
 if(!propio(fila)||cuerpos.length>7){
  let mejor=-1
  for(const f of cuerpos)f.s?.forEach((v,j)=>{const l=f.p.length>2?largo(f.p,j)*(v===2?10:v):0;if(l>mejor){mejor=l;ref=f}})
 }
 const f=doc[id]?.frente
 if(f&&cuerpos[f[0]])ref=cuerpos[f[0]]
 const r=calcular(id,ref.p,ref.s,y0(ref),step,ref.h,step*ref.h+.3,f&&cuerpos[f[0]]?f[1]:null)
 if(!r)return
 let k=r.k
 if(ref!==fila){
  let hi=-1e9;for(let j=0;j<fila.p.length;j++)hi=Math.max(hi,...rasanteLado(fila.p,j,0))
  k=Math.max(k,hi+Math.min(2.4,step*fila.h*.75)-(y0(fila)+step*fila.h+.3))
 }
 b.anchor(k)
 if(!asientos.has(id))asientos.set(id,new Map())
 asientos.get(id).set(cuerpos.indexOf(fila),{...r,k:+k.toFixed(3),forjado:+(y0(fila)+k).toFixed(3),plantas:fila.h,paso:step})
}
// Lectura de la rasante delante de un lado de fachada.
export function frente(b,x,z,u,v,y0,step,h){
 const L=Math.hypot(u-x,v-z)||1,C=(u-x)/L,S=(v-z)/L,k=b.cota
 const g=Number.isFinite(k)?l=>suelo(x+C*l+S*.5,z+S*l-C*.5)-k:l=>Hmodelo(z+S*l)
 const alta=(l,w=0)=>w?Math.max(g(l-w/2),g(l),g(l+w/2)):g(l),baja=(l,w=0)=>w?Math.min(g(l-w/2),g(l),g(l+w/2)):g(l)
 const tau=Math.max(.35,step-2.45)
 const calle=(l,w=1.2)=>Math.max(-3,Math.min(h-1,Math.ceil((alta(l,w)-tau-y0)/step)))
 let min=1e9,max=-1e9
 for(let n=Math.max(1,Math.ceil(L/1.5)),i=0;i<=n;i++){const f=calle(L*i/n,0);min=Math.min(min,f);max=Math.max(max,f)}
 return {g,alta,baja,calle,min,max,L,y:f=>y0+f*step,tapado:(l,y)=>ciegos.size>0&&ciego(x+C*l,z+S*l,y+(Number.isFinite(k)?k:0)),
  // Recorta un hueco contra la rasante. null = queda bajo tierra y no se dibuja.
  vano(l,w,Y,ht,libre=.16,minimo=.62){
   const lo=Math.max(Y,alta(l,w)+libre)
   return Y+ht-lo<minimo?null:[lo,Y+ht-lo]
  }}
}
const piedra=0xb3a38b
// Zócalo que acompaña a la calle: sube hasta el alféizar de la planta baja local sin pasar de 1,5 m.
export function zocaloCalle(b,pt,F,d,col=piedra,alto=.45,linea=.72,tope=1.5){
 const n=Math.max(1,Math.ceil(F.L/2.4))
 b.exacto(true)
 for(let i=0;i<n;i++){
  // Remate horizontal por tramos: en cuesta el zócalo baja escalonado, como en las casas de la villa.
  const a=F.L*i/n,c=F.L*(i+1)/n,m=(a+c)/2,A=F.g(a),C=F.g(c),M=F.g(m),hi=Math.max(A,C,M)
  const top=Math.max(hi+alto,Math.min(F.y(F.calle(m,0))+linea,M+tope))
  b.quad(pt(a,A-.5,d),pt(c,C-.5,d),pt(c,top,d),pt(a,top,d),col)
 }
 b.exacto(false)
}
// Umbral de piedra entre la acera (que puede subir a lo ancho de la puerta) y el piso del portal.
export function umbral(b,box,pt,F,l,w,Y,id,col=piedra){
 const lo=F.baja(l,w)-.3
 box(l,lo,.17,w+.24,Y-lo,.36,col)
 if(id){
  const k=Number.isFinite(b.cota)?b.cota:0,[x,,z]=pt(l,0,0),[X,,Z]=pt(l,0,1)
  if(!portales.has(id))portales.set(id,[])
  const lista=portales.get(id)
  if(!lista.some(q=>Math.hypot(q.x-x,q.z-z)<.05))lista.push({x:+x.toFixed(3),y:+(Y+k).toFixed(3),z:+z.toFixed(3),nx:+(X-x).toFixed(4),nz:+(Z-z).toFixed(4),ancho:+w.toFixed(2)})
 }
}
// Correcciones de la clasificación de lados (audit/urbano/lados.py): fachadas a calle marcadas como medianera.
import lados from './lados.json'
import {conDocumento} from './fachadas_doc'
const revisadas=new Map()
export function cuerpos(id,filas){
 if(!revisadas.has(id))revisadas.set(id,conDocumento(id,lados[id]?filas.map((f,n)=>lados[id][n]?{...f,s:f.s.map((v,j)=>lados[id][n][j]??v)}:f):filas))
 return revisadas.get(id)
}
// Lado principal del cuerpo: el frente a calle más largo.
export const principal=(p,s)=>s.reduce((m,v,j)=>v===2&&(m<0||largo(p,j)>largo(p,m))?j:m,-1)
