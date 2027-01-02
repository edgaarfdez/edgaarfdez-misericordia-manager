// Motor gráfico 0.38: une cielo, sombras, texturas, mapas, clima y postproceso, y aplica los perfiles de calidad.
import * as T from 'three'
import {U,calidad} from './comun.js'
import {calidadLuz,equiparEscena,pintadas} from './global.js'
import {hornearTexturas,ruidoBase,texturasActuales} from './texturas.js'
import {cargarMapas,actualizarFaroles,totalFaroles,mapas} from './mapas.js'
import {crearCielo,estado} from './cielo.js'
import {crearPost} from './post.js'
import {enlace45} from '../salto/enlace45.js'
import {recompilar,atenuarSecciones} from './material.js'
import {hornearOndas,recompilarAgua} from './agua.js'
import {crearArbolado} from './arboles.js'
import {resolver} from './presets.mjs'
import {instalarFocos} from './focos.js'
import {ordenar} from '../fluido/orden.js'
import {crearRitmo} from './ritmo.mjs'
import {ambiente as ambiente50} from '../ambiente_estado.mjs'
// Invierno, primavera, verano y otoño: tinte moderado sobre el color de cada copa y pradera
const TINTE=[[.98,.86,.74],[1.02,1.08,.86],[.98,1.02,.90],[1.34,.92,.58]]
const FIJA=typeof location!=='undefined'&&location.hash.includes('captura') // capturas y pruebas: resolución constante
const MENU={fecha:new Date(Date.UTC(2027,2,25)),hora:18.6,nubes:.30,lluvia:0,clima:0,viento:.25}
export function motor(renderer,scene,{suelo}){
 renderer.shadowMap.type=T.BasicShadowMap // el filtrado de penumbra lo hace el material
 renderer.shadowMap.autoUpdate=false
 renderer.toneMapping=T.NoToneMapping
 const cerca=new T.DirectionalLight(),lejos=new T.DirectionalLight(),hemi=new T.HemisphereLight()
 for(const l of [cerca,lejos]){l.castShadow=true;l.shadow.autoUpdate=false;l.name='Sol';scene.add(l,l.target)}
 scene.add(hemi)
 ruidoBase();cargarMapas();hornearOndas(renderer);instalarFocos()
 const cielo=crearCielo(renderer,scene,cerca,lejos,hemi),post=enlace45.post=crearPost(renderer),arbolado=crearArbolado(scene)
 const lote={cerca:{x:1e9,z:0,h:0},lejos:{x:1e9,z:0,h:0}},dirS=new T.Vector3()
 let abierto=0,sucias=true,llegada=false,ultimaLlegada=-1e9,lejosPendiente=false,vacias=true,ultimaS=-1e9,ultimoEquipo=-1e9,hijos=0,ajustes=resolver('high')
 const b1=new T.Vector3(),b2=new T.Vector3(),arriba=new T.Vector3(0,1,0),centro=new T.Vector3()
 const ESPERA=400,RANGO=1000,ritmo=crearRitmo();let previo=0
 function encajar(l,mem,x,y,z,medio,tam){
  // Centro ajustado a la malla de téxeles: la sombra no tiembla al desplazar la cámara
  medio=Math.pow(1.18,Math.ceil(Math.log(medio)/Math.log(1.18)))
  const tex=2*medio/tam
  b1.crossVectors(arriba,dirS).normalize();b2.crossVectors(dirS,b1)
  centro.set(x,y,z);const u=Math.round(centro.dot(b1)/tex)*tex,v=Math.round(centro.dot(b2)/tex)*tex,w=centro.dot(dirS)
  l.target.position.set(0,0,0).addScaledVector(b1,u).addScaledVector(b2,v).addScaledVector(dirS,w)
  l.position.copy(l.target.position).addScaledVector(dirS,RANGO*.5)
  const c=l.shadow.camera;c.left=c.bottom=-medio;c.right=c.top=medio;c.near=1;c.far=RANGO;c.updateProjectionMatrix()
  l.shadow.normalBias=.012+tex*1.25;l.shadow.bias=-(.012+tex*.55)/RANGO
  l.shadow.needsUpdate=true;l.updateMatrixWorld();l.target.updateMatrixWorld()
  Object.assign(mem,{x,z,h:medio,tex})
 }
 // foco: centro visible; radio: semiancho cubierto; persp: la cascada próxima sigue a la cámara
 function sombras(ahora,{x,z,radio,persp,ojo}){
  if(!renderer.shadowMap.enabled)return
  const d=estado.dirLuz,giro=dirS.lengthSq()?dirS.angleTo(d):9
  const rc=persp?T.MathUtils.clamp(radio*.55,22,70):Math.min(radio*1.04,430),rl=persp?T.MathUtils.clamp(radio*3,190,420):Math.min(Math.max(radio*2.2,220),720)
  const [cx,cz]=persp?[ojo.x+(x-ojo.x)*.62,ojo.z+(z-ojo.z)*.62]:[x,z]
  const sol=giro>.0075&&ahora-ultimaS>(giro>.05?0:160),m=lote.cerca,q=lote.lejos
  const movC=Math.hypot(cx-m.x,cz-m.z)>m.h*.12||rc>m.h||rc<m.h*.55,movL=Math.hypot(x-q.x,z-q.z)>q.h*.2||rl>q.h*1.02||rl<q.h*.5
  // Caché: las manzanas que van llegando se agrupan y redibujan la sombra como mucho cada ESPERA ms
  if(llegada&&ahora-ultimaLlegada>=ESPERA){sucias=true;llegada=false;ultimaLlegada=ahora}
  if(!(sucias||sol||movC||movL||lejosPendiente))return
  if(sol||sucias){dirS.copy(d);ultimaS=ahora}
  // Las dos cascadas no se redibujan en el mismo fotograma: la lejana espera al siguiente (salvo con los mapas sin estrenar)
  const haceC=sucias||sol||movC,quiereL=sucias||sol||movL||lejosPendiente,haceL=quiereL&&(vacias||!haceC)
  lejosPendiente=quiereL&&!haceL
  const tam=calidad.sombras
  if(haceC)encajar(cerca,m,cx,suelo(cx,cz),cz,rc*1.12,cerca.shadow.mapSize.x)
  if(haceL)encajar(lejos,q,x,suelo(x,z),z,rl,lejos.shadow.mapSize.x)
  U.sombra38.value.set(RANGO-1,m.tex,q.tex,1);renderer.shadowMap.needsUpdate=true;sucias=false;vacias=false
 }
 // Sombra de personas y vehículos: mapa propio, pequeño, que se redibuja en cada fotograma
 const camM=new T.OrthographicCamera(),profundidad=new T.MeshBasicMaterial({colorWrite:false}),sesgo=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)
 let mapaM
 const CAPA=7
 function moviles(grupo,{x,z,radio}){
  const activo=renderer.shadowMap.enabled&&calidad.sombras>=2&&radio<110&&grupo&&estado.alt>-1
  U.pesoMovil38.value=activo?1-T.MathUtils.smoothstep(radio,80,110):0
  if(!activo)return
  const n=calidad.sombras>2?2048:1024
  if(mapaM?.width!==n){mapaM?.dispose();mapaM=new T.WebGLRenderTarget(n,n,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});mapaM.depthTexture=new T.DepthTexture(n,n,T.UnsignedIntType);U.sombraMovil38.value=mapaM.depthTexture}
  const r=Math.min(radio*1.05,75),y=suelo(x,z)
  Object.assign(camM,{left:-r,right:r,top:r,bottom:-r,near:1,far:RANGO});camM.position.set(x,y,z).addScaledVector(dirS,RANGO*.5);camM.lookAt(x,y,z);camM.updateProjectionMatrix();camM.updateMatrixWorld()
  U.matMovil38.value.copy(sesgo).multiply(camM.projectionMatrix).multiply(camM.matrixWorldInverse)
  const propias=[];grupo.traverse(o=>{if(o.userData.sombra48){if(o.visible){o.layers.enable(CAPA);propias.push([o,o.material]);o.material=o.userData.sombra48}return}if(o.isMesh&&!o.layers.isEnabled(CAPA)&&o.name!=='Contacto'&&!o.material.transparent)o.layers.enable(CAPA)})
  camM.layers.set(CAPA)
  const p=scene.overrideMaterial,bg=scene.background,env=scene.environment,su=renderer.shadowMap.needsUpdate,dest=renderer.getRenderTarget()
  scene.overrideMaterial=profundidad;scene.background=null;scene.environment=null;renderer.shadowMap.needsUpdate=false
  const w=U.sombraMovil38.value;U.sombraMovil38.value=null
  renderer.setRenderTarget(mapaM);renderer.clear();renderer.render(scene,camM)
  for(const [o,q] of propias)o.material=q
  U.sombraMovil38.value=w;renderer.setRenderTarget(dest);scene.overrideMaterial=p;scene.background=bg;scene.environment=env;renderer.shadowMap.needsUpdate=su
 }
 function ajustar(q,op={}){
  ajustes=resolver(q,op);Object.assign(calidad,ajustes.calidad);ritmo.reiniciar()
  calidadLuz.faroles=[1,2,3,4][calidad.nivel];calidadLuz.muestras=[4,4,10,18][calidad.sombras]||4
  renderer.shadowMap.enabled=calidad.sombras>0
  const tc=[0,1024,2048,4096][calidad.sombras],tl=[0,1024,2048,2048][calidad.sombras]
  for(const [l,n] of [[cerca,tc],[lejos,tl]])if(n&&(l.shadow.mapSize.x!==n||!l.shadow.map)){
   l.shadow.map?.depthTexture?.dispose();l.shadow.map?.dispose();l.shadow.mapSize.set(n,n)
   const m=l.shadow.map=new T.WebGLRenderTarget(n,n,{minFilter:T.NearestFilter,magFilter:T.NearestFilter}),z=m.depthTexture=new T.DepthTexture(n,n,T.UnsignedIntType)
   z.compareFunction=T.LessEqualCompare;z.minFilter=z.magFilter=T.LinearFilter;m.texture.name='Sol.shadowMap'
   U[l===cerca?'cascada1_38':'cascada2_38'].value=z
  }
  U.penumbra38.value=calidad.sombras>1?1:.6
  hornearTexturas(renderer,calidad.texturas)
  recompilar();recompilarAgua();arbolado.recompilar();scene.traverse(o=>{for(const m of [].concat(o.material??[]))if(m.userData?.g38&&!m.userData.territorio38&&m.defines?.GRAFICO38!=null){m.defines.FAROLES38=Math.min(2,calidadLuz.faroles);m.defines.MUESTRAS38=Math.min(8,calidadLuz.muestras);m.needsUpdate=true}})
  sucias=vacias=true
  return ajustes
 }
 // Se llama una vez por fotograma antes de dibujar
 function fotograma(ahora,dt,{j,min,menu,interior,reducido,x,z,radio,v,persp,ojo,rango,personas,interiorAbierto,seguido}){
  if(ajustes.adaptable&&!FIJA){ritmo.medir(ahora,ahora-previo,seguido);const e=String(ritmo.escala);if(renderer.domElement.dataset.escala!==e)renderer.domElement.dataset.escala=e}previo=ahora
  if(menu&&ambiente50.hora50&&MENU.hora!==ambiente50.hora50){MENU.hora=ambiente50.hora50;sucias=true}   // cada plano de la portada tiene su hora
  cielo.actualizar(menu||!j?MENU:j,menu?0:min??0,dt,reducido)
  // Lo recién llegado se prepara antes de dibujarse por primera vez: si no, cada persona compilaba dos juegos de programas (sin y con la luz de la villa)
  let censo=scene.children.length;for(const g of scene.children){censo+=g.children.length;if(g.name==='Exploracion41')for(const h of g.children)censo+=h.children.length}
  if(ahora-ultimoEquipo>600||censo!==hijos){equiparEscena(scene);ordenar(scene);ultimoEquipo=ahora;hijos=censo}
  if(actualizarFaroles(ahora))sucias=sucias||false
  const cambio=cielo.entorno(ahora),est=menu||!j?1:j.estacion??1
  U.estacion38.value.fromArray(TINTE[est]);U.vista38.value.z=reducido?0:1;arbolado.actualizar({estacion:est,v,ojo:persp?ojo:null})
  // Con el tejado retirado manda la luz de la capilla: exposición de interior, sin lluvia dentro
  abierto+=((interiorAbierto?1:0)-abierto)*(reducido?1:Math.min(1,dt*4));estado.exposicion+=(.98-estado.exposicion)*abierto*.86
  if(abierto>.01)atenuarSecciones(.62/estado.exposicion*(1-.62*estado.noche))
  const niebla=estado.bruma??0,pint=calidad.sombras>1?0:calidad.sombras?.45:1;for(const m of pintadas)if(m.opacity!==m.userData.opacidad*pint)m.opacity=m.userData.opacidad*pint
  U.vista38.value.set(persp?0:1,v,reducido?0:1,calidad.reflejos)
  U.bruma38.value.set((.00020+.00016*estado.nubes)*(persp?1:.45)+.0016*niebla*(persp?1:.6-.32*T.MathUtils.smoothstep(v,150,420)),persp?.010:.006+.010*niebla,-4,persp?0:Math.max(0,rango-radio*(.9-.7*niebla)))
  cielo.domo.visible=!!persp;scene.background=persp?null:U.horizonte38.value;scene.fog.near=0;scene.fog.far=1e9
  sombras(ahora,{x,z,radio,persp,ojo});moviles(personas,{x,z,radio})
  return cambio
 }
 // Precarga de programas (interior de la capilla): se compila con los mismos materiales y el mismo destino HDR que se usarán al dibujar
 const compilar=renderer.compile,ensayo=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType})
 renderer.compile=function(raiz,...a){equiparEscena(raiz);const d=renderer.getRenderTarget();renderer.setRenderTarget(ensayo);try{return compilar.call(renderer,raiz,...a)}finally{renderer.setRenderTarget(d)}}
 // 0.44: scene.userData.encuadre recorta a la vista los lotes instanciados (coches estacionados) justo antes de dibujar
 const pintar=(camera,metros)=>{scene.userData.encuadre?.(camera);return post.pintar(scene,camera,{escala:ajustes.adaptable&&!FIJA?ritmo.escala:1,exp:estado.exposicion*enlace45.ojo,night:estado.noche,metros})}
 return {cerca,lejos,hemi,estado,ajustar,fotograma,pintar,cielo,post,arbolado,get mapas(){return mapas},ensuciar(diferida){if(diferida)llegada=true;else sucias=true},get sombraPendiente(){return renderer.shadowMap.enabled&&(llegada||lejosPendiente)},get ajustes(){return ajustes},get escala(){return ritmo.escala},objetivo:ms=>ritmo.objetivo(ms),
  informe(){const t=texturasActuales();return {escala:ritmo.escala,texturas:t&&{lado:t.n,ms:Math.round(t.ms),MB:+(t.bytes/1048576).toFixed(1)},mapasMB:+(mapas.bytes/1048576).toFixed(1),postMB:+(post.bytes/1048576).toFixed(1),
   sombrasMB:+([cerca,lejos].reduce((s,l)=>s+(l.shadow.map?l.shadow.mapSize.x**2*8:0),0)/1048576).toFixed(1),faroles:totalFaroles(),arbolado:arbolado.total,calidad:{...calidad},estado:{...estado,dirLuz:estado.dirLuz?.toArray()}}}}
}
