// Personas completas (rostro con expresión + ropa) para el protagonista, la familia y los interiores. Paquete aparte: se lee cuando hace falta.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {Caminante,medirPaso} from '../../mise41/avatar/paso39.js'
import {Cara} from '../../mise41/avatar/cara.js'
import {prepararHumanos} from '../../mise41/avatar/humanos.js'
import {aligerar} from '../../mise41/avatar/aligerar.js'
import {porPasos} from '../../pasos39.mjs'
import {PROTAGONISTAS} from './reparto45.mjs'
import {comprimida46} from '../../texturas46/comprime46.js'
import * as paquete from './gente45.bin.js'
export {PROTAGONISTAS,ROSTROS,ROPAS} from './reparto45.mjs'
let abierto
const abrir=()=>abierto??=(async()=>{
 await MeshoptDecoder.ready;const b=await paquete.leer(),n=new DataView(b.buffer,b.byteOffset).getUint32(0,true),{ind,fichas}=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n))),l=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 const trozo=k=>{const [o,t]=ind[k];return b.slice(4+n+o,4+n+o+t)},comun={}
 for(const k in ind)if(k.startsWith('comun/')){const i=await createImageBitmap(new Blob([trozo(k)],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none'});comun[k.slice(6)]=i}
 return {ind,fichas,trozo,comun,l}
})().catch(e=>{abierto=null;throw e})
const escenas={}
const escena=k=>escenas[k]??=(async()=>{const P=await abrir(),g=(await P.l.parseAsync(P.trozo(k).buffer,'')).scene;g.traverse(o=>{if(o.isMesh)for(const c of ['map','normalMap','roughnessMap','metalnessMap']){const t=o.material[c];if(t&&P.comun[t.name]&&t.image!==P.comun[t.name]){t.image=P.comun[t.name];t.needsUpdate=true}}});await comprime(g);return g})()
// Color y pelo, a la cuarta parte de memoria. Los relieves se quedan como están. La media de luz se mide antes: el tinte la necesita.
const hechas=new Map()
async function comprime(g){const T0=new Set();g.traverse(o=>{if(o.isMesh&&o.material.map)T0.add(o.material.map)});await Promise.all([...T0].map(async t=>{const i=t.image;if(!(i instanceof ImageBitmap))return;if(!hechas.has(i))hechas.set(i,comprimida46(i,{repite:t.wrapS===T.RepeatWrapping}));const c=await hechas.get(i);if(!c)return;c.name=t.name;c.userData.media=media(i);g.traverse(o=>{if(o.isMesh&&o.material.map===t){o.material.map=c;o.material.needsUpdate=true}})}))}
const media=i=>{const c=document.createElement('canvas');c.width=c.height=24;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,24,24);const d=x.getImageData(0,0,24,24).data,k=new T.Color();let s=0;for(let j=0;j<d.length;j+=4){k.setRGB(d[j]/255,d[j+1]/255,d[j+2]/255,T.SRGBColorSpace);s+=.2126*k.r+.7152*k.g+.0722*k.b}return s/(d.length/4)}
const tallas={}
/** Clips de una talla: los de la biblioteca del juego más los de casa, coche y vida diaria. */
export function talla45(t){
 return tallas[t]??=(async()=>{
  const P=await abrir(),{B}=await prepararHumanos(),R=B.tallas[t]??={talla:t,modelos:{},clips:{},raices:{},fichas:{}}
  for(const k in P.ind)if(k.startsWith('anim/'+t+'/')){const g=await P.l.parseAsync(P.trozo(k).buffer,'');for(const a of g.animations){if(R.clips[a.name])continue;a.tracks=a.tracks.filter(q=>!/^Root\./.test(q.name));R.clips[a.name]=a;R.fichas[a.name]={...P.fichas[a.name],...P.fichas[a.name].tallas[t]}}}
  return R
 })()
}
const HUECO=/^(DIENTES|ENCIAS|LENGUA|FONDO_BOCA)$/
/** Piel, ojos, pelo y tela: brillo contenido, luz que atraviesa la piel y bordes de pelo sin dientes de sierra. */
export function acabado(m){
 if(m.userData.a45)return m;m.userData.a45=true;const n=m.name
 if(/^PIEL|^PIEL_ROSTRO/.test(n)){m.roughness=.56;m.metalness=0;if(m.normalScale)m.normalScale.setScalar(.9)
  const p=m.onBeforeCompile,k=m.customProgramCacheKey;m.onBeforeCompile=(s,r)=>{p?.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <aomap_fragment>',`#include <aomap_fragment>
 {float nv45=clamp(dot(geometryNormal,geometryViewDir),0.,1.);float b45=pow(1.-nv45,2.6);vec3 t45=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;reflectedLight.indirectDiffuse+=t45*vec3(.55,.16,.08)*b45*.55;reflectedLight.directSpecular*=.55;reflectedLight.indirectSpecular*=.6;}`)};m.customProgramCacheKey=()=>(k?k.call(m):'')+'|piel45'}
 else if(n==='OJOS'){m.roughness=.12;m.metalness=0}
 else if(n==='PELO'||n==='PESTANAS'){m.alphaTest=n==='PELO'?.34:.4;m.alphaToCoverage=true;m.transparent=false;m.roughness=n==='PELO'?.52:.8;m.side=T.DoubleSide}
 return m
}
function tenir(m,color){
 const i=m.map?.image;if(!i)return;const s=m.map.userData.media??media(i)
 const u={uTinte:{value:new T.Color(color)},uMedia:{value:Math.max(.004,s)}},p=m.onBeforeCompile,q=m.customProgramCacheKey;m.onBeforeCompile=(h,r)=>{p?.call(m,h,r);Object.assign(h.uniforms,u);h.fragmentShader=h.fragmentShader.replace('void main() {','uniform vec3 uTinte;uniform float uMedia;\nvoid main() {').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=uTinte*clamp(dot(diffuseColor.rgb,vec3(.2126,.7152,.0722))/uMedia,.15,2.6);')};m.customProgramCacheKey=()=>(q?q.call(m):'')+'|tinte45'
}
/** Gafas de elaboración propia, ajustadas a la cabeza. */
function gafas(oscuras){
 const g=new T.Group(),m=new T.MeshStandardMaterial({color:0x15130f,roughness:.35,metalness:.1}),v=new T.MeshStandardMaterial({color:oscuras?0x0b0c0e:0xbfd0d6,roughness:.05,transparent:true,opacity:oscuras?.88:.16,depthWrite:false})
 for(const s of [-1,1]){const a=new T.Mesh(new T.TorusGeometry(.0235,.0018,8,28),m);a.scale.set(1.08,.86,1);a.position.set(s*.0325,0,0);const l=new T.Mesh(new T.CircleGeometry(.0225,24),v);l.scale.copy(a.scale);l.position.copy(a.position);const p=new T.Mesh(new T.BoxGeometry(.0024,.004,.115),m);p.position.set(s*.0635,.004,-.057);p.rotation.y=s*.07;g.add(a,l,p)}
 const c=new T.Mesh(new T.BoxGeometry(.016,.0026,.0026),m);c.position.set(0,.005,.001);g.add(c);g.name='Gafas45';return g
}
/** datos: {talla,cara,ropa,propio?,arriba?,abajo?,pelo?,altura?,complexion?,gafas?}. Devuelve un Caminante listo para animar. */
export async function persona45(datos,{semilla=41}={}){
 const {talla='hombre',cara='04',ropa='02'}=datos,R=await talla45(talla),[c0,r0]=await Promise.all([escena('cara/'+cara),escena('ropa/'+ropa)])
 R.modelos[1]??=r0;if(!R.paso39&&R.clips.andar)await porPasos(medirPaso(R),6)
 const modelo=clone(r0),p=new Caminante(R,{modelo,semilla}),cab=clone(c0),quita=[],copia=new Map(),propio=m=>{if(!copia.has(m)){const q=m.clone();q.name=m.name;copia.set(m,q)}return copia.get(m)}
 cab.traverse(o=>{if(o.isMesh&&HUECO.test(o.material.name)&&false)quita.push(o)});for(const o of quita)o.removeFromParent()
 const L=[];cab.traverse(o=>{if(o.isSkinnedMesh)L.push(o)});for(const o of L){const m=o.clone();m.bind(new T.Skeleton(o.skeleton.bones.map(b=>p.huesos[b.name]),o.skeleton.boneInverses),o.bindMatrix);if(o.morphTargetDictionary){m.morphTargetDictionary=o.morphTargetDictionary;m.morphTargetInfluences=o.morphTargetInfluences.slice()}p.malla.add(m)}
 p.malla.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.material=propio(o.material);const n=o.material.name;if(n==='PRENDA_SUPERIOR'&&datos.arriba&&!o.material.userData.t45){o.material.userData.t45=1;tenir(o.material,datos.arriba)}if(n==='PRENDA_INFERIOR'&&datos.abajo&&!o.material.userData.t45){o.material.userData.t45=1;tenir(o.material,datos.abajo)}if(n==='PELO'&&datos.pelo&&!o.material.userData.t45){o.material.userData.t45=1;tenir(o.material,datos.pelo)}acabado(o.material)})
 aligerar(p.malla);p.cara=new Cara(p.malla,semilla);if(!p.cara.tiene)p.cara=null
 vestirCuerpo(p,datos);p.datos45=datos;p.pon('espera',{fundido:0});return p
}
export function vestirCuerpo(p,{altura=1,complexion=1,gafas:g}={}){
 p.grupo.scale.set(altura*complexion,altura,altura*complexion);const h=p.huesos.head;if(!h)return
 const v=h.getObjectByName('Gafas45');if(v)v.removeFromParent();if(g&&g!=='no'){const o=gafas(g==='sol');p.grupo.updateMatrixWorld(true);
  // se colocan en el espacio del modelo en reposo y se cuelgan del hueso de la cabeza
  let ojos=null;p.malla.traverse(m=>{if(m.isMesh&&m.material.name==='OJOS'&&!ojos)ojos=m});if(ojos){ojos.geometry.computeBoundingBox();const c=ojos.geometry.boundingBox.getCenter(new T.Vector3()),b=ojos.geometry.boundingBox;c.set(0,c.y+.001,b.max.z+.011);const i=ojos.skeleton.bones.indexOf(h),M=ojos.skeleton.boneInverses[i].clone().multiply(ojos.bindMatrix);if(ojos.geometry.attributes.position.normalized||ojos.matrix)c.applyMatrix4(ojos.geometry.attributes.position.normalized?new T.Matrix4():new T.Matrix4());o.matrixAutoUpdate=false;o.matrix.copy(M).multiply(new T.Matrix4().makeTranslation(c.x,c.y,c.z));h.add(o)}}
}
export const datosDe=u=>{const a=u?.aspecto45;if(!a)return null;const b=PROTAGONISTAS.find(p=>p.id===a.base)??PROTAGONISTAS[0];return {...b,...a}}
