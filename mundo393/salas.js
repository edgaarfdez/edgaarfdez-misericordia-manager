import {construirCasa,representacion} from './casa.js'
import {expositores,ubicacion,museo} from './museo.mjs'
import * as T from 'three'
import {estancia} from '../hogar3611.js'
import {persona} from '../figuras33.mjs'
import {limites,mover} from './lugares.mjs'
const materiales=new Map(),cubo=new T.BoxGeometry()
export function pieza(g,c,x,y,z,w,h,d){
 if(!materiales.has(c))materiales.set(c,new T.MeshStandardMaterial({color:c}))
 const o=new T.Mesh(cubo,materiales.get(c));o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o
}
// El útil acompaña a la mano durante la capa de consumo, también al andar.
export function consumibles(jugador){
 const mano=jugador.malla.getObjectByName('ancla_mano_r')||jugador.huesos.hand_r
 if(!mano)return ()=>{}
 const vaso=new T.Mesh(new T.CylinderGeometry(.036,.028,.115,16),new T.MeshStandardMaterial({color:0x9bdacb}))
 const pan=new T.Mesh(new T.CapsuleGeometry(.034,.12,4,10),new T.MeshStandardMaterial({color:0xd4974a}))
 mano.add(vaso,pan)
 vaso.visible=pan.visible=false
 return ()=>{
  vaso.visible=jugador.capas.some(c=>c.nombre==='beber_de_pie'&&c.w>.15)
  pan.visible=jugador.capas.some(c=>c.nombre==='comer_de_pie'&&c.w>.15)
 }
}
export function puerta(){
 const g=new T.Group(),hoja=new T.Group();g.add(hoja);hoja.position.x=-.57
 for(const x of [-.61,.61])pieza(g,0x483530,x,1.12,0,.1,2.24,.15)
 pieza(g,0x483530,0,2.24,0,1.32,.12,.15)
 pieza(hoja,0x693e2b,.57,1.09,0,1.14,2.18,.08)
 for(const y of [.5,1.56])pieza(hoja,y<1?0x885d40:0x466570,.57,y,.05,.92,.82,.04)
 pieza(hoja,0xecc17a,1,1,.1,.07,.29,.12)
 return {g,hoja}
}
function comercio(g,l){
 const color={cine:0x773444,estación:0x285069,farmacia:0x318479,panadería:0xa46639,restaurante:0x7d4237}[l.uso]||0x255457
 const caja=(...a)=>pieza(g,...a)
 for(let i=0;i<24;i++)caja(i%2?0xa57755:0xb98b62,0,-.06,-3.82+i*.34,9,.12,.336)
 caja(0xf4e4c9,0,1.85,-3.88,9,3.8,.15);caja(color,0,1.7,-3.75,6,3.4,.15)
 for(const x of [-4.42,4.42]){
  caja(0xebe0cb,x,1.8,0,.12,3.6,8)
  for(let i=-2;i<3;i++){caja(0x394751,x*.98,1.9,i*.98,.12,1.8,.96);caja(0x9fc1cc,x*.96,1.9,i*.98,.06,1.65,.85)}
 }
 caja(color,0,.52,-.22,4.12,1.04,.78);caja(0xffecc8,0,1.07,-.22,4.35,.1,.96)
 for(let i=-10;i<=10;i++)caja(0xac8056,i*.19,.48,.19,.05,.87,.04)
 caja(0x22292c,1.32,1.32,-.4,.57,.39,.09);caja(0x32353a,1.32,1.15,-.4,.14,.27,.15)
 for(const x of [-1.6,0,1.6]){
  caja(0x392e24,x,3.3,-.24,.025,1.25,.025);caja(0xe4b577,x,2.69,-.24,.54,.22,.54)
 }
 const c=document.createElement('canvas');c.width=1024;c.height=160
 const ctx=c.getContext('2d');ctx.fillStyle='#ffedcd';ctx.font='bold 76px Georgia';ctx.textAlign='center';ctx.fillText(l.nombre,512,108,990)
 const cartel=new T.Mesh(new T.PlaneGeometry(5.1,.8),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true}))
 cartel.position.set(0,2.48,-3.63);g.add(cartel)
 const ocio=['café','bar','restaurante','estación','cine','colegio','oficina'].includes(l.uso)
 for(const x of [-3,3]){
  if(ocio){
   caja(0x694839,x,.75,0,1.28,.11,1.3);caja(0x383538,x,.38,0,.16,.76,.16)
   for(const z of [-1,1]){
    caja(color,x,.47,z,.62,.14,.62);caja(color,x,.77,z*1.25,.62,.67,.12)
    for(const a of [-.24,.24])caja(0x412d22,x+a,.22,z,.07,.45,.48)
   }
  }else{
   for(let i=0;i<4;i++){
    caja(0x74452f,x,i*.5+.17,0,1.2,.09,2.55)
    for(let k=0;k<6;k++)caja([0xa34b36,0xe1b957,0x5c927a,0xede9cb][(k+i)%4],x,i*.5+.37,k*.39-.98,.94,.33,.31)
   }
  }
 }
 return cartel
}
export function sala(l,capilla,estado,censo=[],entorno={}){
 const museoActivo=l.uso==='museo', {modelo,partida,u,jornada}=entorno
 let refrescar
 const casa=['casa','privado'].includes(l.uso),cap=l.uso==='capilla',lim=limites(l.uso)
 const scene=casa?estancia(null,null,s=>s):new T.Scene()
 const cam=new T.PerspectiveCamera(65,1,.045,65),p=estado.pos??={x:lim.x||0,z:lim.inicio,yaw:0,giro:Math.PI}
 scene.background=new T.Color(0x342c28)
 let cartel
 if(cap){
  const fijo=capilla.fijo.clone(),paredes=capilla.muros.clone()
  paredes.position.set(0,0,0);paredes.updateMatrix();paredes.visible=true;fijo.visible=true
  scene.add(fijo,paredes)
  if(partida){
   const piezas=expositores.map(([id],i)=>{
    const g=representacion(id,modelo,pieza);g.position.set(i===0?-1.8:1.8,0,i===2?6.6:1.65);g.scale.setScalar(.68);scene.add(g);return [id,g]
   })
   refrescar=()=>{for(const [id,g] of piezas)g.visible=ubicacion(partida(),id)?.lugar==='capilla'}
  }
 }else if(museoActivo)refrescar=construirCasa(scene,pieza,modelo,partida,u,jornada,lim)
 else if(!casa)cartel=comercio(scene,l)
 else{
  pieza(scene,0x293334,.21,1.05,-.8,.59,.37,.03)
  pieza(scene,0x2d595b,.21,1.05,-.78,.53,.31,.012)
  pieza(scene,0x393336,.21,.845,-.53,.61,.035,.36)
 }
 const luz=new T.HemisphereLight(0xfff1de,0xd4b496,1.8),sol=new T.DirectionalLight(0xffe6c6,1.55)
 sol.position.set(3,6,5);scene.add(luz,sol)
 const salida=puerta();salida.g.position.set(lim.x||0,0,lim.fondo+.36);salida.g.rotation.y=Math.PI
 if(!cap)scene.add(salida.g)
 const gente=[]
 function poner(i,x,z){
  const a=persona(i);a.root.position.set(x,0,z);scene.add(a.root);gente.push(a)
 }
 if(!cap&&!casa&&!museoActivo){poner(3,.45,-1.23);poner(7,-1.65,1.15);poner(9,1.68,1.2)}
 // La ocupación de capilla y vivienda procede del censo persistente.
 // Reutilizar los modelos de interior por identidad mientras dure la visita.
 const visitas=new Map()
 const presentes=()=>censo.filter(n=>museoActivo?n.dentro==='visita'&&n.acceso===museo.id:cap?n.dentro==='cap':casa&&(
  n.dentro==='casa'&&'c'+n.hogar===l.id||n.dentro==='visita'&&'c'+n.acceso===l.id))
 function actualizarVisitas(dt){
  const lista=presentes()
  for(const [id,a] of visitas)if(!lista.some(n=>n.id===id)){
   scene.remove(a.root);visitas.delete(id)
  }
  for(const [i,n] of lista.entries()){
   let a=visitas.get(n.id)
   if(!a){a=persona(n.id);visitas.set(n.id,a);scene.add(a.root)}
   const k=n.sitio36??i
   if(museoActivo){
    const t=paso*.38+n.id
    if(n.personalMuseo)a.root.position.set(.4,0,2.38)
    else a.root.position.set((i%2?1:-1)*1.41,0,1.33*Math.sin(t))
   }else if(cap)a.root.position.set(k%2?.79:-.79,0,1.3+Math.floor(k/2)*.94)
   else a.root.position.set(-1.5+(i%4)*.85,0,.65-Math.floor(i/4)*2.12)
   a.animar(dt,0,cap?Math.PI:Math.atan2(p.x-a.root.position.x,p.z-a.root.position.z),paso,false,!cap&&paso%9<1)
  }
 }
 let paso=0
 function pintar(renderer,jugador,dt,aspect,j,abierto,apertura){
  const a=jugador.grupo,prev=a.parent,vis=a.visible,accion=estado.actividad?.id
  const antes=a.position.clone(),giro=a.rotation.y
  scene.add(a);a.visible=true;a.position.set(p.x,0,p.z);a.rotation.y=p.giro
  if(accion==='dormir'){a.position.set(-2.82,.81,-.83);a.rotation.y=0}
  if(accion==='sofá'){a.position.set(.33,.1,1.52);a.rotation.y=Math.PI}
  if(accion==='silla'){a.position.set(p.x<0?-3:3,0,p.z<0?-1:1);a.rotation.y=p.z<0?0:Math.PI}
  salida.hoja.rotation.y=-apertura*1.4
  luz.intensity=(casa?.3:1.55)+j.luz*.8+(abierto?.45:0)
  sol.intensity=.45+j.luz*1.1
  paso+=dt
  refrescar?.();if(cap||casa||museoActivo)actualizarVisitas(dt)
  for(const [i,n] of gente.entries()){
   const t=(j.min+i*6)%14,f=Math.max(0,Math.min(1,t/3,(14-t)/3))
   n.root.visible=abierto&&(!i||f>.02)
   if(i){n.root.position.set((i===1?-1:1)*1.58*f,0,3.68-2.59*f);if(f<1)salida.hoja.rotation.y=-1.38}
   n.animar(dt,i&&f<1?1.1:0,i&&t<11?Math.PI:0,paso,false,!i&&paso%9<1)
  }
  const s=Math.sin(p.yaw),c=Math.cos(p.yaw)
  if(!cap)salida.g.visible=c<0
  const tabique=museoActivo&&p.z< -3.8&&c>0?(-3.85-p.z)/c:3
  const d=museoActivo?Math.max(.35,Math.min(2.6,tabique,(4.68-Math.sign(s)*p.x)/Math.max(.01,Math.abs(s)),c<0?(7.6+p.z)/-c:3)):cap?Math.max(.38,Math.min(2.28,(7.86-p.z)/Math.max(.01,c),(3.1-Math.abs(p.x))/Math.max(.01,Math.abs(s)*1.1))):2.78
  cam.position.set(p.x+s*d,1.55+d*(cap?.16:.36),p.z+c*d)
  cam.lookAt(p.x-s*1.55,1.19,p.z-c*1.55)
  if(accion==='dormir'||accion==='sofá'||accion==='silla'){
   const v=a.position;cam.position.set(v.x*.55,2.4,v.z+2.55);cam.lookAt(v.x,.92,v.z)
  }
  cam.aspect=aspect;cam.updateProjectionMatrix()
  if(d<.58)a.visible=false
  try{renderer.render(scene,cam)}finally{prev.add(a);a.position.copy(antes);a.rotation.y=giro;a.visible=vis}
 }
 return {p,l,pintar,lim,presentes,mueve:(x,z)=>mover(p,lim,x,z),destruir(){
  if(cartel){cartel.material.map.dispose();cartel.material.dispose();cartel.geometry.dispose()}
  for(const a of visitas.values())scene.remove(a.root)
  if(casa)scene.traverse(o=>{if(o.isMesh&&!gente.length&&o.geometry!==cubo){o.geometry.dispose();o.material.dispose()}})
 }}
}
