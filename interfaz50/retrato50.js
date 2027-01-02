// Retratos tomados por el propio motor: la cara del protagonista y de su familia es la misma que se ve en la calle.
// Se dibuja una sola vez por aspecto, justo antes de un fotograma normal, y se guarda en memoria.
import * as T from 'three'
import {persona45,datosDe} from '../salto/gente/persona45.js'
import {luzPersona,ilumina} from '../salto/interior/gente45.js'
import {minis45} from '../salto/juego/minis45.js'
import {enlace45} from '../salto/enlace45.js'
import {enlace41} from '../mise41/enlace.js'
const LADO=224
export function crearRetratos({wake}){
 const hechos=new Map(),pedidos=new Map(),listos=[],antes=[]
 let S=null
 function escena(){
  if(S)return S
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(13.5,1,.05,20),L=luzPersona();L.U.i45K.value.set(-.55,.62,.75).normalize()
  const fondo=new T.Mesh(new T.PlaneGeometry(6,6),new T.ShaderMaterial({depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){float d=length(v-vec2(.52,.53));gl_FragColor=vec4(mix(vec3(.30,.38,.39),vec3(.09,.13,.15),smoothstep(.0,.11,d)),1.);}'}))
  scene.add(fondo);return S={scene,cam,L,fondo,s:{ad:new T.Vector3(.56,.56,.58),an:new T.Vector3(),bd:new T.Vector3(.24,.22,.2),bn:new T.Vector3()},uno:new T.Vector3(1,1,1),cero:new T.Vector3()}
 }
 /** Devuelve la imagen si ya existe; si no, la encarga y avisa con «luego». */
 function pide(datos,luego){
  const k=JSON.stringify(datos);if(hechos.has(k))return hechos.get(k)
  if(!enlace41.adelante){if(luego)antes.push([datos,luego]);return null}   // los cuerpos aún no están preparados: se pide en cuanto lo estén
  if(pedidos.has(k)){luego&&pedidos.get(k).push(luego);return null}
  pedidos.set(k,luego?[luego]:[])
  persona45(datos).then(p=>{listos.push({k,p});wake()}).catch(e=>{console.warn('Retrato:',e);pedidos.delete(k)})
  return null
 }
 /** Lo llama el motor antes de dibujar el fotograma. El fotograma normal tapa después este dibujo. */
 function dibuja(renderer){
  if(antes.length&&enlace41.adelante)for(const [d,f] of antes.splice(0)){const ya=pide(d,f);if(ya)f(ya)}
  const q=listos.shift();if(!q)return
  const {scene,cam,L,s,uno,cero,fondo}=escena(),{p,k}=q,g=p.grupo
  try{
   L.poner(p.malla);g.position.set(0,0,0);g.rotation.y=.16;p.marcha39quieto(.4);p.avanza(.4,false);scene.add(g);g.updateMatrixWorld(true)
   const c=p.huesos.head.getWorldPosition(new T.Vector3()),y=c.y+.075*g.scale.y
   cam.aspect=renderer.domElement.width/renderer.domElement.height;cam.position.set(.26,y+.03,2.15);cam.lookAt(c.x*.6,y,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();fondo.position.set(0,y,-1.4);fondo.lookAt(cam.position)
   ilumina(L,s,uno,cero)
   if(enlace45.post)enlace45.post.pintar(scene,cam,{exp:1.25,night:0,metros:3});else renderer.render(scene,cam)
   const o=renderer.domElement,h=Math.min(o.width,o.height),t=document.createElement('canvas');t.width=t.height=LADO;const x=t.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(o,(o.width-h)/2,(o.height-h)/2,h,h,0,0,LADO,LADO)
   const url=t.toDataURL('image/webp',.86);hechos.set(k,url);for(const f of pedidos.get(k)??[])f(url)
  }catch(e){console.warn('Retrato:',e)}finally{pedidos.delete(k);g.removeFromParent();p.destruye()}
  if(listos.length)wake()
 }
 /** El protagonista. Sin cambios de aspecto sirve la miniatura de la elección de personaje, que sale del mismo motor. */
 function protagonista(u,luego){
  const a=u?.aspecto45,propio=a&&Object.keys(a).some(k=>!['base','altura','complexion'].includes(k))
  const mini=minis45[a?.base??'p1']
  if(!propio)return mini
  return pide(datosDe(u),luego)??mini
 }
 return {pide,dibuja,protagonista,familiar:(m,luego)=>pide({talla:m.talla,cara:m.cara,ropa:m.ropa},luego),get pendiente(){return listos.length>0||antes.length>0&&!!enlace41.adelante}}
}
