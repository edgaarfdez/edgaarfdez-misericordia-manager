// Validador urbano. Uso: node --max-old-space-size=5500 audit/urbano/auditar.mjs salida.json
// Inspecciona la geometría final de cada inmueble de las 64 cuadrículas y clasifica incidencias por gravedad.
import {T,suelo,asientos,portales,district,mapData,extra,cells,replaced,transitable} from '../escena29.mjs'
import {triangulos,huecos,normal} from './geometria.mjs'
import {dentro,protegido} from './ambito.mjs'
import {celda} from '../../atlas31.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const lee=f=>JSON.parse(readFileSync(f))
export const ESPECIALES=[['r2588568',[],294,560],['r8113888',[],-297.56,667.3],['r2627706',[],-158.41,623.74],['r2627707',[],-215.62,538.27]]
export const APARTE={'151332587':'Porta de Carlos V','151229065':'San Francisco','151228821':'Santa María do Campo',r2531121:'Concepcionistas',r3394133:'Convento de San Francisco'}
// Paños sin apoyo legítimos: arco de la Porta do Valado y marquesina de la estación (foto DGC 3353902PJ1335S y fuente30.js).
// Casos que la geometría no puede decidir por sí sola: se separan como «Pendiente de comprobación manual».
export const MANUAL={}
// Muro del Valado, dársenas, quiosco de música y casetas anexas: no llevan puertas ni ventanas.
export const SIN_HUECOS=new Set(['187975700','151347026','206371442','90000000007','90000000008'])
export const PASOS={'151332265':1,'768383852':1}
// Huellas reales de los modelos (varias por inmueble cuando hay cuerpos).
export const huellas=new Map()
const suma=(id,p)=>{if(p?.length>2){if(!huellas.has(id))huellas.set(id,[]);huellas.get(id).push(p)}}
for(const f of ['tramos','siete','centro15','f6','fg17','fg18','fg19','fg20'])for(const [id,v] of Object.entries(lee(f+'.json')))for(const r of [v].flat())suma(id,r?.p)
for(const f of ['este27','norte22','lodeiro28'])for(const [id,m] of Object.entries(lee(f+'.json').models))for(const r of m.b)suma(id,r.p??r.s.map(([x,z])=>[x,z]))
for(const [id,p] of Object.entries(lee('chamorro.json').models))suma(id,p)
for(const [id,r] of Object.entries(lee('ribeira14.json').build))suma(id,r.p)
export const filas=[...mapData.buildings,...extra.models,...ESPECIALES].map(o=>{const r=o.slice();if(extra.levels[r[0]]){r[5]=extra.levels[r[0]];r[4]=r[5]*3+.6}return r})
for(const r of filas)if(!huellas.has(r[0]))suma(r[0],r[1])
const rejilla=new Map(),K=(x,z)=>Math.floor(x/20)+4096*Math.floor(z/20)
for(const [id,ps] of huellas)for(const p of ps){
 const xs=p.map(q=>q[0]),zs=p.map(q=>q[1])
 for(let x=Math.floor(Math.min(...xs)/20);x<=Math.floor(Math.max(...xs)/20);x++)for(let z=Math.floor(Math.min(...zs)/20);z<=Math.floor(Math.max(...zs)/20);z++){
  const k=x+4096*z;if(!rejilla.has(k))rejilla.set(k,[]);rejilla.get(k).push([id,p])
 }
}
export const ocupante=(x,z,salvo)=>(rejilla.get(K(x,z))||[]).find(([id,p])=>id!==salvo&&dentro(x,z,p))?.[0]
const ORDEN=['Correcto','Leve','Moderado','Grave','Crítico']
const peor=(a,b)=>ORDEN.indexOf(a)>ORDEN.indexOf(b)?a:b
export function clasificar(h){
 // Cotas relativas a la rasante exterior medida a medio metro de la fachada.
 const alto=h.y1-h.y0,hund=h.gmax-h.y0,elev=h.y0-h.gmin
 // Un paño con color de puerta a más de una planta sobre la calle es un hueco de piso, no un acceso.
 if(h.tipo==='puerta'&&(elev>1.5||h.contraventana&&elev>.6))h.tipo='ventana'
 if(h.tipo==='puerta'){
  // Se entra por el extremo alto de la acera: el umbral se compara con la rasante mayor a lo ancho de la puerta.
  const salto=h.y0-h.gmax
  if(hund>.9)return ['Crítico','puerta enterrada']
  if(hund>.4)return ['Grave','puerta hundida']
  if(salto>.9)return ['Grave','puerta elevada sin acceso']
  if(hund>.22||salto>.35)return ['Moderado','umbral desajustado']
  if(elev>.45)return ['Leve','umbral con peldaño en calle inclinada']
  return ['Correcto','']
 }
 const f=hund/alto
 if(f>.6)return ['Crítico','ventana enterrada']
 if(f>.2)return ['Grave','ventana parcialmente enterrada']
 if(f>.06)return ['Moderado','alféizar bajo rasante']
 return ['Correcto','']
}
export const todos=new Map()   // id → huecos exteriores medidos, para las comprobaciones por lado
export function auditarInmueble(row,malla){
 const id=row[0],ps=huellas.get(id)||[]
 const tris=triangulos(malla),propio=(x,z)=>ps.some(p=>dentro(x,z,p))
 const hs=huecos(tris,propio)
 for(const h of hs){
  const g=[-.42,0,.42].map(t=>suelo(h.x+h.dir[0]*h.ancho*t+h.fuera[0]*.5,h.z+h.dir[1]*h.ancho*t+h.fuera[1]*.5))
  h.gmax=Math.max(...g);h.gmin=Math.min(...g)
  h.contraventana=id==='190705023'                 // huecos laterales con contraventanas de madera (foto DGC 3055616PJ1335N)
  h.vecino=ocupante(h.x+h.fuera[0]*.7,h.z+h.fuera[1]*.7,id)||null
  ;[h.grado,h.causa]=clasificar(h)
 }
 // Apoyo de los muros exteriores: cota inferior de los paramentos frente al terreno.
 const muros=tris.filter(({t})=>{const [n,a]=normal(t);return Math.abs(n[1])<.05&&a>.6})
 let vuelo=0,cima=-1e9
 for(const {t} of tris)for(const p of t)cima=Math.max(cima,p[1])
 const per=[]
 for(const p of ps)for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[u,v]=p[(i+1)%p.length],L=Math.hypot(u-x,v-z),n=Math.max(1,Math.round(L/2))
  if(L<.4)continue
  for(let k=0;k<n;k++){
   const f=(k+.5)/n,X=x+(u-x)*f,Z=z+(v-z)*f,g=suelo(X,Z);per.push(g)
   let lo=1e9
   for(const {t} of muros){
    // Corte del triángulo vertical con la vertical (X,Z)
    const s=t.map(q=>((q[0]-X)*(u-x)+(q[2]-Z)*(v-z))/L),d=t.map(q=>Math.abs((q[0]-X)*(v-z)-(q[2]-Z)*(u-x))/L)
    if(Math.max(...d)>.3||Math.min(...s)>0||Math.max(...s)<0)continue
    for(let a=0;a<3;a++){const b=(a+1)%3;if((s[a]<=0)!==(s[b]<=0)||s[a]===0){const w=s[a]===s[b]?0:s[a]/(s[a]-s[b]);lo=Math.min(lo,t[a][1]+w*(t[b][1]-t[a][1]))}}
   }
   if(lo<1e8)vuelo=Math.max(vuelo,lo-g)
  }
 }
 const [cx,cz]=ps[0]?ps[0].reduce(([a,b],[x,z])=>[a+x/ps[0].length,b+z/ps[0].length],[0,0]):[row[2],row[3]]
 for(const h of hs)if(h.tipo!=='puerta'&&(portales.get(id)||[]).some(q=>Math.hypot(q.x-h.x,q.z-h.z)<.75)&&h.y0-h.gmin<1.2){h.tipo='puerta';[h.grado,h.causa]=clasificar(h)}
 const visibles=hs.filter(h=>!h.vecino),puertas=visibles.filter(h=>h.tipo==='puerta')
 todos.set(id,visibles)
 let grado='Correcto';for(const h of visibles)grado=peor(grado,h.grado)
 const inc={};for(const h of visibles)if(h.causa)inc[h.causa]=(inc[h.causa]||0)+1
 if(PASOS[id])vuelo=0
 if(vuelo>.05){inc['muro sin apoyo']=1;grado=peor(grado,vuelo>.5?'Crítico':vuelo>.2?'Grave':'Moderado')}
 const usable=puertas.some(h=>h.gmax-h.y0<=.4&&h.y0-h.gmax<=.35)
 if(puertas.length&&!usable){inc['sin puerta practicable']=1;grado=peor(grado,'Grave')}
 const altura=cima-Math.min(...per),emerge=cima-Math.max(...per)
 // En ladera la trasera puede quedar contra el monte: está enterrado si no asoma una planta en la mitad de su perímetro.
 const media=cima-per.slice().sort((a,b)=>a-b)[per.length>>1]
 if(media<2.2&&altura>3.2&&id!=='321701241')   // 321701241: cierre vegetal, no es un edificio
 {inc['volumen casi enterrado']=1;grado=peor(grado,'Crítico')}
 const contra=hs.filter(h=>h.vecino).map(h=>[h.vecino,+h.x.toFixed(2),+h.z.toFixed(2),+h.y0.toFixed(2),+h.y1.toFixed(2),+h.fuera[0].toFixed(2),+h.fuera[1].toFixed(2)])
 const sinDocumentar=MANUAL[id]||(!visibles.length&&altura>6&&!PASOS[id]&&!SIN_HUECOS.has(id)?'sin huecos exteriores: medianeras a todos los lados o falta de referencia':'')
 if(sinDocumentar)grado='Pendiente de comprobación manual'
 return {id,motivo:sinDocumentar||undefined,nombre:row[7]||'',celda:celda(cx,cz),x:+cx.toFixed(2),z:+cz.toFixed(2),protegido:protegido(cx,cz),desnivel:+(Math.max(...per)-Math.min(...per)).toFixed(2),
  huecos:visibles.length,puertas:puertas.length,ventanas:visibles.length-puertas.length,sinHuecos:!visibles.length,sinPuerta:!puertas.length,contraColindante:contra.length,contra,cima:+cima.toFixed(2),
  vuelo:+vuelo.toFixed(3),altura:+altura.toFixed(2),emerge:+emerge.toFixed(2),triangulos:tris.length,grado,incidencias:inc,
  detalle:visibles.filter(h=>h.causa).map(h=>({tipo:h.tipo,causa:h.causa,grado:h.grado,x:+h.x.toFixed(2),z:+h.z.toFixed(2),n:h.fuera.map(q=>+q.toFixed(2)),y0:+h.y0.toFixed(2),y1:+h.y1.toFixed(2),g:[+h.gmin.toFixed(2),+h.gmax.toFixed(2)]}))}
}
export function resumen(lista){
 const s={inmuebles:lista.length,huecos:0,puertas:0,ventanas:0,grados:{},incidencias:{},sinHuecos:0,sinPuerta:0,contraColindante:0,triangulos:0}
 for(const r of lista){
  for(const k of ['huecos','puertas','ventanas','contraColindante','triangulos'])s[k]+=r[k]
  s.sinHuecos+=r.sinHuecos;s.sinPuerta+=r.sinPuerta;s.grados[r.grado]=(s.grados[r.grado]||0)+1
  for(const [k,n] of Object.entries(r.incidencias))s.incidencias[k]=(s.incidencias[k]||0)+n
 }
 return s
}
export function auditarTodo(){
 const lista=[]
 for(const row of filas){
  if(replaced.has(row[0])||APARTE[row[0]])continue
  lista.push(auditarInmueble(row,district([row],true)))
 }
 // Huecos a menos de 70 cm de un colindante: solo son defecto si quedan por debajo de su cubierta.
 const alto=new Map(lista.map(r=>[r.id,r.cima]))
 for(const r of lista){r.contra=r.contra.filter(q=>q[3]<(alto.get(q[0])??-99)-1.6);r.contraColindante=r.contra.length}
 return lista
}
if(import.meta.url.endsWith(process.argv[1].split('/').pop())){
 const lista=auditarTodo()
 const porCelda={};for(const c of cells)porCelda[c.id]=resumen(lista.filter(r=>r.celda===c.id))
 const zona=lista.filter(r=>!r.protegido),r={fecha:new Date().toISOString(),total:resumen(lista),autorizada:resumen(zona),protegida:resumen(lista.filter(r=>r.protegido)),porCelda,inmuebles:lista}
 r.asientos=Object.fromEntries([...asientos].map(([id,m])=>[id,[...m.values()]]))
 r.portales=Object.fromEntries(portales)
 writeFileSync(process.argv[2]||'urbano.json',JSON.stringify(r))
 console.log(JSON.stringify({total:r.total,autorizada:r.autorizada,protegida:r.protegida},null,1))
}
