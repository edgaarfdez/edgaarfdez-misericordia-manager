import * as T from 'three'
import {validar,caminante,destinos} from './rutas32.mjs'
import datos from './pasos32.json'
let red
export function paseo32({city,scene,goal,wake,t,salir}){
 red??=validar(city.redPeatonal(),datos)
 const actor=caminante(red),grupo=new T.Group(),cuerpo=new T.Group()
 grupo.name='Prueba de movilidad';scene.add(grupo);grupo.add(cuerpo)
 function pieza(geo,color,x,y,z,lum=false){
  const mesh=new T.Mesh(geo,lum?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color}))
  cuerpo.add(mesh);mesh.position.set(x,y,z)
  return mesh
 }
 // Maniquí de 1,78 m. Su posición no forma parte del guardado de carrera.
 pieza(new T.SphereGeometry(.144,12,10),0xd6ac87,0,1.636,0)
 pieza(new T.CylinderGeometry(.206,.16,.68,10),0x782637,0,1.16,0)
 const piernas=[]
 for(const s of [-1,1]){
  pieza(new T.CapsuleGeometry(.064,.51,3,7),0x632438,s*.209,1.15,0)
  const p=pieza(new T.CylinderGeometry(.067,.081,.81,8),0x242632,s*.098,.425,0)
  piernas.push(p)
  pieza(new T.BoxGeometry(.145,.097,.238),0x292321,s*.098,.054,.03)
 }
 const aro=pieza(new T.TorusGeometry(.44,.035,6,36),0xffd382,0,.07,0,true)
 aro.rotation.x=Math.PI/2
 pieza(new T.ConeGeometry(.15,.26,6),0xffd382,0,2.1,0,true).rotation.x=Math.PI
 const via=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0x00ebd1}))
 grupo.add(via);via.visible=false
 const bar=document.createElement('section')
 bar.id='paseo32';bar.setAttribute('aria-label',t('Movilidad experimental','Mobilidade experimental'))
 document.body.append(bar)
 const crear=(tag,txt,id)=>{
  const o=document.createElement(tag);o.textContent=txt;o.dataset.id=id;bar.append(o);return o
 }
 crear('strong',t('Movilidad experimental','Mobilidade experimental'),'titulo32')
 const mensaje=crear('output','','estado32')
 mensaje.setAttribute('aria-live','polite')
 const select=crear('select','','destino32')
 select.setAttribute('aria-label',t('Destino peatonal','Destino peonil'))
 function opcion(name,id){const el=document.createElement('option');el.value=id;el.textContent=name;select.append(el)}
 opcion(t('Toca una senda o elige destino','Toca unha senda ou escolle destino'),'')
 const puntos=destinos.map(([name,x,z],i)=>{
  const n=red.cerca(x,z,3)
  opcion(name+(n?.grupo!==actor.nodo.grupo?t(' · sin paso',' · sen paso'):''),i)
  return n
 })
 let siguiendo=true,marcha=1,ultimo=0,fase=0
 const follow=crear('button','','seguir32'),speed=crear('button','×1','velocidad32'),cancel=crear('button',t('Cancelar','Cancelar'),'cancelar32'),close=crear('button',t('Salir','Saír'),'salir32')
 const aviso=(msg,estado)=>{mensaje.textContent=msg;bar.dataset.estado=estado}
 const fijar=()=>{
  follow.textContent=siguiendo?t('Soltar cámara','Soltar cámara'):t('Seguir','Seguir')
  follow.setAttribute('aria-pressed',String(siguiendo))
 }
 function centrar(){
  const {x,y,z}=actor.punto
  Object.assign(goal,{x,y:y+1,z})
 }
 function traza(){
  via.geometry.dispose()
  via.visible=!!actor.cola.length
  via.geometry=new T.BufferGeometry().setFromPoints([actor.punto,...actor.cola].map(q=>new T.Vector3(q.x,q.y+.075,q.z)))
 }
 function ir(n){
  if(!n||!actor.ir(n.id)){
   aviso(t('Destino sin conexión segura','Destino sen conexión segura'),'bloqueado')
   return
  }
  traza();ultimo=0
  aviso(actor.cola.length?t('En camino','En camiño'):t('Destino alcanzado','Destino acadado'),actor.cola.length?'andando':'fin')
  wake()
 }
 select.onchange=()=>{if(select.value!=='')ir(puntos[+select.value]);select.value=''}
 follow.onclick=()=>{siguiendo=!siguiendo;fijar();if(siguiendo)centrar();wake()}
 speed.onclick=()=>{marcha=marcha===1?10:marcha===10?40:1;speed.textContent='×'+marcha}
 cancel.onclick=()=>{actor.cancelar();traza();aviso(t('Recorrido cancelado','Percorrido cancelado'),'parado');wake()}
 close.onclick=salir
 function actualizar(ahora){
  const dt=ultimo?Math.min(.5,(ahora-ultimo)/1000):0
  ultimo=ahora
  const moviendo=actor.cola.length>0
  const pos=actor.avanzar(dt*1.42*marcha)
  cuerpo.position.copy(pos)
  bar.dataset.nodo=actor.nodo.id
  if(moviendo){
   if(actor.cola.length){
    const q=actor.cola[0]
    cuerpo.rotation.y=Math.atan2(q.x-pos.x,q.z-pos.z)
    fase+=dt*8
    for(const [i,p] of piernas.entries())p.rotation.x=(i?1:-1)*.12*Math.sin(fase)
    const attr=via.geometry.attributes.position,k=attr.count-1-actor.cola.length
    attr.setXYZ(k,pos.x,pos.y+.075,pos.z);attr.needsUpdate=true
    via.geometry.setDrawRange(k,actor.cola.length+1)
    wake()
   }else{
    via.visible=false
    aviso(t('Destino alcanzado','Destino acadado'),'fin')
   }
  }
  if(!actor.cola.length)for(const p of piernas)p.rotation.x=0
  if(siguiendo)centrar()
 }
 function elegir(ray){
  const hit=ray.intersectObjects(scene.children,true).find(h=>{
   for(let p=h.object;p;p=p.parent)if(!p.visible||p===grupo)return false
   return h.object.isMesh&&!h.object.material.transparent
  })
  if(!hit||hit.object.name==='Landro')return ir(null)
  const {x,y,z}=hit.point
  ir(red.cerca(x,z,1.6,y))
 }
 function destruir(){
  bar.remove();scene.remove(grupo)
  grupo.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
 }
 Object.assign(goal,{v:14,elev:.86,a:-.42});fijar();actualizar(0)
 aviso(t('En la Misericordia','Na Misericordia'),'listo');wake()
 return {actualizar,elegir,destruir,soltar(){siguiendo=false;fijar()}}
}
