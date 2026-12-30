// Portalones de la fachada (Street View, julio de 2026, solo como referencia): hoja ancha de tablas claveteadas gris muy oscuro con un
// postigo enmarcado. El de la derecha es el que está en uso y gira hacia dentro con las bisagras a la derecha. El de la izquierda, además,
// lleva una mirilla con barrotes. Medidas proporcionales al hueco de piedra que ya tenía el modelo (1,44 × 3,1 m): estimadas.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const EJE=1.49,ANCHO=1.44,ALTO=3.42,CARA=9.5
export const POSTIGO=[[-.37,.33,.12,2.0],[-.456,.284,.12,1.99]]   // [x0,x1,y0,y1] de cada postigo, desde el eje de su portada
const azar=(()=>{let s=45;return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})()
function obra(){
 const G=[],c=new T.Color()
 const mete=(g,color)=>{const p=g.attributes.position,u=g.attributes.uv,n=g.attributes.normal,q=new Float32Array(p.count*3);c.set(color);const o=azar()
  for(let i=0;i<p.count;i++){q.set([c.r,c.g,c.b],i*3);const lado=Math.abs(n.getX(i))>.5;u.setXY(i,(lado?p.getZ(i):p.getX(i))*1.6+o,p.getY(i)*.55+o*3)}
  g.setAttribute('color',new T.BufferAttribute(q,3));G.push(g.index?g.toNonIndexed():g)}
 return {
  caja(x0,x1,y0,y1,z0,z1,color){const g=new T.BoxGeometry(x1-x0,y1-y0,z1-z0);g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);mete(g,color)},
  clavo(x,y,z){const g=new T.SphereGeometry(.0135,7,5);g.scale(1,1,.6);g.translate(x,y,z);mete(g,0x2a2826)},
  cierra(){const g=mergeGeometries(G);G.length=0;return g}}
}
const GRIS=[0x7a7d7e,0x6f7274,0x848784,0x696c6d,0x76796f]
const tono=()=>GRIS[Math.floor(azar()*GRIS.length)]
function tablas(o,x0,x1,y0,y1,n,z,filas){
 const w=(x1-x0)/n
 for(let i=0;i<n;i++){const a=x0+i*w+.006,b=x0+(i+1)*w-.006;o.caja(a,b,y0,y1,z-.03,z,tono());for(const y of filas)for(const k of [.2,.8])o.clavo(a+(b-a)*k,y,z)}
}
/** Devuelve {fija, hoja, giro}: la hoja lleva su origen en el eje de las bisagras. */
export function portalon(lado,material){
 const i=lado<0?0:1,[a,b,c,d]=POSTIGO[i],W=ANCHO/2,m=.075,o=obra(),z=0
 // Armazón trasero, banda alta de tablas, largueros y marco del postigo
 o.caja(-W,W,2.075,ALTO,-.075,-.03,0x3b3d3e);tablas(o,-W,W,2.14,ALTO,i?4:5,z,[2.24,2.62,3.0,3.32])
 o.caja(-W,W,2.06,2.135,-.07,.012,0x666a6b)
 for(const [x0,x1,n] of [[-W,a-m,1],[b+m,W,i?2:2]]){o.caja(x0,x1,.02,2.06,-.075,-.03,0x3b3d3e);tablas(o,x0,x1,.02,2.055,n,z,[.2,.62,1.05,1.48,1.9])}
 o.caja(a-m,a,.02,d+m,-.075,.022,0x7b7f80);o.caja(b,b+m,.02,d+m,-.075,.022,0x7b7f80);o.caja(a,b,d,d+m,-.075,.022,0x7b7f80);o.caja(a,b,.02,c,-.075,.022,0x73777a)
 for(const y of [.3,.8,1.3,1.8])for(const x of [a-m/2,b+m/2])o.clavo(x,y,.022)
 const fija=new T.Mesh(o.cierra(),material);fija.name='Portalon45_'+(i?'derecho':'izquierdo')
 // Hoja del postigo: bisagra a la derecha (x=b). Se construye relativa a ese eje
 const h=obra(),L=a-b+.008,R=-.008,y0=c+.006,y1=d-.006
 if(i){h.caja(L,R,y0,y1,-.06,-.03,0x3d3f40);const w=(R-L)/3;for(let k=0;k<3;k++){h.caja(L+k*w+.004,L+(k+1)*w-.004,y0,y1,-.03,-.004,tono());for(const y of [.32,.78,1.24,1.7])for(const q of [.22,.78])h.clavo(L+(k+q)*w,y,-.004)}}
 else{
  // Postigo izquierdo: mirilla con barrotes, repisa y tablero bajo ella
  const x1=L+.30;h.caja(x1,R,y0,y1,-.06,-.004,tono());h.caja(L,x1,y0,.86,-.06,-.03,0x3d3f40);h.caja(L+.03,x1-.02,y0+.05,.78,-.03,-.002,tono())
  h.caja(L-.0,x1+.02,.845,.885,-.06,.03,0x4a4d4e);h.caja(L,x1,1.27,y1,-.06,-.004,tono());h.caja(L,L+.03,.885,1.27,-.06,-.004,0x4a4d4e)
  h.caja(L+.03,x1,.885,1.27,-.06,-.05,0x0c0b0a);for(let k=1;k<5;k++)h.caja(L+.03+k*.054-.007,L+.03+k*.054+.007,.885,1.27,-.03,-.016,0x1e1d1c)
  for(const y of [.32,.78,1.24,1.7])for(const x of [x1+.05,R-.05])h.clavo(x,y,-.004)
 }
 // Tirador de hierro y dos goznes por dentro (forma genérica: no se distinguen en la foto)
 h.caja(L+.05,L+.075,1.0,1.13,-.004,.02,0x232120);for(const y of [.42,1.62])h.caja(L+.12,R,y-.02,y+.02,-.068,-.06,0x232120)
 const hoja=new T.Mesh(h.cierra(),material);hoja.name='Portalon45_postigo_'+(i?'derecho':'izquierdo');hoja.userData.eje=b
 for(const q of [fija,hoja]){q.castShadow=q.receiveShadow=true;q.userData.noColision=true}
 fija.position.set(lado*EJE,0,CARA);hoja.position.set(lado*EJE+b,0,CARA)
 return {fija,hoja}
}
