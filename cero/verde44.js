// 0.44: ladera del Chamorro y huertos. El suelo de la ladera (0xb7ac94, tierra sin documentar) toma prado, matorral o hierba
// seca según la ortofoto, vértice a vértice; las copas poliédricas pasan al arbolado instanciado, en el mismo pie y con el
// mismo radio, y se añaden las que faltaban. Datos: cero/fuente/verde.py → verde44.json.
import * as T from 'three'
import D from './verde44.json' with {type:'json'}
import {N} from '../grafico/capas.mjs'
import {anotarCopa,anotarTronco} from '../grafico/copas.mjs'
const [X0,Z0]=D.o,mapa=new Uint8Array(D.w*D.h);{let i=0;for(const q of D.r.split(',')){const n=parseInt(q.slice(1),36);mapa.fill(+q[0],i,i+n);i+=n}}
/** Clase vegetal en un punto: 0 sin cambio, 1 prado, 2 matorral, 3 hierba seca. */
export function verde44(x,z){const i=Math.floor((x-X0)/D.p),j=Math.floor((z-Z0)/D.p);return i<0||j<0||i>=D.w||j>=D.h?0:mapa[j*D.w+i]}
const lin=h=>new T.Color(h).toArray(),TIERRA=lin(0xb7ac94),TONO=[lin(0xa9a386),lin(0x7f9352),lin(0x5a7443),lin(0x9b9e63)]
export function verdear44(malla){
 malla.traverse(o=>{
  const g=o.geometry,P=g?.attributes.position,C=g?.attributes.color,K=g?.attributes.capa38;if(!C||!K||o.isInstancedMesh)return
  const p=P.array,c=C.array,k=K.array,s=K.itemSize
  for(let i=0;i<P.count;i+=3){
   const q=i*3;if(Math.abs(c[q]-TIERRA[0])>.002||Math.abs(c[q+1]-TIERRA[1])>.002||Math.abs(c[q+2]-TIERRA[2])>.002)continue
   const v=[0,1,2].map(j=>verde44(p[q+j*3],p[q+j*3+2])),n=v.filter(Boolean).length;if(n<2)continue
   for(let j=0;j<3;j++){const t=TONO[v[j]],f=.94+.12*Math.abs(Math.sin(p[q+j*3]*.37+p[q+j*3+2]*.23));for(let e=0;e<3;e++)c[q+j*3+e]=t[e]*f}
   for(let j=0;j<3;j++)k[(i+j)*s]=N.cesped
  }
  C.needsUpdate=K.needsUpdate=true
 })
 return malla
}
/** Árbol de porte natural: copa principal y lóbulos alrededor. r = radio de copa en planta. */
export function arbol44(x,z,r,y,ralo=1){
 const a0=Math.abs(Math.sin(x*3.1+z*1.7))*6.28,s=Math.sin(x*.7+z*1.1),H=2.6+r*1.45+s*.8,k=[0x4d7038,0x5a7d40,0x476a3a,0x668646][Math.abs(Math.round(x*3+z))%4],n=r>5?4:r>3?3:0
 anotarCopa(x,y+H-r*.35,z,r*(n?.66:.95),r*.62,r*(n?.66:.95),k,0,ralo)
 for(let i=0;i<n;i++){const a=a0+i*6.283/n+.3*Math.sin(i*2+x),q=r*.5;anotarCopa(x+q*Math.cos(a),y+H-r*(.72+.12*Math.sin(i*3+z)),z+q*Math.sin(a),r*.52,r*.42,r*.52,k,0,ralo)}
 anotarTronco(x,y-.25,z,y+H-r*.7,.10+r*.035,r*.8)
}
export const mata44=(x,z,r,y,k=0x55733c)=>anotarCopa(x,y+r*.3,z,r,r*.62,r,k,1,.6)
export const NUEVAS44=D.copas
