// El turismo propio en el paseo: dónde está aparcado, cuándo se puede subir, por dónde se baja y contra qué choca.
// El movimiento está en fisica.mjs; aquí se cruza con la geometría dibujada (col) y con la ciudad viva (vida).
import {crearCoche,conducir,huella,COCHE} from './fisica.mjs'
import {superficie} from '../suelo3612.mjs'
const acera=(x,z)=>{const s=superficie(x,z);return s==='acera'||s==='borde'}
const COLOR=1,MARGEN=.2,ALTURAS=[.45,.8,1.2],ORILLA=-3.45
const libreDe=(col,x,z,y,r,alturas)=>{const q=col.apartar(x,z,y,r,alturas);return Math.hypot(q.x-x,q.z-z)<.03}

export function crearCoche41({col,vida,vias}){
 let c=null,pendiente=0,dibujo=null
 // Los ejes son fijos durante la sesión. Indexar una vez las mismas muestras
 // que se comprobaban para cada candidato. El suelo y los ocupantes siguen siendo dinámicos.
 let muestras
 const ejes=new Map(),clave=(i,j)=>i+4096*j
 function prepararEjes(){
  muestras=[]
  for(const v of vias){
   for(let s=0;s<=v.largo;s+=1.5){
    const q=v.en(s),k=clave(Math.floor(q.x/8),Math.floor(q.z/8))
    if(!ejes.has(k))ejes.set(k,[])
    ejes.get(k).push(q)
   }
   for(let s=2;s<v.largo-2;s+=1.5)muestras.push({v,s,q:v.en(s)})
  }
 }
 function orientacion(v,s){
  const a=v.en(s-1),b=v.en(s+1)
  return Math.atan2(b.x-a.x,b.z-a.z)
 }
 function enCarril(x,z,d){
  for(let i=Math.floor((x-d)/8);i<=Math.floor((x+d)/8);i++)
   for(let j=Math.floor((z-d)/8);j<=Math.floor((z+d)/8);j++){
    const lista=ejes.get(clave(i,j))
    if(lista)for(const q of lista)if(Math.hypot(q.x-x,q.z-z)<d)return true
   }
  return false
 }
 const suelo=(x,z,y)=>col.suelo(x,z,y+.4)
 // Puntos de la carrocería que tocan un muro, el vacío, otro vehículo o a una persona
 function choca(x,z,rumbo){
  let n=0;const y=c?.y??0
  for(const [px,pz] of huella(x,z,rumbo,MARGEN)){
   const g=suelo(px,pz,y)
   if(g===null||g<y-.55||acera(px,pz)||g<=ORILLA||!libreDe(col,px,pz,y,MARGEN,ALTURAS)||vida()?.estorbo?.(px,pz,y,true))n++
  }
  return n
 }
 // Las cuatro ruedas al nivel del carril: ni en la acera ni a caballo del bordillo
 const enCalzada=(x,z,rumbo,y)=>huella(x,z,rumbo,MARGEN).every(([px,pz])=>{const g=suelo(px,pz,y);return g!==null&&g-y<.07})
 // Vía libre por delante para poder arrancar sin tropezar con un bolardo o una farola
 const despejado=(x,z,rumbo)=>{for(let d=0;d<=6;d+=.3)if(choca(x+Math.sin(rumbo)*d,z+Math.cos(rumbo)*d,rumbo))return false;return true}
 function sincronizar(){
  const s=Math.sin(c.rumbo),k=Math.cos(c.rumbo)
  const delante=suelo(c.x+s*1.3,c.z+k*1.3,c.y),detras=suelo(c.x-s*1.3,c.z-k*1.3,c.y)
  if(delante!==null&&detras!==null&&Math.abs(delante-detras)<.9){pendiente=(delante-detras)/2.6;c.y=(delante+detras)/2}
  if(!dibujo){
   dibujo={id:'coche41',tipo:'turismo',color:COLOR,p:{x:0,y:0,z:0},s:0,v:0,puerta:0,puertaLado:-1,intermitente:0}
   dibujo.via={en:q=>{const d=q-dibujo.s,s=Math.sin(c.rumbo),k=Math.cos(c.rumbo);return {x:c.x+s*d,y:c.y+pendiente*d,z:c.z+k*d}}}
  }
  Object.assign(dibujo.p,{x:c.x,y:c.y,z:c.z})
  Object.assign(dibujo,{v:Math.abs(c.v),freno:c.freno,atras:c.atras,volante:-c.volante,rumbo:c.rumbo})
  vida()?.ponerCoche41?.(dibujo)
 }
 function recuperar(){
  const g=vida()?.coche41?.()
  if(!g||!['x','y','z','rumbo'].every(k=>Number.isFinite(g[k])))return false
  c=crearCoche(g);col.preparar(c.x,c.z,true);sincronizar();return true
 }
 // Busca hueco junto al carril más cercano a p: primero al borde, fuera de la circulación
 function aparcar(p){
  const sitios=[]
  if(!muestras)prepararEjes()
  for(const m of muestras){
   const {v,s,q}=m
   if(Math.abs(q.x-p.x)>=18||Math.abs(q.z-p.z)>=18)continue
   const d=Math.hypot(q.x-p.x,q.z-p.z)
   if(d<18){
    m.rumbo??=orientacion(v,s)
    sitios.push({d,q,rumbo:m.rumbo})
   }
  }
  sitios.sort((a,b)=>a.d-b.d)
  col.preparar(p.x,p.z,true)
  const prueba=lados=>{
   for(const {q,rumbo} of sitios){
    for(const lado of lados){
     // lado>0: a la derecha del sentido de la marcha
     const x=q.x-Math.cos(rumbo)*lado,z=q.z+Math.sin(rumbo)*lado
     if(lado&&enCarril(x,z,1.9))continue
     const y=col.suelo(x,z,q.y+.6);if(y===null||Math.abs(y-q.y)>.6)continue
     const previo=c;c=crearCoche({x,y,z,rumbo})
     if(enCalzada(x,z,rumbo,q.y)&&despejado(x,z,rumbo))return true
     c=previo
    }
   }
   return false
  }
  if(!prueba([2.1,2.5,-2.1,-2.5,3,-3])&&!prueba([0]))return false
  sincronizar();return true
 }
 // Coordenadas del coche: d a la derecha, f hacia delante
 const local=p=>{const s=Math.sin(c.rumbo),k=Math.cos(c.rumbo),dx=p.x-c.x,dz=p.z-c.z;return {d:-dx*k+dz*s,f:dx*s+dz*k}}
 const punto=(d,f)=>({x:c.x+Math.sin(c.rumbo)*f-Math.cos(c.rumbo)*d,z:c.z+Math.cos(c.rumbo)*f+Math.sin(c.rumbo)*d})
 function junto(p,margen=1){
  if(!c||Math.abs(p.y-c.y)>1.2)return false
  const {d,f}=local(p)
  return Math.hypot(Math.max(0,Math.abs(d)-COCHE.ancho/2),Math.max(0,Math.abs(f)-COCHE.largo/2))<=margen
 }
 // Sitio donde quedarse de pie al bajar: conductor, acompañante, detrás o delante
 function salida(){
  for(const [d,f] of [[-1.35,.25],[1.35,.25],[-1.35,-1.1],[1.35,-1.1],[0,-2.75],[0,2.75]]){
   const q=punto(d,f),y=suelo(q.x,q.z,c.y)
   // No desembarcar al otro lado de una valla aunque el destino esté libre.
   const dx=q.x-c.x,dz=q.z-c.z,l=Math.hypot(dx,dz)
   if(col.rayo?.(c.x,c.y+.65,c.z,dx/l,0,dz/l,l,true)<l)continue
   if(y!==null&&y>c.y-.55&&y>ORILLA&&libreDe(col,q.x,q.z,y,.27)&&!vida()?.estorbo?.(q.x,q.z,y,true))return {...q,y}
  }
  return null
 }
 function paso(mando,dt){const r=conducir(c,mando,dt,choca),avance=c.v*dt;sincronizar();dibujo.s+=avance;return r}
 return {aparcar,recuperar,junto,salida,choca,sincronizar,conducir:paso,local,punto,
  parar(){if(c){c.v=0;c.freno=c.atras=false;sincronizar()}},
  get estado(){return c},get dibujo(){return dibujo}}
}
