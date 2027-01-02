import {escenaViva} from './viva/escena.js'
import {diagnostico as panel38} from './diagnostico38.mjs'
import {M} from './fluido/medidor.js'
import {crearSuave} from './fluido/suave39.mjs'
import {vincular,convocatoria} from './hermandad37.mjs'
import {sentido} from './cruce3611.mjs'
import {vidaPersonal} from './vida3611.js'
import {pisadaSF} from "./accesoSF.mjs"
import {avanzar,recorrido,procesion,jornada} from './ciudad34.mjs'
import {calle} from './calle34.js'
import {tablero} from './tablero34.js'
import {ambiente} from './ambiente31.js'
import * as T from 'three'
import {validar,caminante,destinos,inicio} from './rutas32.mjs'
import datos from './pasos32.json'
import {suelo} from './altimetria'
import {enlazarAccesos} from './accesosAstra2.mjs'
import {puntos41,lugar41} from './mise41/puntos.js'
import {escalinata} from './portales36.mjs'
import {vecinos} from './vecinos35.mjs'
import {circulacion35} from './trafico35.mjs'
import {crearPiloto45} from './salto/coche/piloto45.mjs'
import {escena35} from './escena35.js'
import {observatorio} from './observatorio35.js'
import {sirena35} from './sound.js'
import {persona} from './figuras33.mjs'
import {enlace41} from './mise41/enlace.js'
import {datosDe,PROTAGONISTAS} from './salto/gente/persona45.js'
import {aspecto48} from './humanidad48/persona48.js'
let red
export function paseo32({caja,city,scene,goal,wake,t,perfil,guardar,contacto,config,groups,estado,noticia,persistir,abrir,iluminar}){
 red??=validar(city.redPeatonal(),datos)
 const portalSF=escalinata(red,suelo)
 enlazarAccesos(red,puntos41,suelo,city.redPeatonal().bloqueo)
 const actor=caminante(red,perfil),grupo=new T.Group(),gente=vecinos(red,estado().ciudad.vecinos,config.densidad,city.redPeatonal().bloqueo,351993,caja),trafico=circulacion35(estado().ciudad.trafico35,config.traficoMeta,[],suelo,red)
 // Coche del presidente: circula solo entre los demás (salto/coche). Cede ante quien cruza y ante otros vehículos.
 const piloto45=crearPiloto45({trafico,guardado:estado().ciudad.piloto45,despejado(f){
  for(const n of gente.gente){if(n.dentro)continue;const q=n.a.punto;if(Math.abs(q.x-f.x)<1.5&&Math.abs(q.z-f.z)<1.5&&Math.abs(q.y-f.y)<2&&Math.hypot(q.x-f.x,q.z-f.z)<1.45)return false}
  if(!piloto45.g.pax&&!personal.u.mundo?.interior&&Math.hypot(actor.punto.x-f.x,actor.punto.z-f.z)<1.6)return false
  for(const a of trafico.autos)if(!a.propio&&a.p&&Math.hypot(a.p.x-f.x,a.p.z-f.z)<2.6)return false
  return true}})
 // Un lote dinámico para los portales del encuadre.
 vincular(estado(),gente.gente)
 const puertas=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),gente.viviendas.length*4)
 const pieza=new T.Object3D()
 let indice=0
 for(const {a,x,z,q,signo} of gente.viviendas){
  for(const [u,y,d,w,h,l,color] of [[0,1.08,.09,1.33,2.28,.21,0xc3b9a2],[0,1.03,.21,1.06,2.08,.075,0x56372b],[0,1.68,.255,.81,.45,.04,0x2d4149],[.36,.98,.29,.045,.34,.06,0xcaa565]]){
   pieza.position.set(x+u*Math.cos(a)-signo*d*Math.sin(a),q.y+y,z+u*Math.sin(a)+signo*d*Math.cos(a))
   pieza.rotation.y=-a;pieza.scale.set(w,h,l);pieza.updateMatrix()
   puertas.setMatrixAt(indice,pieza.matrix);puertas.setColorAt(indice++,new T.Color(color))
  }
 }
 grupo.add(puertas)
 const matrices=puertas.instanceMatrix.array.slice(),tintas=puertas.instanceColor.array.slice()
 puertas.frustumCulled=false
 const bisagra=new T.Matrix4(),giroPuerta=new T.Matrix4(),hoja=new T.Matrix4()
 function encuadrar(visible,delta){
  const usando=new Set(gente.gente.filter(n=>n.fase==='portal'||n.fase==='calle').map(n=>n.acceso??n.hogar))
  if(personal.u.puerta)usando.add(personal.u.hogar)
  let j=0,k=0
  for(const p of gente.viviendas){
   p.abierta=Math.min(1,Math.max(0,(p.abierta||0)+(usando.has(p.id)?1:-1)*delta*1.9))
   // 0.39: las fachadas ya tienen su portal. Esta hoja animada solo se dibuja mientras un vecino la abre.
   if(p.abierta&&visible({x:p.x,z:p.z,y:p.q.y+1},3)){
    puertas.instanceMatrix.array.set(matrices.subarray(k*64,k*64+64),j*64)
    puertas.instanceColor.array.set(tintas.subarray(k*12,k*12+12),j*12)
    if(p.abierta){
     const x=p.x-.53*Math.cos(p.a)-p.signo*.21*Math.sin(p.a)
     const z=p.z-.53*Math.sin(p.a)+p.signo*.21*Math.cos(p.a)
     bisagra.makeTranslation(x,0,z).multiply(giroPuerta.makeRotationY(p.signo*p.abierta*1.4))
     bisagra.multiply(giroPuerta.makeTranslation(-x,0,-z))
     for(let i=1;i<=3;i++)puertas.setMatrixAt(j*4+i,hoja.fromArray(matrices,k*64+i*16).premultiply(bisagra))
    }
    j++
   }
   k++
  }
  puertas.count=j*4
  for(const attr of [puertas.instanceMatrix,puertas.instanceColor]){
   attr.clearUpdateRanges()
   if(j)attr.addUpdateRange(0,j*4*attr.itemSize)
   attr.needsUpdate=true
  }
 }
 const suave=crearSuave(),visual=escena35(grupo,config,suave)
 const visor=observatorio({t,goal,wake,contacto,soltar:salir,trafico,gente,config})
 function restaurar(){
  const camara=estado().ciudad.camara
  localizar(-1,12.5,16)
  if(camara&&['x','y','z','v','a','elev'].every(k=>Number.isFinite(camara[k]))&&camara.v>0&&camara.v<=800)
    for(const k of ['x','y','z','v','a','elev'])goal[k]=camara[k]
  ultimo=0
 }
 // Saltar un trayecto en coche: pasa el mismo tiempo para el reloj, las personas y el tráfico
 function adelantar45(seg){const s=estado(),v=Math.max(1,s.ciudad.vel);for(let q=0;q<Math.min(seg,600);q+=.25){const j=avanzar(s,.25/v);personal.paso(.25,j,0,false);if(q%1===0)gente.paso(1,j,null,trafico.autos,config.densidad,{caja,transporte:null,muelle:trafico.parking.lista,vecinos:gente.gente,traficoMeta:config.traficoMeta})}persistir()}
 function instantanea(){
  const c=estado().ciudad
  personal.guardar();Object.assign(estado().presidente,actor.guardar())
  c.vecinos=gente.guardar()
  c.personal.destino=actor.cola.length?actor.destino:null
  c.trafico35=trafico.guardar();c.piloto45=piloto45.guardar()
  const {x,y,z,v,a,elev}=goal
  c.camara={x,y,z,v,a,elev}
 }
 const ruta=recorrido(red),vida=calle(grupo,ruta),viva=escenaViva(grupo,vida.modelo,goal,config)
 const ui=tablero({visor,t,estado,abrir,config,trafico,noticia,localizar,goal,wake,persistir})
 let velocidad=0,proximo=0,anteriorEtapa=-1
 let principal=persona(),modelo='',yo48=null,sello48=''
 const cuerpo=new T.Group()
 cuerpo.add(principal.root)
 function vestir(u){
  const k=[u.ropa,u.pelo].join()
  if(k===modelo)return
  cuerpo.remove(principal.root)
  principal=persona(u.ropa,u.pelo);cuerpo.add(principal.root);modelo=k;principal.root.visible=!libre41
 }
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
 opcion(t('San Francisco · puerta principal','San Francisco · porta principal'),puntos.length);puntos.push(portalSF)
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
 let previaSF=null
 function centrar(){
  const {x,y,z}=actor.punto
  // Vista desde el frente de la portada. Elevar el encuadre sobre los
  // tejados y dejar libre el espacio del panel inferior durante el paseo.
  const enSF=/^(atrio36:|sf:|calle:74109:605556$)/.test(actor.nodo.id)
  if(enSF&&!previaSF){
   previaSF={v:goal.v,a:goal.a,elev:goal.elev}
   Object.assign(goal,{v:17,a:-2.91,elev:1.28})
  }else if(!enSF&&previaSF){
   Object.assign(goal,previaSF);previaSF=null
  }
  const margen=enSF?goal.v*.17:0
  Object.assign(goal,{x:x+margen*Math.sin(goal.a),y:y+1,z:z+margen*Math.cos(goal.a)})
 }
 // 0.39 · vista en tercera persona (mise41/tercera.js): posición libre, vecinos próximos y estorbos
 let libre41=false,coche41=null   // coche41: el turismo propio (conducir/coche41.mjs)
 const tercera41={
  piloto45,coche41:()=>estado().ciudad.coche41,
  ponerCoche41(o){coche41=o;estado().ciudad.coche41={x:+o.p.x.toFixed(3),y:+o.p.y.toFixed(3),z:+o.p.z.toFixed(3),rumbo:+o.rumbo.toFixed(3)}},
  origen41(){
   const u=personal.u
   if(u.enCasa){u.mundo.interior='c'+u.hogar;u.fraccion=0;u.enCasa=false}
   const g=estado().ciudad.tercera41,p=actor.punto
   return g&&['x','y','z','giro'].every(k=>Number.isFinite(g[k]))&&Math.hypot(g.x-p.x,g.z-p.z)<9?{...g}:{x:p.x,y:p.y,z:p.z,giro}
  },
  situar41(p,a,v){giro=a;velocidad=v;actor.situar(p.x,p.y,p.z);estado().ciudad.tercera41={x:+p.x.toFixed(3),y:+p.y.toFixed(3),z:+p.z.toFixed(3),giro:+a.toFixed(3)}},
  ocultar41(si){libre41=si;if(si)salir();principal.root.visible=!si;aro.visible=marca.visible=!si;if(si)via.visible=false},
  cercanos(p,r){const o=[];for(const n of gente.gente){if(n.dentro)continue;const q=n.a.punto,d=Math.hypot(q.x-p.x,q.z-p.z);if(d<r&&Math.abs(q.y-p.y)<1.5)o.push([n,d])}return o.sort((a,b)=>a[1]-b[1])},
  // Empuje para no atravesar vehículos ni vecinos
  estorbo(x,z,y,sinMio){
   let ex=0,ez=0
   // En la capilla los vecinos comparten sitio con el presidente: tampoco se atraviesan
   if(z<9.8&&Math.abs(x)<4)for(const n of gente.gente){if(n.dentro!=='cap'||!n.interior)continue;const q=n.a.punto,d=Math.hypot(x-q.x,z-q.z)||.01;if(d<.46&&Math.abs(q.y-y)<1.2){ex+=(x-q.x)/d*(.46-d);ez+=(z-q.z)/d*(.46-d)}}
   for(const [n] of this.cercanos({x,z,y},.5)){const q=n.a.punto,d=Math.hypot(x-q.x,z-q.z)||.01;ex+=(x-q.x)/d*(.5-d);ez+=(z-q.z)/d*(.5-d)}
   for(const a of [...(config.trafico!==false?[...trafico.autos.filter(a=>!a.propio),...(trafico.parking?.lista||[])]:[]),...(coche41&&!sinMio?[coche41]:[])]){
    const p=a.p;if(!p||Math.abs(p.x-x)+Math.abs(p.z-z)>9||Math.abs(p.y-y)>2)continue
    const e=a.tipo==='autobús'?1.6:1.28,A=a.via?.en(a.s-e),B=a.via?.en(a.s+e),g=A&&B?Math.atan2(B.x-A.x,B.z-A.z):0,s=Math.sin(g),c=Math.cos(g),dx=x-p.x,dz=z-p.z,u=dx*c-dz*s,w=dx*s+dz*c,dos=/bicicleta|moto/.test(a.tipo||''),W=(a.tipo==='autobús'?2.05:dos?.6:1.75)/2+.27,L=(a.tipo==='autobús'?5.9:dos?1.8:4.1)/2+.27
    if(Math.abs(u)<W&&Math.abs(w)<L){const pu=W-Math.abs(u),pw=L-Math.abs(w);if(pu<pw){const k=Math.sign(u)||1;ex+=k*pu*c;ez-=k*pu*s}else{const k=Math.sign(w)||1;ex+=k*pw*s;ez+=k*pw*c}}
   }
   return ex||ez?{x:ex,z:ez}:null
  }
 }
 function traza(){
  via.geometry.dispose()
  via.visible=!!actor.cola.length
  via.geometry=new T.BufferGeometry().setFromPoints([actor.punto,...actor.cola].map(q=>new T.Vector3(q.x,q.y+.075,q.z)))
 }
 function ir(n){
  if(!personal.libre){noticia(t('Termina primero lo que estás haciendo','Remata primeiro o que estás a facer'));return}
  caja?.registrar('ruta jugador',0,n?.id??'sin destino',actor.punto)
  if(!n||!actor.ir(n.id)){
   caja?.registrar('sin ruta jugador',0,n?.id,actor.punto)
   aviso(t('Destino sin conexión segura','Destino sen conexión segura'),'bloqueado')
   return
  }
  if(actor.cola.length){
   // La ruta de gestión parte del umbral. No restaurar la sala al
   // volver a tercera persona después de desplazarse por el mapa.
   const c=estado().ciudad
   c.tercera41=null;c.alVolante=false
   personal.u.mundo.interior=personal.u.mundo.pos=null
  }
  traza();espera=0
  aviso(actor.cola.length?t('En camino','En camiño'):t('Destino alcanzado','Destino acadado'),actor.cola.length?'andando':'fin')
  wake()
 }
 function seleccionar(destino){
  visor.parar();ui.soltar();bar.hidden=false;siguiendo=true;fijar();previaSF=null
  Object.assign(goal,{v:10,elev:.71,a:-.42});centrar()
  if(destino!==undefined)ir(puntos[destino])
  else if(!actor.cola.length)aviso(t('Elige un destino','Escolle un destino'),'listo')
  wake()
 }
 function soltar(){visor.parar();ui.soltar();siguiendo=false;previaSF=null;fijar()}
 function salir(){bar.hidden=true;soltar();wake()}
 function guardarPos(){persistir()}
 select.onchange=()=>{if(select.value!=='')ir(puntos[+select.value]);select.value=''}
 follow.onclick=()=>{siguiendo=!siguiendo;fijar();if(siguiendo)centrar();wake()}
 speed.onclick=()=>{marcha=marcha===1?10:marcha===10?40:1;speed.textContent='×'+marcha}
 cancel.onclick=()=>{actor.cancelar();traza();guardarPos();aviso(t('Recorrido cancelado','Percorrido cancelado'),'parado');wake()}
 close.onclick=salir
 const personal=vidaPersonal({estado,actor,persistir,wake,noticia,gente,red})
 // Mandos de la interfaz (interfaz50/): caminar sin abrir la barra antigua, correr y seguir al protagonista con la cámara
 const mando50={actor,ir,
  parar(){if(!actor.cola.length)return;actor.cancelar();traza();guardarPos();aviso(t('Recorrido cancelado','Percorrido cancelado'),'parado');wake()},
  seguir(si){if(si){visor.parar();ui.soltar();previaSF=null;Object.assign(goal,{v:Math.min(goal.v,17)});centrar()}siguiendo=si;fijar();wake()},get siguiendo(){return siguiendo},
  correr(si){if(si!==carrera)correr.click()},get carrera(){return carrera}}
 if(personal.libre&&personal.u.destino&&red.nodos.has(personal.u.destino))ir(red.nodos.get(personal.u.destino))
 const activos=visual.activos,proy=new T.Vector3()
 const depurar=location.hash.includes('debug38')?panel38(red,gente,trafico,datos35,()=>{
  const s=estado()
  return {year:s.year,week:s.week,min:s.ciudad.min,clima:s.ciudad.clima,ensayo:s.ciudad.ensayo,
   actor:personal.u.enCasa?null:{punto:{...actor.punto}},trafico:config.trafico!==false,flota:config.traficoMeta,
   foco:{x:goal.x,z:goal.z},seguido:visor.sigue}
 }):null
 const peatonal38=[]
 const sinPresupuesto=typeof location==='undefined'||/captura|medir/.test(location.hash)
 let acumulado=0,coste=0,iteraciones=0
 function reanudar(){ultimo=0}
 document.addEventListener('visibilitychange',reanudar)
 function actualizar(ahora,cam,noche,level,camera){
  if(ultimo)caja?.pico(ahora-ultimo,ahora)
  const bruto=ultimo?Math.max(0,Math.min(3,(ahora-ultimo)/1000)):0
  ultimo=ahora
  const s=estado(),c=s.ciudad,dt=bruto*c.vel
  const propia=s.hermandad.salida
  const corte=viva.trafico(propia)
  let j=jornada(s),event=propia?null:procesion(s,j,ruta)

  const visible=(q,m=0)=>{
   proy.set(q.x,q.y+.8,q.z).project(camera)
   const k=camera.isOrthographicCamera?1:1/Math.max(1,Math.hypot(q.x-camera.position.x,q.z-camera.position.z)*.3) // margen en perspectiva según la distancia
   return Math.abs(proy.z)<=1&&Math.abs(proy.x)<1+(m+1)*(camera.isOrthographicCamera?1/camera.right:k)&&Math.abs(proy.y)<1+(m+1)*(camera.isOrthographicCamera?1/camera.top:k)
  }
  const acceso=actor.cola.length>0,traficoActivo=config.trafico!==false
  const coches=traficoActivo?trafico.autos:[]
  const limite=config.densidad
  const avisosAntes=s.hermandad.avisos.length
  const inicioPaso=performance.now()
  acumulado+=dt
  const pasos=Math.floor((acumulado+1e-8)/.05)
  acumulado-=pasos*.05
  let avanzo=false
  let ejecutados=0
  const vial={caja,foco:cam,seguido:visor.sigue,transporte:traficoActivo?trafico.servicioBus.bus:null,muelle:traficoActivo?trafico.parking.lista:null,culto:convocatoria(s),vecinos:gente.gente,traficoMeta:config.traficoMeta}
  // Presupuesto: si el equipo no llega, el reloj de la ciudad se retrasa un poco; no se acumula trabajo pendiente
  const limitePaso=bruto<.25?12:40
  for(let i=0;i<pasos&&c.vel;i++){
   if(i&&performance.now()-inicioPaso>limitePaso&&!sinPresupuesto){acumulado+=Math.min((pasos-i)*.05,.25);break}
   const h=.05;ejecutados++
   suave.antes(gente.gente,trafico.autos);suave.antes([],trafico.parking?.lista||[]);if(trafico.servicioBus?.bus)suave.antes(trafico.servicioBus.viajeros||[],[trafico.servicioBus.bus])
   j=avanzar(s,h/c.vel)
   event=propia?null:procesion(s,j,ruta)
   vial.evento=event?.activa?event:null
   vial.corte=corte.cierre||vial.evento?.corte;vial.cortejo=corte.puntos;vial.rutaViva=propia?.ruta;vial.luz=j.luzVial;vial.lluvia=j.lluvia;vial.festivo=j.festivo;vial.verano=j.verano
   personal.paso(h,j,velocidad,carrera)
   const enExterior=!personal.u.enCasa&&!personal.u.mundo?.interior&&!c.alVolante
   gente.paso(h,j,enExterior?actor:null,coches,limite,vial)
   peatonal38.length=0;if(enExterior)peatonal38.push(actor)
   for(const n of gente.gente)if(!n.dentro)peatonal38.push(n.a)
   // El coche propio también frena a los que circulan: morro, centro y cola
   if(coche41&&!piloto45.enCarril){const {p,rumbo}=coche41,s=Math.sin(rumbo),k=Math.cos(rumbo);for(const f of [-1.6,0,1.6])peatonal38.push({punto:{x:p.x+s*f,y:p.y,z:p.z+k*f}})}
   trafico.paso(h,j.hora,peatonal38,visible,traficoActivo,vial)
   if(!libre41)piloto45.paso(h)
   const q=actor.cola[0],p=actor.punto
   if(!q){velocidad=0;continue}
   giro=Math.atan2(q.x-p.x,q.z-p.z)
   if(sentido(actor.nodo.id,q.id)&&j.luzVial!=='peatones'){
    velocidad=0;continue
   }
   const bloqueado=coches.some(c=>{
    if(Math.abs(c.p.y-p.y)>1.9)return false
    const a=Math.sin(giro),b=Math.cos(giro),x=c.p.x-p.x,z=c.p.z-p.z
    return x*a+z*b>0&&x*a+z*b<3.12&&Math.abs(x*b-z*a)<1.25
   })
   if(bloqueado){velocidad=0;
    if((espera+=h)>4){
     const fin=actor.destino
     const previo=red.cerrado(q.id)
     let ok
     try{red.cerrar(q.id);ok=actor.ir(fin)}finally{red.cerrar(q.id,previo)}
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
  const etapa=event?.etapa??-1
  if(etapa!==anteriorEtapa){
   anteriorEtapa=etapa
   if(event)ui.anunciar(event)
   if(etapa===7&&c.ultimo!==j.d){
    const g=c.grupos[0];g.actos++;g.reputacion=Math.min(100,g.reputacion+2);c.ultimo=j.d
   }
  }

  if((j.luz<.31)!==noche)iluminar(j.luz<.31)
  ambiente.vegetacion=config.vegetacion35??1;ambiente.reflejos=config.reflejos35??1
  ambiente.vecinos=gente.gente;ambiente.objetivo=j;ambiente.min=c.min;ambiente.lluvia=j.lluvia>.01||ambiente.humedad>.04
  coste+=performance.now()-inicioPaso;iteraciones+=ejecutados
  if(avisosAntes!==s.hermandad.avisos.length){
   persistir();proximo=ahora+12000
   document.dispatchEvent(new CustomEvent('cofradia37',{detail:s.hermandad.avisos[0].texto}))
  }
  if(ahora>proximo&&dt){persistir();proximo=ahora+12000}
  suave.alfa=c.vel?acumulado/.05:1
  M.marca('simulacion')
  const visitasHoy=gente.visitas()
  cuerpo.visible=!personal.u.enCasa
  const pos=personal.posicion
  vestir(personal.u)
  cuerpo.position.copy(pos);cuerpo.position.y=pisadaSF(red.perfilSF,pos.x,pos.z)??pos.y;principal.animar(dt,personal.u.puerta?1:avanzo?velocidad:0,personal.u.puerta?personal.orientacion:giro,c.min,false,personal.u.tarea?.id==='charla')
  if(!libre41){   // 0.48: en la vista de gestión, el presidente es la misma persona que se maneja a pie
   const g48=enlace41.gente;if(g48){const u=personal.u,k=JSON.stringify(u.aspecto45??0);if(k!==sello48){sello48=k;yo48={id:990000,nombre:'',edad:45,ropa48:aspecto48(datosDe(u)??PROTAGONISTAS[0],g48.G.A.cara)}}yo48.social=u.tarea?.id==='charla';enlace41.extra.push([yo48,{x:pos.x,y:cuerpo.position.y,z:pos.z},u.puerta?personal.orientacion:giro,u.puerta?1:avanzo?velocidad:0])}
   principal.root.visible=!g48
  }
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
  if(siguiendo&&!libre41)centrar()
  vida.dibujar(j,visitasHoy,event?.activa?event:null,dt,visible,cam,c.min)
  ui.actualizar(j,event,visitasHoy,camera,cam,gente.gente,actor)
  encuadrar(visible,ejecutados*.05)
  gente.bus=traficoActivo?trafico.servicioBus:null
  gente.estacion=traficoActivo?trafico.parking.lista:[]
  visual.dibujar(j,visitasHoy,gente,coche41?[...coches.filter(a=>!a.propio),coche41]:coches,dt,visible,cam,c.min,level,viva.convocados(s))
  M.marca('personas')
  visor.actualizar(ahora)
  viva.actualizar(s,Math.min(bruto,.65),j,libre41)
  depurar?.dibujar(ahora)
  if(dt)sirena35(coches,cam)
  // Con gente a la vista se dibuja al ritmo de la pantalla (el límite de imágenes lo pone world.js); de muy lejos basta con ocho veces por segundo
  if(!libre41){if(cam.v>240){if(!timer)timer=setTimeout(()=>{timer=0;wake()},120)}else wake()}
 }
 let toque50=null   // último punto del mundo tocado sin entidad: lo usa el menú contextual
 function elegir(ray){
  toque50=null
  const visibles=[]
  scene.traverseVisible(o=>{if(o.isMesh&&o.name!=='Contacto'&&(!o.material.transparent||o.material.opacity>.45&&o.material.userData.base!=null))visibles.push(o)})
  let hit=ray.intersectObjects(visibles,false)[0];const q48=visual.toca(ray.ray);if(q48&&(!hit||q48.distance<hit.distance))hit={...q48,object:{userData:{}},gente48:q48.e.n}
  if(!hit)return false
  const entidad=visual.entidad(hit)
  if(entidad?.puerta35==='cap'){contacto('place');return true}
  if(entidad?.id===990000){contacto('presidente');return true}
  if(entidad&&!entidad.puerta35){
   if(!entidad.a&&!entidad.tipo){toque50={x:hit.point.x,y:suelo(hit.point.x,hit.point.z),z:hit.point.z};contacto('figurante',entidad);return true}   // figurantes de un acto: sin ficha propia
   visor.mostrar(entidad);return true
  }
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
  toque50={x:hit.point.x,y:hit.point.y,z:hit.point.z,objeto:hit.object.name||''}
  if(bar.hidden)return false
  const {x,y,z}=hit.point
  ir(hit.object.name==='Landro'?null:red.cerca(x,z,1.6,y,actor.nodo.grupo))
  return true
 }
 function destruir(){
  depurar?.fin()
  document.removeEventListener('visibilitychange',reanudar)
  viva.destruir();personal.destruir();visor.destruir();visual.destruir()
  removeEventListener('keydown',tecla);ui.destruir();clearTimeout(timer);bar.remove();scene.remove(grupo)
  for(const o of [aro,marca,via])o.geometry.dispose()
  puertas.material.dispose();puertas.geometry.dispose();puertas.dispose()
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
 function datos35(){
  return {linea:trafico.servicioBus?.guardar(),personal:personal.u,estacion:trafico.parking.plazas.map(p=>[p.id,p.estado,p.auto]),simMs:coste,pasos:iteraciones,seguido:visor.sigue,trafico:trafico.diagnostico,vecinos:gente.datos(),
   personas:gente.gente.map(n=>({id:n.id,estado:n.estado,nombre:n.nombre,edad:n.edad,ocupacion:n.ocupacion,plan:n.plan,destino:n.destino,grupo:n.grupo,social:!!n.social,dentro:n.dentro,corre:n.corre,sentado:n.sentado,p:n.a.punto})),
   vehiculos:trafico.autos.map(a=>({id:a.id,tipo:a.tipo,estado:a.estado,destino:a.destino,motivo:a.motivo,vel:a.v,urgente:a.urgente,p:a.p,s:a.s,i:a.i})),
   camara:{...goal}}
 }
 const datosFluido=()=>({renderizados:gente.gente.reduce((s,n)=>s+activos.has(n),0),vecinos:gente.gente.length,fuera:gente.gente.reduce((s,n)=>s+!n.dentro,0),vehiculosActivos:trafico.autos.length,vehiculos:trafico.autos.length+(trafico.parking?.lista?.length||0),cochesVistos:[...activos.keys()].filter(a=>a.via||a.tipo&&!a.rol).length})
 return {contexto:{estado,gente,red,trafico,persistir,noticia,adelantar45},grupo,personal,mando50,get toque50(){return toque50},suelo50:suelo,lugar50:lugar41,ui,datosFluido,...tercera41,visor,datos35,instantanea,restaurar,actualizar,elegir,destruir,soltar,seleccionar,salir,guardarPos,localizar,inspeccion,
  get enRuta(){return !!actor.cola.length},get id(){return perfil.id},
  get sitio(){return actor.nodo.id===inicio?'inicio':actor.nodo.celda},
  nombre(v){nombre.textContent=v||'Presidente'}}
}
