import {avanzar,recorrido,procesion,jornada} from './ciudad34.mjs'
import {calle,visitas,vestuario,fundir} from './calle34.js'
import {tablero} from './tablero34.js'
import {ambiente} from './ambiente31.js'
import * as T from 'three'
import {validar,caminante,destinos,inicio} from './rutas32.mjs'
import datos from './pasos32.json'
import {poblacion,circulacion} from './movilidad33.mjs'
import {persona,turismo} from './figuras33.mjs'
let red
export function paseo32({city,scene,goal,wake,t,perfil,guardar,contacto,config,groups,estado,noticia,persistir,abrir,iluminar}){
 red??=validar(city.redPeatonal(),datos)
 const actor=caminante(red,perfil),grupo=new T.Group(),principal=persona(),gente=poblacion(red),trafico=circulacion()
 const ruta=recorrido(red),vida=calle(grupo,ruta)
 const ui=tablero({t,estado,abrir,config,trafico,noticia,localizar,goal,wake,persistir})
 let velocidad=0,proximo=0,anteriorEtapa=-1
 const cuerpo=principal.root
 grupo.name='Vida urbana';scene.add(grupo);grupo.add(cuerpo)
 const dorado=new T.MeshBasicMaterial({color:0xffd382})
 const aro=new T.Mesh(new T.TorusGeometry(.446,.026,6,40),dorado)
 aro.rotation.x=Math.PI/2;aro.position.y=.055;cuerpo.add(aro)
 const marca=new T.Mesh(new T.OctahedronGeometry(.124),dorado)
 marca.position.y=2.12;marca.scale.y=1.48;cuerpo.add(marca)
 const via=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xffd279}))
 grupo.add(via);via.visible=false
 const bar=document.createElement('section')
 bar.id='paseo32';bar.setAttribute('aria-label',t('Presidencia','Presidencia'))
 document.body.append(bar);bar.hidden=true
 const crear=(tag,txt,id)=>{
  const o=document.createElement(tag);o.textContent=txt;o.dataset.id=id;bar.append(o);return o
 }
 const nombre=crear('strong',perfil.nombre||t('Presidente','Presidente'),'titulo32')
 const mensaje=crear('output','','estado32')
 mensaje.setAttribute('aria-live','polite')
 const select=crear('select','','destino32')
 select.setAttribute('aria-label',t('Destino peatonal','Destino peonil'))
 function opcion(name,id){const el=document.createElement('option');el.value=id;el.textContent=name;select.append(el)}
 opcion(t('Toca una senda o elige destino','Toca unha senda ou escolle destino'),'')
 const puntos=destinos.map(([name,x,z],i)=>{
  const n=red.cerca(x,z,3)
  opcion((({0:t('Atrio de la capilla','Adro da capela'),2:t('Acceso al puente','Acceso á ponte'),8:t('Santa María · entorno','Santa María · contorna'),10:t('Porta do Valado · entorno','Porta do Valado · contorna')})[i]||name)+(n?.grupo!==actor.nodo.grupo?t(' · sin paso',' · sen paso'):''),i)
  return n
 })
 let siguiendo=false,marcha=1,ultimo=0,giro=-.45,ultimoGuardado=0,timer,espera=0
 const correr=crear('button',t('Correr','Correr'),'correr34')
 let carrera=false
 correr.onclick=()=>{carrera=!carrera;correr.textContent=carrera?t('Caminar','Camiñar'):'Correr';correr.setAttribute('aria-pressed',String(carrera))}
 function tecla(e){
  if(bar.hidden||document.body.classList.contains('home')||!document.querySelector('aside').hidden||e.target.matches('select,input,textarea'))return
  if(e.code==='Escape')salir()
  if(e.code==='KeyR'&&!e.repeat)correr.click()
  if(e.code==='Space'&&e.target===document.body){e.preventDefault();cancel.click()}
  if(e.code==='Enter'&&e.target===document.body)follow.click()
 }
 addEventListener('keydown',tecla)
 const follow=crear('button','','seguir32'),speed=crear('button','×1','velocidad32'),cancel=crear('button','Cancelar','cancelar32'),close=crear('button',t('Salir','Saír'),'salir32')
 const aviso=(msg,estado)=>{mensaje.textContent=msg;bar.dataset.estado=estado}
 const fijar=()=>{
  follow.textContent=siguiendo?t('Soltar cámara','Soltar cámara'):'Seguir'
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
  traza();espera=0
  aviso(actor.cola.length?t('En camino','En camiño'):t('Destino alcanzado','Destino acadado'),actor.cola.length?'andando':'fin')
  wake()
 }
 function seleccionar(destino){
  ui.soltar();bar.hidden=false;siguiendo=true;fijar();centrar()
  Object.assign(goal,{v:10,elev:.71,a:-.42})
  if(destino!==undefined)ir(puntos[destino])
  else if(!actor.cola.length)aviso(t('Elige un destino','Escolle un destino'),'listo')
  wake()
 }
 function soltar(){ui.soltar();siguiendo=false;fijar()}
 function salir(){bar.hidden=true;soltar();wake()}
 function guardarPos(){guardar(perfil.id,actor.guardar())}
 select.onchange=()=>{if(select.value!=='')ir(puntos[+select.value]);select.value=''}
 follow.onclick=()=>{siguiendo=!siguiendo;fijar();if(siguiendo)centrar();wake()}
 speed.onclick=()=>{marcha=marcha===1?10:marcha===10?40:1;speed.textContent='×'+marcha}
 cancel.onclick=()=>{actor.cancelar();traza();guardarPos();aviso(t('Recorrido cancelado','Percorrido cancelado'),'parado');wake()}
 close.onclick=salir
 const activos=new Map(),reserva=new Map(),vistos=new Set(),proy=new T.Vector3()
 function mostrar(a,k,crear){
  vistos.add(a)
  if(!activos.has(a)){
   const modelo=reserva.get(k)?.pop()||crear()
   activos.set(a,{modelo,k})
   grupo.add(modelo.root)
  }
  return activos.get(a).modelo
 }
 let anterior
 function actualizar(ahora,cam,noche,level,camera){
  const bruto=ultimo?Math.max(0,Math.min(.45,(ahora-ultimo)/1000)):0
  ultimo=ahora
  const s=estado(),c=s.ciudad,dt=bruto*c.vel,j=avanzar(s,bruto)
  const hora=j.hora,event=procesion(s,j,ruta),activo=event?.activa?event:null
  const visitasHoy=visitas(j,c.min)
  const etapa=event?.etapa??-1
  if(etapa!==anteriorEtapa){
   anteriorEtapa=etapa
   if(event)ui.anunciar(event)
   if(etapa===7&&c.ultimo!==j.d){
    const g=c.grupos[0];g.actos++;g.reputacion=Math.min(100,g.reputacion+2);c.ultimo=j.d
   }
  }
  if(ahora>proximo&&dt){persistir();proximo=ahora+12000}
  if((j.luz<.31)!==noche)iluminar(j.luz<.31)
  ambiente.objetivo=j;ambiente.min=c.min;ambiente.lluvia=j.lluvia>.01||ambiente.humedad>.04
  const vial={luz:j.luzVial,lluvia:j.lluvia,corte:activo?.corte,evento:activo,festivo:j.festivo,verano:j.verano}
  const visible=(q,m=0)=>{
   proy.set(q.x,q.y+.8,q.z).project(camera)
   return Math.abs(proy.x)<1+(m+1)/camera.right&&Math.abs(proy.y)<1+(m+1)/camera.top
  }
  const salto=anterior&&Math.hypot(anterior.x-cam.x,anterior.z-cam.z)>Math.max(28,cam.v*.7)
  anterior={x:cam.x,z:cam.z}
  const acceso=actor.cola.length>0,traficoActivo=config.trafico!==false
  const coches=traficoActivo?trafico.autos:[]
  const limite=Math.min([10,17,26,34][level],Number(config.densidad)||18)
  const pasos=Math.ceil(dt/.05)
  let avanzo=false
  for(let i=0;i<pasos;i++){
   const h=dt/pasos
   gente.paso(h,cam,hora,limite,visible,actor,coches,salto&&i===0,vial)
   trafico.paso(h,hora,[actor,...gente.gente.map(n=>n.a)],visible,traficoActivo,vial)
   const q=actor.cola[0],p=actor.punto
   if(!q){velocidad=0;continue}
   giro=Math.atan2(q.x-p.x,q.z-p.z)
   const bloqueado=coches.some(c=>{
    if(Math.abs(c.p.y-p.y)>1.9)return false
    const a=Math.sin(giro),b=Math.cos(giro),x=c.p.x-p.x,z=c.p.z-p.z
    return x*a+z*b>0&&x*a+z*b<3.12&&Math.abs(x*b-z*a)<1.25
   })
   if(bloqueado){velocidad=0;
    if((espera+=h)>4){
     const fin=actor.destino
     red.cerrar(q.id);const ok=actor.ir(fin);red.cerrar(q.id,false)
     if(!ok){actor.cancelar();aviso(t('Paso ocupado · elige destino','Paso ocupado · escolle destino'),'bloqueado')}
     traza();espera=0
    }
    continue
   }
   espera=0
   const meta=carrera?2.85:1.42
   velocidad=Math.min(meta,velocidad+h*4.8)
   actor.avanzar(h*velocidad*marcha);avanzo=true
  }
  const pos=actor.punto
  cuerpo.position.copy(pos);principal.animar(dt,avanzo?velocidad:0,giro,c.min)
  bar.dataset.nodo=actor.nodo.id
  if(acceso){
   if(actor.cola.length){
    const attr=via.geometry.attributes.position,k=attr.count-1-actor.cola.length
    attr.setXYZ(k,pos.x,pos.y+.075,pos.z);attr.needsUpdate=true
    via.geometry.setDrawRange(k,actor.cola.length+1)
   }else if(bar.dataset.estado!=='bloqueado'){
    via.visible=false;aviso(t('Destino alcanzado','Destino acadado'),'fin')
   }
   if(!actor.cola.length||ahora-ultimoGuardado>2500){guardarPos();ultimoGuardado=ahora}
  }
  if(siguiendo)centrar()
  vida.dibujar(j,visitasHoy,activo,dt,visible,cam,c.min)
  ui.actualizar(j,event,visitasHoy,camera,cam,gente.gente,actor)
  vistos.clear()
  for(const n of gente.gente){
   if(!visible(n.a.punto,2)||cam.v>240)continue
   const m=mostrar(n,'p'+n.aspecto,()=>persona(n.aspecto))
   m.root.position.copy(n.a.punto)
   m.animar(dt,n.v,n.giro,c.min,cam.v>47)
   m.ropa??=vestuario(m.root,n.aspecto);m.ropa(j)
  }
  for(const a of coches){
   if(!visible(a.p,3)||cam.v>350)continue
   const m=mostrar(a,'v'+a.color,()=>{
    const root=turismo(a.color)
    if(a.color===2)root.scale.set(.98,1.19,1.04)
    root.userData.fade=fundir(root);return {root}
   }).root
   m.userData.fade(a.i===2?1:Math.min(1,a.s/7,(a.via.largo-a.s)/7))
   const u=a.via.en(a.s-1.28),v=a.via.en(a.s+1.28)
   m.position.set(a.p.x,(u.y+v.y)/2+.012,a.p.z)
   m.rotation.set(-Math.atan2(v.y-u.y,Math.hypot(v.x-u.x,v.z-u.z)),Math.atan2(v.x-u.x,v.z-u.z),0,'YXZ')
  }
  for(const [a,{modelo,k}] of activos)if(!vistos.has(a)){
   grupo.remove(modelo.root);activos.delete(a)
   if(!reserva.has(k))reserva.set(k,[])
   reserva.get(k).push(modelo)
  }
  if(!timer)timer=setTimeout(()=>{timer=0;wake()},cam.v>240?280:level?32:55)
 }
 function elegir(ray){
  const visibles=[]
  scene.traverseVisible(o=>{if(o.isMesh&&o.name!=='Contacto'&&(!o.material.transparent||o.material.opacity>.45&&o.material.userData.base!=null))visibles.push(o)})
  const hit=ray.intersectObjects(visibles,false)[0]
  if(!hit)return false
  let root=hit.object
  while(root&&root!==scene){
   if(root.userData.visita){contacto('persona',root.userData.visita);return true}
   if(root===cuerpo){contacto('presidente');return true}
   if(root===groups.Sacristia){contacto('sacristia');return true}
   if(root===groups.Casa_Hermandad_y_ensayo){contacto('casa');return true}
   if([groups.cubierta,groups.base,groups.shell,groups.inside].includes(root)||root.name==='Capilla_Interior'){contacto('place');return true}
   for(const [n,{modelo}] of activos)if(root===modelo.root&&n.rol){contacto('persona',n);return true}
   root=root.parent
  }
  if(bar.hidden)return false
  const {x,y,z}=hit.point
  ir(hit.object.name==='Landro'?null:red.cerca(x,z,1.6,y,actor.nodo.grupo))
  return true
 }
 function destruir(){
  removeEventListener('keydown',tecla);ui.destruir();clearTimeout(timer);bar.remove();scene.remove(grupo)
  for(const o of [aro,marca,via])o.geometry.dispose()
  dorado.dispose();via.material.dispose()
 }
 function localizar(x,z,v=17,posterior=false){
  salir()
  Object.assign(goal,{x,z,v,y:posterior?4:1.55,elev:posterior?1.07:.74,a:posterior?2.89:-.57});wake()
 }
 // Coordenadas proyectadas para comprobar por puntero la interacción con objetos visibles.
 function inspeccion(camera){
  const dato=(o,tipo)=>{
   const p=o.position,uv=new T.Vector3(p.x,p.y+.97,p.z).project(camera)
   return {tipo,x:p.x,z:p.z,u:(uv.x+1)*innerWidth/2,v:(1-uv.y)*innerHeight/2}
  }
  return [dato(cuerpo,'presidente'),...[...activos].map(([n,m])=>dato(m.modelo.root,n.rol||'auto'))]
 }
 fijar();cuerpo.position.copy(actor.punto);wake()
 return {ui,actualizar,elegir,destruir,soltar,seleccionar,salir,guardarPos,localizar,inspeccion,
  get enRuta(){return !!actor.cola.length},get id(){return perfil.id},
  get sitio(){return actor.nodo.id===inicio?'inicio':actor.nodo.celda},
  nombre(v){nombre.textContent=v||'Presidente'}}
}
