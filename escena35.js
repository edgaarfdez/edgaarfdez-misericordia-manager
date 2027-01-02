// Instancias por forma, no por individuo. Las matrices están en coordenadas
// del mundo y el índice de selección se renueva en cada fotograma.
import * as T from 'three'
import {personaje35,vehiculo35} from './figuras35.js'
import {equipamiento35} from './mobiliario35.js'
import {asiento40} from './real/calzada40.js'
import {uv47,grada47,COTA_PUERTA47} from './mise41/plano47.mjs'
// 0.47: quien entra o sale de la casa del presidente sube sus escalones (solo dibujo)
const cota47=(n,p)=>{const y=p.y-asiento40(n,p.x,p.z);if(p.x<-26||p.x>-13||p.z<-1||p.z>7||p.y>2){n.__y47=undefined;return y}const [u,v]=uv47(p.x,p.z);if(u<3.4||u>8.2||v<-.3||v>2.7){n.__y47=undefined;return y}const m=grada47(p.x,p.z,COTA_PUERTA47,y),a=n.__y47??m;return n.__y47=a+(m-a)*.28}
import {enlace41} from './mise41/enlace.js'
import {enlace43} from './vehiculos43/enlace.js'
import {enlace46} from './acciones46/enlace46.js'

const unidad=new T.Vector3(1,1,1),vertical=new T.Vector3(0,1,0)
const pi=Math.PI
function mallaDeSecciones(filas,n){
 const vertices=[],indices=[]
 for(const [y,x,z,d=0] of filas)for(let k=0;k<n;k++){
  const a=2*pi*k/n
  vertices.push(x*Math.sin(a),y,d+z*Math.cos(a))
 }
 const fin=(filas.length-1)*n
 for(let b=0;b<fin;b+=n)for(let k=0;k<n;k++){
  let i=b+k,j=b+(k+1)%n
  indices.push(i,j,i+n,j,j+n,i+n)
 }
 for(let k=1;k<n-1;k++)indices.push(0,k+1,k,fin,fin+k,fin+k+1)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
// Coche con perfiles octogonales de capó, parabrisas y techo.
// Las caras planas independientes evitan interpolar las normales entre aristas.
function volumen(w,h,a,b){
 const fila=(y,x,u,v)=>[[-x+.075,y,u],[x-.075,y,u],[x,y,u+.047],[x,y,v-.047],[x-.075,y,v],[-x+.075,y,v],[-x,y,v-.047],[-x,y,u+.047]]
 const A=fila(-.5,w,-.5,.5),B=fila(.5,h,a,b),v=[]
 for(let i=0;i<8;i++){
  const j=(i+1)%8
  v.push(...A[i],...B[i],...A[j],...A[j],...B[i],...B[j])
 }
 for(let i=1;i<7;i++)v.push(...B[0],...B[i+1],...B[i],...A[0],...A[i],...A[i+1])
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals()
 return g
}

import {calidad as calidadGlobal} from './grafico/comun.js'
export const cuentaNiveles=[0,0,0,0]   // vecinos por nivel de detalle: cerca, medio, lejos y fuera de la vista
export function escena35(grupo,config={},suave=null){
 const llevar=suave?(a,f)=>suave.vehiculo(a,f):(a,f)=>f(a)
 // Vecino en su punto intermedio: el giro se sustituye solo mientras se dibuja
 const andar=(n,f)=>{if(!suave)return f(n.a.punto);const e=suave.persona(n),g=n.giro;n.giro=e.giro;try{return f(e.p)}finally{n.giro=g}}
 const opaco=new T.MeshLambertMaterial(),luz=new T.MeshBasicMaterial({toneMapped:false})
 const chapa=new T.MeshStandardMaterial({roughness:.36,metalness:.29})
 const vidrio=new T.MeshStandardMaterial({roughness:.23,metalness:.13})
 const tejido=new T.MeshStandardMaterial({roughness:.92})
 const acabado={torso:tejido,paraguas:tejido,chasis:chapa,techo:chapa,cabina:vidrio,cabinaAlta:vidrio}
 const contacto=new T.MeshBasicMaterial({color:0x171820,transparent:true,opacity:.27,depthWrite:false})
 // Las formas se crean al primer uso. Todas tienen dimensiones unitarias.
 const formas={
  caja:()=>new T.BoxGeometry(),faro:()=>new T.BoxGeometry(),
  sombra:()=>new T.CircleGeometry(.5,12).rotateX(-pi/2),
  torso:()=>mallaDeSecciones([[-.5,.45,.46],[-.34,.425,.43],[-.1,.38,.42],[.32,.5,.5],[.42,.49,.42],[.5,.22,.33]],9),
  cabeza:()=>mallaDeSecciones([[-.5,.24,.24,.18],[-.34,.42,.39,.09],[-.04,.49,.49,.04],[.27,.49,.5],[.44,.37,.38],[.5,.2,.24]],10),
  ovo:()=>new T.SphereGeometry(.5,8,6),
  tubo:()=>new T.CylinderGeometry(.50,.50,1,8),
  miembro:()=>new T.CylinderGeometry(.48,.39,1,7),
  rueda:()=>new T.CylinderGeometry(.5,.5,1,14).rotateZ(pi/2),
  aro:()=>new T.TorusGeometry(.458,.042,5,16).rotateY(pi/2),
  paraguas:()=>mallaDeSecciones([[0,.5,.5],[.55,.406,.406],[.89,.2,.2],[1,.01,.01]],12),
  chasis:()=>volumen(.49,.50,-.49,.47),
  cabina:()=>volumen(.50,.422,-.394,.28),
  cabinaAlta:()=>volumen(.50,.455,-.486,.30),
  techo:()=>volumen(.5,.452,-.48,.46)
 }
 const lotes=new Map(),activos=new Map(),visto=new WeakMap(),colores=new Map()
 const base=new T.Matrix4(),local=new T.Matrix4(),mundo=new T.Matrix4()
 const q=new T.Quaternion(),e=new T.Euler(),t=new T.Vector3(),s=new T.Vector3(),eje=new T.Vector3()
 const paleta=c=>{
  if(!colores.has(c))colores.set(c,new T.Color(c))
  return colores.get(c)
 }
 function crear(k,g,capacidad){
  const m=new T.InstancedMesh(g,k.startsWith('v43')?enlace43.flota.material(k):k==='faro'?luz:k==='sombra'?contacto:opaco,capacidad)
  m.name=k==='sombra'?'Contacto':'Cidade · '+k
  m.count=0;m.frustumCulled=false // filtrado por entidad antes de rellenar los lotes
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.userData.ids35=[]
  grupo.add(m);lotes.set(k,m);return m
 }
 let sujeto
 function emitir(k,c){
  let m=lotes.get(k)
  if(!m)m=crear(k,(formas[k]||enlace43.flota.formas[k])(),k.startsWith('v43')?8:32)
  else if(m.count===m.instanceMatrix.count){
   const viejo=m
   m=crear(k,m.geometry,2*m.count)
   m.count=viejo.count;m.instanceMatrix.array.set(viejo.instanceMatrix.array)
   if(viejo.instanceColor){
    m.setColorAt(0,paleta(0));m.instanceColor.setUsage(T.DynamicDrawUsage);m.instanceColor.array.set(viejo.instanceColor.array);m.userData.colorCambia=true
   }
   m.userData.ids35=viejo.userData.ids35
   grupo.remove(viejo);viejo.dispose()
  }
  const i=m.count++,o=i*16,A=m.instanceMatrix.array,B=base.elements,L=local.elements
  // base×local afín, directo al lote: sin objetos intermedios
  for(let q=0;q<16;q+=4){const x=L[q],y=L[q+1],z=L[q+2],w=q===12?1:0
   A[o+q]=B[0]*x+B[4]*y+B[8]*z+B[12]*w;A[o+q+1]=B[1]*x+B[5]*y+B[9]*z+B[13]*w;A[o+q+2]=B[2]*x+B[6]*y+B[10]*z+B[14]*w;A[o+q+3]=w}
  if(k!=='sombra'){
   const p=paleta(c)
   if(!m.instanceColor){m.setColorAt(i,p);m.instanceColor.setUsage(T.DynamicDrawUsage);m.userData.colorCambia=true}
   const C=m.instanceColor.array,j=i*3,r=Math.fround(p.r),g=Math.fround(p.g),b=Math.fround(p.b)
   if(C[j]!==r||C[j+1]!==g||C[j+2]!==b){
    C[j]=r;C[j+1]=g;C[j+2]=b;m.userData.colorCambia=true
   }
  }
  m.userData.ids35[i]=sujeto
 }
 const api={
  situar(n,x,y,z,giro,rx=0,rz=0,w=1,h=1,d=1){
   sujeto=n
   q.setFromEuler(e.set(rx,giro,rz,'YXZ'))
   y-=asiento40(n,x,z)   // 0.39: calzada a su cota real, 13,7 cm bajo la acera (solo dibujo)
   api.cota=y
   base.compose(t.set(x,y,z),q,w===1&&h===1&&d===1?unidad:s.set(w,h,d))
  },
  base,
  poner(k,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   if(rx||ry||rz)local.compose(t.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),s.set(w,h,d))
   else local.set(w,0,0,x,0,h,0,y,0,0,d,z,0,0,0,1)
   emitir(k,c)
  },
  unir(c,x,y,z,u,v,w,r,forma='miembro',margen=.012){
   eje.set(u-x,v-y,w-z)
   const l=eje.length()
   if(l<1e-5)return
   q.setFromUnitVectors(vertical,eje.multiplyScalar(-1/l))
   local.compose(t.set((x+u)/2,(y+v)/2,(z+w)/2),q,s.set(r,l+margen,r))
   emitir(forma,c)
  }
 }
 let gente48=null,muerta=false
 const dobles46=new WeakMap();let dobles46n=0
 function exponer(a,p){
  let dato=visto.get(a)
  if(!dato){dato={modelo:{root:{position:p}},anim:{}};visto.set(a,dato)}
  dato.modelo.root.position=p
  activos.set(a,dato)
  return dato.anim
 }
 function dibujar(j,visitas,gente,coches,dt,visible,cam,reloj,level=1,convocados){
  for(const m of lotes.values())m.count=0
  chapa.roughness=.38-.115*j.lluvia
  tejido.roughness=.92-.09*j.lluvia
  vidrio.emissive.setRGB(.016*j.luz,.033*j.luz,.045*j.luz)
  activos.clear()
  const detalleP=Number(config.detalle35)||45,detalleV=Number(config.vehiculos35)||70
  const lejos=cam.v>(Number(config.distancia35)||260)
  const calidad=[.73,.91,1,1.22][calidadGlobal.lejanos??level]||1
  cuentaNiveles.fill(0)
  const lod=(p,d)=>lejos?2:cam.v<d*calidad&&Math.abs(p.x-cam.x)+Math.abs(p.z-cam.z)<2.6*d?0:1
  enlace43.x=cam.x;enlace43.z=cam.z;enlace43.cerca=cam.v<20?18:0   // mallas completas solo a pie y muy cerca
  if(enlace41.adelante&&!gente48){gente48='pide';import('./mise41/avatar/humanos.js').then(m=>m.crearGente(grupo,{temperatura:()=>enlace41.temperatura})).then(g=>{if(muerta){g.destruye();return}gente48=enlace41.gente=g},e=>console.warn('Gente:',e))}
  enlace41.temperatura=j.temp??17
  const h41=enlace41.gente,cm=enlace41.camara;h41?.abrir()   // 0.48: todos con cuerpo, a pie y en la vista de gestión; el dibujo ligero solo cubre la carga
  if(h41)for(const [n,p,giro,v] of enlace41.extra)h41.emitir(n,p,giro,v,dt)
  enlace41.extra.length=0
  // Viajeros de la línea y conductores a pie: mismo cuerpo que los vecinos. Se dibuja un doble para no apuntar nada en lo que se guarda.
  const cerca46=(n,p)=>{
   if(!h41)return false
   let d=dobles46.get(n);if(!d)dobles46.set(n,d={id:70001+dobles46n++*37,nombre:''});d.edad=n.edad??38
   if(!h41.emitir(d,{x:p.x,y:p.y-asiento40(n,p.x,p.z),z:p.z},n.giro||0,Math.max(0,n.v||0),dt))return false
   exponer(n,p);return true
  }
  const vecino=n=>p=>{
   if(!visible(p,2)){cuentaNiveles[3]++;return}
   if(h41&&(!n.interior||n.dentro==='cap')&&h41.emitir(n,{x:p.x,y:cota47(n,p),z:p.z},n.giro||0,Math.max(0,n.v||0),dt)){cuentaNiveles[0]++;exponer(n,p);return}
   const nl=lod(p,detalleP);cuentaNiveles[nl]++
   personaje35(api,n,p,j,dt,reloj,nl,exponer(n,p))
  }
  for(const n of gente.gente){if(convocados?.has(n.id)||enlace46.ausentes.has(n.id)||n.dentro&&!n.interior)cuentaNiveles[3]++;else andar(n,vecino(n))}
  if(gente.bus){
   const {bus,viajeros}=gente.bus
   if(visible(bus.p,5))llevar(bus,b=>vehiculo35(api,b,j,reloj,lod(b.p,detalleV),exponer(b,b.p)))
   for(const n of viajeros)if(!n.dentro&&visible(n.a.punto,2)&&!cerca46(n,n.a.punto))personaje35(api,n,n.a.punto,j,dt,reloj,lod(n.a.punto,detalleP),exponer(n,n.a.punto))
  }
  for(const a of gente.estacion||[]){
   if(visible(a.p,3))llevar(a,b=>vehiculo35(api,b,j,reloj,lod(b.p,detalleV),exponer(b,b.p)))
   const n=a.peaton
   if(a.pie>.18&&visible(n.a.punto,2))andar(n,p=>{if(!cerca46(n,p))personaje35(api,n,p,j,dt,reloj,lod(p,detalleP),exponer(n,p))})
  }
  for(const a of coches){
   if(!visible(a.p,3))continue
   llevar(a,b=>vehiculo35(api,b,j,reloj,lod(b.p,detalleV),exponer(b,b.p)))
  }
  if(h41){   // alto en píxeles de una persona: decide el nivel de detalle igual en las dos cámaras
   const ca=cm?.camara,alto=(cm?.alto||900)*1.7;let t
   if(ca?.isOrthographicCamera){const k=alto/((ca.top-ca.bottom)/ca.zoom);t=()=>k}else if(ca){const o=ca.matrixWorld.elements,k=alto/(2*Math.tan(ca.fov*Math.PI/360));t=(x,y,z)=>k/Math.max(.5,Math.hypot(x-o[12],y+1-o[13],z-o[14]))}
   h41.cerrar(dt,t,[1.7,1.3,1,.85][calidadGlobal.nivel??2]||1)
  }
  if(!lejos)equipamiento35(api,gente.asientos,visitas.puertas,visible,cam.v<detalleV)
  for(const m of lotes.values()){
   const acabadoCerca=acabado[m.name.slice('Cidade · '.length)]
   if(acabadoCerca)m.material=level>0&&!lejos?acabadoCerca:opaco
   m.visible=!!m.count
   m.userData.ids35.length=m.count
   if(!m.count)continue
   // El movimiento cambia matrices, pero no siempre los colores del lote.
   for(const a of [m.instanceMatrix,m.instanceColor])if(a){
    if(a===m.instanceColor&&!m.userData.colorCambia)continue
    a.clearUpdateRanges();a.addUpdateRange(0,m.count*a.itemSize);a.needsUpdate=true
   }
   m.userData.colorCambia=false
   // Los lotes se desplazan, su esfera anterior invalidaría la selección por rayo.
   m.boundingSphere=null
  }
 }
 function destruir(){
  muerta=true;if(gente48?.destruye){gente48.destruye();if(enlace41.gente===gente48)enlace41.gente=null}
  for(const m of lotes.values()){
   grupo.remove(m);m.dispose();m.geometry.dispose()
  }
  vidrio.dispose();tejido.dispose();chapa.dispose();opaco.dispose();luz.dispose();contacto.dispose()
  lotes.clear();activos.clear()
 }
 return {dibujar,activos,destruir,entidad:hit=>hit.gente48??hit.object.userData.ids35?.[hit.instanceId],toca:rayo=>gente48?.toca?.(rayo)}
}
