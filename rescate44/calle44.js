// Piezas urbanas de Nueva Generación colocadas en la villa (0.44). Solo dibuja: sin colisión, sin navegación, sin lógica.
// Datos: [pieza, x, y, z, giro, tinte, pendiente x, pendiente z]. Los calcula rescate44/fuente/colocar.mjs. Certeza C: ambientación provisional.
import * as T from 'three'
import {inflateSync} from 'fflate'
import datos from './piezas44.bin'
import sitios from './calle44.json'
import {registrarFarola} from '../fachadas35.js'
import {U} from '../grafico/comun.js'
import {cabe45} from '../viveiro45/kit45.mjs'
const LADO=80
// Distancia de dibujo a pie: lo pequeño desaparece antes, las cubiertas se ven desde lejos
const ALCANCE={CHIMENEA:420,ANTENA_TV:170,SHUNT_VENTILACION:120,FAROL_PARED:150,JARDINERA_BALCON:120,MACETA_GRANDE:90,BARRIL_MESA:90,EXPOSITOR_FRUTA:90,PIZARRA_MENU:80,TAPA_REGISTRO_RED:70,TAPA_REGISTRO_CUAD:70,ARMARIO_CONTADOR:60,PORTERO_AUTOMATICO:42,TAPA_ACOMETIDA:42}
const SOMBRA=/^(CHIMENEA|MACETA|BARRIL|EXPOSITOR|PIZARRA)/
export function crearCalle44(){
 const z=inflateSync(datos),dv=new DataView(z.buffer,z.byteOffset),n=dv.getUint32(0,true),cab=JSON.parse(new TextDecoder().decode(z.subarray(4,4+n))),formas={};let k=4+n
 for(const [id,nv,ni] of cab.indice){
  const toma=l=>{const b=z.slice(k,k+l).buffer;k+=l;return b},d=new Int16Array(toma(nv*6)),p=new Float32Array(nv*3),s=[0,0,0],g=new T.BufferGeometry()
  for(let i=0;i<d.length;i++)p[i]=(s[i%3]=(s[i%3]+d[i])<<16>>16)/4e3
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(toma(nv*3)),3,true))
  g.setAttribute('pinta43',new T.BufferAttribute(new Uint8Array(toma(nv*3)),3,true));g.setAttribute('acaba43',new T.BufferAttribute(new Uint8Array(toma(nv*4)),4,true))
  g.setIndex(new T.BufferAttribute(new Uint16Array(toma(ni*2)),1));g.computeBoundingSphere();formas[id]=g
 }
 const mat=new T.MeshStandardMaterial({roughness:1,metalness:1,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
  s.uniforms.luz38=U.luz38
  s.vertexShader=s.vertexShader.replace('void main() {','attribute vec3 pinta43;attribute vec4 acaba43;varying vec3 vPinta43;varying vec3 vAcaba43;\nvoid main() {')
   .replace('#include <color_vertex>','vec3 fijo43=mix(pinta43/12.92,pow((pinta43+.055)/1.055,vec3(2.4)),step(.04045,pinta43));vPinta43=mix(fijo43,instanceColor.rgb,acaba43.x);vAcaba43=acaba43.yzw;')
  s.fragmentShader=s.fragmentShader.replace('void main() {','varying vec3 vPinta43;varying vec3 vAcaba43;\n#ifndef GRAFICO38\nuniform vec4 luz38;\n#endif\nvoid main() {')
   .replace('#include <color_fragment>','diffuseColor.rgb=vPinta43;')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=vAcaba43.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vAcaba43.y;')
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.,.72,.40)*vAcaba43.z*(luz38.z*5.+.02);')
 }
 mat.customProgramCacheKey=()=>'calle44'
 const enSuelo=mat.clone();enSuelo.onBeforeCompile=mat.onBeforeCompile;enSuelo.customProgramCacheKey=mat.customProgramCacheKey;Object.assign(enSuelo,{polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})   // las tapas nunca se cuelan bajo la losa
 const grupo=new T.Group();grupo.name='Calle44';const lotes=new Map(),m=new T.Matrix4(),q=new T.Quaternion(),q2=new T.Quaternion(),Y=new T.Vector3(0,1,0),N=new T.Vector3(),V=new T.Vector3(),E=new T.Vector3(1,1,1),c=new T.Color()
 for(const s of sitios){if(!cabe45(s))continue;const id=s[0]+'|'+Math.floor(s[1]/LADO)+'|'+Math.floor(s[3]/LADO);let l=lotes.get(id);if(!l)lotes.set(id,l=[]);l.push(s)}
 const mallas=[]
 for(const [id,l] of lotes){
  const pieza=id.split('|')[0],I=new T.InstancedMesh(formas[pieza],/^TAPA/.test(pieza)?enSuelo:mat,l.length);I.name='Calle44_'+pieza;I.userData.noColision=true;I.castShadow=SOMBRA.test(pieza);I.receiveShadow=true;let cx=0,cz=0
  l.forEach(([,x,y,z,g,t,sx=0,sz=0],i)=>{q.setFromAxisAngle(Y,g);if(sx||sz)q.premultiply(q2.setFromUnitVectors(Y,N.set(-sx,1,-sz).normalize()));I.setMatrixAt(i,m.compose(V.set(x,y+(/^TAPA/.test(pieza)?.012:0),z),q,E));I.setColorAt(i,c.set(t||0x8a4a30));cx+=x/l.length;cz+=z/l.length
   if(pieza==='FAROL_PARED')registrarFarola(x+Math.sin(g)*.42,y-.2,z+Math.cos(g)*.42)})
  I.computeBoundingSphere();grupo.add(I);mallas.push([I,cx,cz,ALCANCE[pieza]||80])
 }
 let ux=1e9,uz=1e9,uv=-1
 /** Enciende solo los lotes que se pueden apreciar. pie: a pie o en perspectiva; v: metros que abarca la vista de gestión. */
 return {grupo,total:sitios.length,ver(x,z,v,pie){
  if(Math.abs(x-ux)+Math.abs(z-uz)<4&&v===uv)return;ux=x;uz=z;uv=v
  for(const [I,a,b,d] of mallas)I.visible=pie?Math.hypot(a-x,b-z)<d+LADO*.7:v<d*1.4&&Math.hypot(a-x,b-z)<v+LADO
 }}
}
