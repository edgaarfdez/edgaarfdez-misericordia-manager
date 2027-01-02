// Humanidad Realista (0.48) · lectura del paquete de personas y ajuste de cada pieza a su talla y a su rostro.
// Una prenda, un peinado o unos ojos no traen posiciones: cada punto cuelga de tres vértices del cuerpo. Por eso la misma chaqueta
// sirve para siete tallas y el mismo peinado para cuarenta cabezas, y el archivo no crece.
import * as T from 'three'
import * as paquete from './gente48.bin.js'
import {comprimida46} from '../texturas46/comprime46.js'
export const Z={PIEL:0,SUP:1,INF:2,SEG:3,FIJO:4,CALZ:5,PELO:6,OJO:7,PEST:8,DIENTE:9},GRIS=.2140411   // media de lo teñible, en luz lineal
async function infla(b){
 if(typeof DecompressionStream==='undefined')return (await import('fflate')).inflateSync(b)
 return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())
}
let abierto
export const abrir48=()=>abierto??=(async()=>{
 const b=await paquete.leer(),n=new DataView(b.buffer,b.byteOffset).getUint32(0,true),c=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n))),g=await infla(b.slice(4+n,4+n+c.geo)),hecho=new Map(),TIPO={i2:Int16Array,u2:Uint16Array,u1:Uint8Array}
 const dato=k=>{   // deshace diferencias por componente y octetos separados (ver mete() en fuente/guarda.py)
  if(hecho.has(k))return hecho.get(k);const [o,f,m,t]=c.ind[k],C=TIPO[t],r=new C(f*m);let p=o
  for(let j=0;j<m;j++){let a=0;if(t==='u1'){for(let i=0;i<f;i++){const v=g[p+i];a=a+(v>>>1^-(v&1))&255;r[i*m+j]=a}p+=f}else{for(let i=0;i<f;i++){const v=g[p+i]|g[p+f+i]<<8;a=a+(v>>>1^-(v&1))&65535;r[i*m+j]=a}p+=f*2}}
  hecho.set(k,r);return r}
 const A={c,dato,suelta:k=>hecho.delete(k),imagen:k=>{const [o,l]=c.tex[k];return b.slice(4+n+o,4+n+o+l)},hay:k=>!!c.tex[k],carasDe:{}}
 for(const f of c.caras)(A.carasDe[f.talla]??=[]).push(f);A.cara=new Map(c.caras.map(f=>[f.id,f]));return A
})().catch(e=>{abierto=null;throw e})
const puntos=new Map()
/** Vértices de referencia en metros (x derecha, y arriba, z al frente): los de una talla o los de un rostro. */
export function base48(A,cara,talla){
 const k=(cara?'c/'+cara.id:'t/'+talla);if(puntos.has(k))return puntos.get(k)
 const a=A.dato(cara?'base/'+cara.talla:'cuerpo/'+talla),d=cara&&A.dato('cara/'+cara.id),P=new Float32Array(a.length),e=1/A.c.es
 for(let i=0;i<a.length;i+=3){const x=a[i]+(d?d[i]:0),y=a[i+1]+(d?d[i+1]:0),z=a[i+2]+(d?d[i+2]:0);P[i]=x*e;P[i+1]=z*e;P[i+2]=-y*e}
 puntos.set(k,P);return P
}
export const suelta48=()=>puntos.clear()
/** Posiciones y normales de los n primeros puntos de una pieza sobre una base. */
export function ajusta48(A,nombre,P,n,nivel=0){
 const q=A.c.piezas[nombre],r=A.dato(`p/${nombre}/r`),w=A.dato(`p/${nombre}/w`),o=A.dato(`p/${nombre}/o`),V=new Float32Array(n*3),[ex,ey,ez]=q.esc
 const d=(e,c)=>Math.abs(P[e[0]*3+c]-P[e[1]*3+c])/e[2]/4000,kx=d(ex,0),ky=d(ey,1),kz=d(ez,2),u=1/4096
 for(let i=0,j=0;i<n;i++,j+=3){const a=r[j]*3,b=r[j+1]*3,c=r[j+2]*3,x=w[j]*u,y=w[j+1]*u,z=w[j+2]*u;V[j]=P[a]*x+P[b]*y+P[c]*z+o[j]*kx;V[j+1]=P[a+1]*x+P[b+1]*y+P[c+1]*z+o[j+1]*ky;V[j+2]=P[a+2]*x+P[b+2]*y+P[c+2]*z+o[j+2]*kz}
 return {V,N:normales(A,nombre,V,n,nivel)}
}
function normales(A,nombre,V,n,nivel){
 const t=A.dato(`p/${nombre}/t${nivel}`),s=A.dato(`p/${nombre}/s`),N=new Float32Array(n*3)
 for(let i=0;i<t.length;i+=3){const a=s[t[i]]*3,b=s[t[i+1]]*3,c=s[t[i+2]]*3,x=V[b]-V[a],y=V[b+1]-V[a+1],z=V[b+2]-V[a+2],X=V[c]-V[a],Y=V[c+1]-V[a+1],W=V[c+2]-V[a+2],nx=y*W-z*Y,ny=z*X-x*W,nz=x*Y-y*X;for(const k of [a,b,c]){N[k]+=nx;N[k+1]+=ny;N[k+2]+=nz}}
 for(let i=n-1;i>=0;i--){const k=s[i]*3,j=i*3,x=N[k],y=N[k+1],z=N[k+2];if(s[i]!==i){N[j]=x;N[j+1]=y;N[j+2]=z}}
 for(let j=0;j<n*3;j+=3){const l=Math.hypot(N[j],N[j+1],N[j+2])||1;N[j]/=l;N[j+1]/=l;N[j+2]/=l}
 return N
}
const texturas=new Map()
export const mapaBits=b=>createImageBitmap(b instanceof Blob?b:new Blob([b],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none'})
/** Textura del paquete, compartida por todos los que la llevan. */
export function textura48(A,k,{srgb=true,alfa=false,comprime=true}={}){
 if(!texturas.has(k))texturas.set(k,(async()=>{
  const b=A.imagen(k);let t=comprime&&srgb?await comprimida46(b,{conAlfa:alfa}):null
  if(!t){t=new T.Texture(await mapaBits(b));t.flipY=false;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true}
  t.userData.comun48=true;t.name=k;return t})())
 return texturas.get(k)
}
/** Peinado del juego que corresponde al corte de cada ficha. null: sin pelo encima, solo el nacido. */
export const CORTE={corto_clasico:'corto_b',corto_punta:'corto_a',rapado:null,peinado_atras:'atras',rizado_corto:'rizado',corona:null,flequillo:'revuelto',calvo:null,media_melena:'melena',bob:'flequillo_f',largo_liso:'liso',largo_ondulado:'largo','moño':'recogido',cola:'coleta',pixie:'corto_a',corto_mayor:'melena'}
export const PEINADOS={hombre:['corto_a','corto_b','corto_c','atras','revuelto','rizado'],mujer:['melena','melena_f','flequillo_f','largo','liso','coleta','recogido','trenza','bob_a','rizado']}
const IRIS={castano:0,miel:1,negro:2,verde:3,gris:6,azul:5}
export const irisDe=f=>IRIS[f.iris]??0
/** Hoja de piel que le toca a un rostro por origen, sexo y edad. */
export function pielDe(f){const h=f.genero>=.5,e=f.edad;if(f.origen==='african'&&/morena|oscura/.test(f.piel))return h?'ah':'am';if(f.origen==='asian')return h?'sh':'sm';if(e<.44)return h?'hj2':'mj2';return e>.78?h?'ha':'ma':e>.62?h?'hm':'mm':h?(f.id.charCodeAt(5)%2?'hj':'hj2'):(f.id.charCodeAt(5)%2?'mj':'mj2')}
const TONO={porcelana:'#e8bfa6',clara:'#dcae91',rosada:'#deaa93',media:'#cb9c80',oliva:'#bf957a',tostada:'#a87c62',morena:'#805a47',oscura:'#56392d'}
const _c=new T.Color()
/** Cuánto hay que multiplicar la fotografía para llegar al tono de la ficha. Solo se recorre parte del camino: la foto manda. */
export function multPiel(A,f,k=.55){const m=A.c.medias[pielDe(f)];_c.set(TONO[f.piel]??TONO.clara);return [_c.r/m[0],_c.g/m[1],_c.b/m[2]].map(v=>Math.min(1.25,Math.max(.45,v**k)))}
export {TONO}

const _q=new T.Quaternion(),_r=new T.Quaternion(),_s=new T.Quaternion(),_u=new T.Quaternion(),_v=new T.Vector3(),EJEZ=new T.Vector3(0,0,1),EJEX=new T.Vector3(1,0,0)
/** Hombro y pulgar en reposo. Las mallas se ataron con los brazos abiertos: al colgarlos, el hombro quedaba cuadrado y alto. Con el brazo caído la
 *  clavícula baja, la mano no cambia de giro y el pulgar se recoge. Con el brazo levantado no actúa. Devuelve cómo deshacerlo. */
export function relaja48(H,fuerza=1){
 const antes=[]
 for(const [l,s] of [['l',1],['r',-1]]){
  const c=H['clavicle_'+l],u=H['upperarm_'+l],p=H['pulgar_'+l];if(!c||!u)continue
  // Brazos cruzados: la mano pasa al otro lado del pecho. Con ropa encima, el antebrazo se adelanta lo que ocupa la tela.
  const a=H['lowerarm_'+l],m=H['hand_'+l];if(a&&m){_v.copy(m.position).applyQuaternion(a.quaternion).add(a.position).applyQuaternion(u.quaternion).add(u.position).applyQuaternion(c.quaternion).add(c.position);const k=Math.min(1,Math.max(0,(-.02-s*_v.x)/.1,Math.min(1,(.14-s*_v.x)/.06,(.19-_v.y)/.05)*(.28-_v.z)/.11));if(k>.01&&_v.z>0){antes.push([u,u.quaternion.clone()]);_s.copy(c.quaternion).multiply(u.quaternion);u.quaternion.copy(_u.copy(c.quaternion).invert()).multiply(_r.setFromAxisAngle(EJEX,(l==='l'?-.46:-.36)*k*fuerza)).multiply(_s);continue}}
  _q.copy(c.quaternion).multiply(u.quaternion);_v.set(s*.342,-.94,0).applyQuaternion(_q);const w=Math.min(1,Math.max(0,(-_v.y-.62)/.3))*fuerza;if(w<.01)continue
  antes.push([c,c.quaternion.clone()],[u,u.quaternion.clone()]);_r.setFromAxisAngle(EJEZ,-s*.25*w);_s.copy(c.quaternion).multiply(u.quaternion);c.quaternion.premultiply(_r);u.quaternion.copy(_u.copy(c.quaternion).invert()).multiply(_r.setFromAxisAngle(EJEX,.07*w)).multiply(_s)
  if(p){antes.push([p,p.quaternion.clone()]);p.quaternion.premultiply(_r.setFromAxisAngle(EJEX,.72*w))}
 }
 return ()=>{for(const [o,q] of antes)o.quaternion.copy(q)}
}
