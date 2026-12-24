// Cargador de referencia para three.js. No forma parte del juego: Astra puede usarlo, adaptarlo o ignorarlo.
// Solo dibuja y cambia luces. No decide fases, prioridades ni rutas.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
export const LUCES={rojo:[0xff1c14,0x3a0b0c],ambar:[0xffa412,0x3b2606],verde:[0x14ffa0,0x062e20]}
const leer=(url,abrir)=>abrir?abrir(url).then(b=>new GLTFLoader().parseAsync(b,'')):new GLTFLoader().loadAsync(url)
/** catalogo: infraestructura.json · base: carpeta infraestructura-viaria/ · abrir(url)→ArrayBuffer opcional (HTML sin servidor) */
export async function infraestructura({catalogo,base='',abrir,provisionales=false,mobiliarioExistente=false,espesorAcera=.198}){
 const raiz=new T.Group(),semaforos=new Map(),porId=new Map(),modelos=new Map();raiz.name='Infraestructura_viaria'
 const modelo=async n=>{if(!modelos.has(n))modelos.set(n,leer(`${base}glb/kit/${n}.glb`,abrir).then(g=>g.scene));return modelos.get(n)}
 // Marcas viales por cuadrícula
 const celdas=catalogo.cuadriculas.filter(c=>c.marcas).map(c=>c.celda)
 await Promise.all(celdas.map(async c=>{
  const g=(await leer(`${base}glb/marcas_${c}.glb`,abrir)).scene;g.name='Marcas_'+c
  g.traverse(o=>{if(!o.isMesh)return;o.receiveShadow=true;o.material.polygonOffset=true;o.material.polygonOffsetFactor=-2;if(o.name.startsWith('PROVISIONAL'))o.visible=provisionales})
  raiz.add(g)
 }))
 const poner=(o,q,alto=espesorAcera)=>{o.position.set(q.juego[0],q.apoyo??q.juego[1]+alto,q.juego[2]);o.rotation.y=q.giro??0;o.userData.catalogo=q;raiz.add(o);porId.set(q.id,o)}
 // Semáforos: cada cabeza tiene materiales propios, así se controla una a una
 for(const s of catalogo.semaforos)for(const c of s.cabezas){
  const o=(await modelo(c.modelo)).clone(true),luz={}
  o.traverse(m=>{const k=/^LUZ_(\w+)/.exec(m.name)?.[1].toLowerCase();if(m.name==='PULSADOR'&&!c.pulsador?.startsWith('sí'))m.visible=false;if(k&&m.isMesh){m.material=m.material.clone();luz[k]=m.material}})
  o.name=c.id;poner(o,c);semaforos.set(c.id,{objeto:o,luz,estado:null,cabeza:c})
 }
 // Mobiliario repetido: instancias por malla
 const grupos=new Map()
 for(const q of catalogo.mobiliario){
  if(q.certeza==='C'||q.ya_en_juego&&!mobiliarioExistente)continue
  const n=q.modelo==='CONTENEDOR'?'CONTENEDOR_'+q.color.toUpperCase():q.modelo
  grupos.set(n,[...(grupos.get(n)??[]),q])
 }
 for(const [n,l] of grupos){
  const g=await modelo(n),m=new T.Matrix4(),r=new T.Quaternion(),Y=new T.Vector3(0,1,0),U=new T.Vector3(1,1,1);g.updateMatrixWorld(true)
  g.traverse(o=>{
   if(!o.isMesh)return
   const I=new T.InstancedMesh(o.geometry,o.material,l.length);I.name=n+'_'+o.name;I.castShadow=I.receiveShadow=true
   l.forEach((q,i)=>{m.compose(new T.Vector3(q.juego[0],q.apoyo??q.juego[1]+espesorAcera,q.juego[2]),r.setFromAxisAngle(Y,q.giro??0),U);I.setMatrixAt(i,m.multiply(o.matrixWorld))})
   I.userData.catalogo=l;I.computeBoundingSphere();raiz.add(I)
  })
 }
 /** estado: rojo | ambar | verde | apagado. El parpadeo lo hace quien llama, alternando con «apagado». */
 function estado(id,valor){
  const s=semaforos.get(id);if(!s)throw Error('Semáforo desconocido: '+id)
  if(valor!=='apagado'&&!s.luz[valor])throw Error(`${id} no tiene luz ${valor}`)
  for(const k in s.luz){const on=k===valor,[e,a]=LUCES[k];s.luz[k].color.setHex(on?e:a);s.luz[k].emissive.setHex(on?e:0);s.luz[k].emissiveIntensity=on?2.2:0}
  s.estado=valor
 }
 for(const id of semaforos.keys())estado(id,'apagado')
 return {raiz,semaforos,porId,estado,modelo}
}
