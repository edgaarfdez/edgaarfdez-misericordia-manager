// Flota modelada NG-1.0 dentro del juego: turismos (T01), furgonetas (F01) y motos (M01). Solo dibuja.
// Rutas, distancias y gálibos son los de trafico35: cada modelo se ajusta a las medidas que ya usa la simulación.
import * as T from 'three'
import {inflateSync} from 'fflate'
import datos from './flota43.bin'
export function crearFlota(){
 const z=inflateSync(datos),dv=new DataView(z.buffer,z.byteOffset),n=dv.getUint32(0,true),cab=JSON.parse(new TextDecoder().decode(z.subarray(4,4+n))),donde=new Map();let k=4+n
 for(const [id,nv,ni] of cab.indice){donde.set(id,[k,nv,ni]);k+=nv*6+nv*3+nv*3+nv*4+ni*2}
 const formas={}
 for(const [id,[o,nv,ni]] of donde)formas['v43'+id]=()=>{
  const trozo=(a,l)=>z.slice(a,a+l).buffer,d=new Int16Array(trozo(o,nv*6)),p=new Float32Array(nv*3),s=[0,0,0]
  for(let i=0;i<d.length;i++)p[i]=(s[i%3]+=d[i])/5e3
  const g=new T.BufferGeometry();let q=o+nv*6
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(trozo(q,nv*3)),3,true));q+=nv*3
  g.setAttribute('pinta43',new T.BufferAttribute(new Uint8Array(trozo(q,nv*3)),3,true));q+=nv*3
  g.setAttribute('acaba43',new T.BufferAttribute(new Uint8Array(trozo(q,nv*4)),4,true));q+=nv*4
  g.setIndex(new T.BufferAttribute(new Uint16Array(trozo(q,ni*2)),1));return g
 }
 // Un solo material: el color fijo viaja en la malla y el de la instancia solo tiñe la carrocería.
 const chapa=new T.MeshStandardMaterial({roughness:1,metalness:1})
 chapa.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('void main() {','attribute vec3 pinta43;attribute vec4 acaba43;varying vec3 vPinta43;varying vec3 vAcaba43;\nvoid main() {')
   .replace('#include <color_vertex>','vec3 fijo43=mix(pinta43/12.92,pow((pinta43+.055)/1.055,vec3(2.4)),step(.04045,pinta43));\n#ifdef USE_INSTANCING_COLOR\nvPinta43=mix(fijo43,instanceColor.rgb,acaba43.x);\n#else\nvPinta43=fijo43;\n#endif\nvAcaba43=acaba43.xyz;')
  s.fragmentShader=s.fragmentShader.replace('void main() {','varying vec3 vPinta43;varying vec3 vAcaba43;\nvoid main() {')
   .replace('#include <color_fragment>','diffuseColor.rgb=vPinta43;')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=vAcaba43.y;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vAcaba43.z;')
 }
 chapa.customProgramCacheKey=()=>'flota43'
 const luz=new T.MeshBasicMaterial({toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
 return {formas,material:k=>/_(cruce|trasera|inter_[ID])$/.test(k)?luz:chapa,ruedas:cab.ruedas,medidas:cab.medidas,radios:cab.radios,hay:k=>donde.has(k),destruir(){chapa.dispose();luz.dispose()}}
}
