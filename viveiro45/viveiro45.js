// Operación Viveiro Real (0.45): lotes nuevos de la villa. Mismo sistema que Punto Cero: por sectores, y lo menudo se oculta en panorámica.
import * as T from 'three'
import {cenefa45} from './tramo45.js'
import {abaixo45,registros45} from './abaixo45.js'
import {escollera45,campa45,varada45} from './ribera45.js'
import {avenida45,cipreses45} from './avenida45.js'
import {BORDE} from './limites45.mjs'
import {suelo} from '../altimetria.js'
export const PIEZAS45={cenefa45,abaixo45,registros45,escollera45,campa45,varada45,avenida45}
// Tope de seguridad del mapa: pared que no se dibuja y que frena igual a quien anda y al coche (misma técnica que Coches_estacionados_cuerpo)
export function tope45(){
 const p=[],ind=[],c=[-41,398]
 BORDE.forEach((a,i)=>{const b=BORDE[(i+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L];let n=[-u[1],u[0]];if((c[0]-a[0])*n[0]+(c[1]-a[1])*n[1]<0)n=[-n[0],-n[1]]
  const N=Math.ceil(L/5),k=p.length/3;for(let j=0;j<=N;j++){const x=a[0]+u[0]*L*j/N+n[0]*.9,z=a[1]+u[1]*L*j/N+n[1]*.9,y=suelo(x,z);p.push(x,Math.min(y,-4)-1,z,x,y+7,z);if(j){const q=k+j*2;ind.push(q-2,q,q-1,q-1,q,q+1)}}})
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ind)
 const m=new T.Mesh(g,new T.MeshBasicMaterial());m.name='Tope_mapa45';m.layers.disableAll();m.userData.altimetria=true;m.castShadow=false;return m
}
export function* viveiro45PorPasos(batch,porCajas){
 const g=new T.Group();g.name='Viveiro45'
 const lote=function*(nombre,f,celda,{sombra=true,...o}={}){const b=batch({modelo:true,contexto:'mise',...o});f(b);yield;const m=yield* b.meshPorPasos();yield;m.name=nombre;m.castShadow=sombra;m.userData.suelo=/suelo/.test(nombre)?'viveiro45':'viveiro45-alzado';if(m.geometry.attributes.position.count>1800)yield* porCajas(m,celda);m.receiveShadow=true;g.add(m);yield}
 yield* lote('V45_suelo_cenefa',cenefa45,40,{sombra:false})
 yield* lote('V45_suelo_registros',registros45,40,{sombra:false})
 yield* lote('V45_calle_mobiliario',abaixo45,30)
 yield* lote('V45_suelo_campa',campa45,40,{sombra:false})
 yield* lote('V45_escollera',escollera45,40,{modelo:true,contexto:'real'})
 yield* lote('V45_varada_mobiliario',varada45,60)
 yield* lote('V45_avenida_mobiliario',avenida45,60);cipreses45()
 g.add(tope45())
 const menudo=g.children.filter(m=>/mobiliario|registros|cenefa/.test(m.name));g.userData.nivel=v=>{for(const m of menudo)m.visible=v<220}
 return g
}
