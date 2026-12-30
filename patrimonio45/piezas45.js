// Monta el patrimonio en el museo: lee las piezas la primera vez, las ilumina con la sonda horneada y un foco de sala, y solo dibuja las que se pueden ver.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import * as bin from './museo/piezas45.bin.js'
import {ANCLAS,ALMACEN,FIJOS,SALA_DE,VE} from './colocacion45.mjs'
import {PIEZAS,lugarDe,reserva} from './registro.mjs'
import {HITOS} from './historia45.mjs'
import {luzPersona} from '../salto/interior/gente45.js'
let abierto
const modelos=new Map()
const abrir=()=>abierto??=(async()=>{await MeshoptDecoder.ready;const b=await bin.leer(),n=new DataView(b.buffer,b.byteOffset).getUint32(0,true);return {b,n,cab:JSON.parse(new TextDecoder().decode(b.subarray(4,4+n))),l:new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)}})().catch(e=>{abierto=null;throw e})
const cede=()=>new Promise(r=>setTimeout(r,0))
/** Lee las piezas de una en una, cediendo el paso entre ellas: así no hay parones al acercarse al museo. */
export async function prepararPiezas(){
 const {b,n,cab,l}=await abrir();for(const k in cab)if(!modelos.has(k)){const [o,t]=cab[k].p,g=(await l.parseAsync(b.slice(4+n+o,4+n+o+t).buffer,'')).scene;g.traverse(m=>{if(m.isMesh){m.material.envMapIntensity=1;for(const c of ['map','normalMap'])if(m.material[c])m.material[c].anisotropy=6}});modelos.set(k,g);await cede()}
 return cab
}
const rotulo=(w,h,pinta)=>{const c=document.createElement('canvas');c.width=w;c.height=h;pinta(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=6;return t}
function parrafo(x,t,cx,y,an,alto){let l='',n=y;for(const p of t.split(' ')){if(x.measureText(l+p).width>an&&l){x.fillText(l.trim(),cx,n);n+=alto;l=''}l+=p+' '}x.fillText(l.trim(),cx,n);return n+alto}
export function piezas45({scene,M,estado,mundo,sondea,nueva}){
 const grupo=new T.Group();grupo.name='Patrimonio45';scene.add(grupo);const L=[],sueltos=[],v=new T.Vector3(),frus=new T.Frustum(),mat=new T.Matrix4();const tareas=[];let ultimo=null,clave='',pmrem=null,vivo=true
 const env=M.entornos45??=new Map()
 function pon(k,a,id){
  const base=modelos.get(k);if(!base)return;const g=new T.Group(),m=base.clone(true),luz=luzPersona();g.position.set(a.x,a.z,-a.y);g.rotation.y=a.g*Math.PI/180
  if(k==='corona-clemencia')m.position.y=.101;if(['capirote','medalla','escudo','hachon'].includes(k)){const c=new T.Box3().setFromObject(base);c.getCenter(v);m.position.set(-v.x,-c.min.y,-v.z);if(a.tumba){m.position.set(-v.x,-v.y,-v.z);g.rotation.set(-.35,.6,.9);g.position.y=a.z+.14}}
  g.add(m);luz.poner(m);grupo.add(g);g.updateMatrixWorld(true);const c=new T.Box3().setFromObject(g),e=c.getBoundingSphere(new T.Sphere()),s=nueva();sondea(M,Math.min(M.plano.ancho-.5,Math.max(.5,a.x+Math.sin(g.rotation.y)*1.2)),Math.min(-.5,Math.max(-M.plano.fondo+.5,-a.y+Math.cos(g.rotation.y)*1.2)),0,s)
  // Foco de sala: alto y por delante de la pieza, algo a un lado, como los carriles del techo
  luz.U.i45K.value.set(Math.sin(g.rotation.y)*.62+Math.cos(g.rotation.y)*.30,.72,Math.cos(g.rotation.y)*.62-Math.sin(g.rotation.y)*.30).normalize()
  if(/^cortejo/.test(k))luz.U.i45K.value.y*=.55,luz.U.i45K.value.normalize()          // rostros: luz más baja, sin sombras duras en los ojos
  // Tejidos y madera, sin brillo de foco: si no, el negro del hábito se ve gris. El metal lo da el reflejo de la sala
  luz.U.i45S.value=.16;for(const q of luz.copia.values()){q.userData.env0=q.metalness>.4?({'corona-clemencia':2.6,'trono-clemencia':1.7,farol:1.5}[k]??1.15):q.roughness<.35?.55:.16;if(/encaje/i.test(q.name)){q.roughness=1;q.userData.env0=0;q.transparent=true;q.alphaTest=.03;q.depthWrite=false;q.side=T.DoubleSide;q.alphaToCoverage=false}}
  if(k==='corona-clemencia'){const n=new T.Mesh(new T.CylinderGeometry(.085,.11,.21,40),new T.MeshStandardMaterial({color:0x14090a,roughness:.9,name:'Soporte_Terciopelo'}));n.position.y=-.105;g.add(n);luz.poner(n)}
  L.push({k,id,a,g,luz,s,e,sala:a.sala})
 }
 function coloca(){                                          // solo se rehace si algo ha cambiado de sitio
  const s=estado(),lug=PIEZAS.map(p=>[p,lugarDe(s,mundo,p.id)]),r=reserva(mundo),c=JSON.stringify([lug.map(q=>q[1]),r]);if(c===clave)return;clave=c
  // Solo se quita y se pone lo que ha cambiado: al mover una pieza, las demás no parpadean
  const quiero=[];for(const [p,l] of lug){const k=p.modelo??p.id;if(!modelos.has(k))continue;if(l==='museo'&&ANCLAS[p.ancla])quiero.push([k,ANCLAS[p.ancla],p.id]);else if(l==='almacen'&&ALMACEN[p.id])quiero.push([k,ALMACEN[p.id],p.id])}for(const f of FIJOS)if(modelos.has(f.m))quiero.push([f.m,f])
  for(let i=L.length;i--;){const q=L[i];if(!quiero.some(w=>w[1]===q.a)){q.luz.libera();q.g.removeFromParent();L.splice(i,1)}}
  tareas.length=0;for(const w of quiero)if(!L.some(q=>q.a===w[1]))tareas.push(w)
  marco(r)
 }
 // Reserva del trono antiguo: contorno de latón en el suelo y su medida. Vacía a propósito
 let cerco=null
 function marco({largo,ancho}){
  if(cerco){cerco.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});cerco.removeFromParent()}cerco=new T.Group();const a=ANCLAS.reserva,la=new T.MeshBasicMaterial({color:0x5a4420}),lin=(w,d,x,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,.006,d),la);m.position.set(x,.004,z);cerco.add(m)}
  for(const q of [-1,1]){lin(largo,.035,0,q*ancho/2);lin(.035,ancho,q*largo/2,0);for(const e of [-1,1]){lin(.42,.035,q*(largo/2-.42),e*(ancho/2-.14));lin(.035,.32,q*(largo/2-.14),e*(ancho/2-.32))}}
  const n=(x,d=2)=>x.toFixed(d).replace('.',','),t=rotulo(1024,300,(x,w)=>{x.textAlign='center';x.fillStyle='#b08d4e';x.font='600 74px Georgia,serif';x.fillText('TRONO ANTIGUO',w/2,92);x.fillStyle='#cfc6b4';x.font='400 46px Georgia,serif';x.fillText('Espacio reservado · '+n(largo,1)+' × '+n(ancho,1)+' m',w/2,172);x.fillStyle='#8f877a';x.font='400 34px system-ui,sans-serif';x.fillText('Medida ajustable, a la espera de documentación',w/2,232)}),m=new T.Mesh(new T.PlaneGeometry(2.6,.76),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,color:0xb8b8b8}));m.rotation.x=-Math.PI/2;m.position.set(0,.012,.1);cerco.add(m);cerco.position.set(a.x,0,-a.y);scene.add(cerco)
 }
 // Muro cronológico: de izquierda a derecha, mirando la pared
 HITOS.forEach((h,i)=>{const t=rotulo(840,860,(x,w)=>{x.textAlign='center';x.fillStyle='#c9a35c';x.font='600 168px Georgia,serif';x.fillText(h.a,w/2,190);x.fillStyle='#efe6d2';x.font='600 60px Georgia,serif';let y=parrafo(x,h.t,w/2,470,w-60,68);x.fillStyle='#cdc4b2';x.font='400 42px Georgia,serif';y=parrafo(x,h.d,w/2,y+16,w-70,54);x.fillStyle='#8e8676';x.font='italic 400 32px Georgia,serif';parrafo(x,'Fuente: '+h.f,w/2,Math.max(y+16,800),w-60,38)}),m=new T.Mesh(new T.PlaneGeometry(1.86,1.86*860/840),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,color:0xcccccc}));m.position.set(18.952,1.62,-(25.1-i*2.1));m.rotation.y=-Math.PI/2;m.name='Hito '+h.a;scene.add(m);sueltos.push(m)})
 /** Reflejos: el cubo de cada estancia se filtra una sola vez y se reutiliza. */
 function reflejo(renderer,s,cubo,momento){
  const k=s.id+momento;if(!env.has(k)){pmrem??=new T.PMREMGenerator(renderer);env.set(k,pmrem.fromCubemap(cubo.texture));if(env.size>10){const [a]=env.keys();env.get(a).dispose();env.delete(a)}}
  const t=env.get(k).texture;ultimo=t;for(const q of L){const suya=SALA_DE(q.a.x,q.a.y)===SALA_DE((s.x0+s.x1)/2,(s.y0+s.y1)/2);if(suya||!q.env){q.env=t;for(const m of q.luz.copia.values()){m.envMap=t;m.needsUpdate=!m.userData.env45;m.userData.env45=true}}}
 }
 const A=new T.Vector3(),B=new T.Vector3(),foco=new T.Vector3()
 function avanza(cam,p,dia,noche){
  coloca();for(let i=0;i<2&&tareas.length;i++){const k=L.length;pon(...tareas.shift());if(L.length>k&&ultimo){L[k].env=ultimo;for(const m of L[k].luz.copia.values()){m.envMap=ultimo;m.userData.env45=true}}}
  const yo=SALA_DE(p.x,-p.z),ve=VE[yo];mat.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);frus.setFromProjectionMatrix(mat);let n=0
  for(const q of L){
   const r=q.sala===yo||ve.includes(q.sala);q.g.visible=r&&frus.intersectsSphere(q.e);if(!q.g.visible)continue;n++
   A.copy(q.s.ad).multiply(dia).add(v.copy(q.s.an).multiply(noche));B.copy(q.s.bd).multiply(dia).add(v.copy(q.s.bn).multiply(noche));const U=q.luz.U;U.i45A.value.copy(A).multiplyScalar(.80).add(v.copy(B).multiplyScalar(.3));U.i45B.value.copy(B).multiplyScalar(.9).add(v.copy(A).multiplyScalar(.12))
   const f=q.k==='trono-clemencia'?.55:q.k==='corona-clemencia'?1.5:/^cortejo/.test(q.k)?.62:q.sala==='tronos'?1.05:.85;U.i45C.value.copy(A).multiplyScalar(.45).add(foco.set(1,.84,.64).multiply(noche).multiplyScalar(f));const i=.32+.68*Math.min(1,noche.y);for(const m of q.luz.copia.values())m.envMapIntensity=i*(m.userData.env0??1)
  }
  return n
 }
 prepararPiezas().then(()=>{if(vivo)clave=''},e=>console.warn('Piezas del museo:',e));coloca()
 return {grupo,lista:L,avanza,reflejo,refresca(){clave=''},get listas(){return !tareas.length&&modelos.size>=16},
  /** Pieza única que hay a mano, para la acción de la tecla E. */
  cerca(p,max=2.6){let m=null,d=max;for(const q of L)if(q.id){const x=Math.max(0,Math.hypot(q.a.x-p.x,-q.a.y-p.z)-(q.sala==='tronos'?1.9:.2));if(x<d&&q.sala===SALA_DE(p.x,-p.z)){d=x;m=q}}return m?.id??null},
  destruir(){vivo=false;for(const q of L)q.luz.libera();grupo.removeFromParent();cerco?.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});cerco?.removeFromParent();for(const m of sueltos){m.material.map.dispose();m.material.dispose();m.geometry.dispose();m.removeFromParent()}pmrem?.dispose()}}
}
