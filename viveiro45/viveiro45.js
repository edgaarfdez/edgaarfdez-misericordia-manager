// Operación Viveiro Real (0.45): lotes nuevos de la villa. Mismo sistema que Punto Cero: por sectores, y lo menudo se oculta en panorámica.
import * as T from 'three'
import {cenefa45} from './tramo45.js'
import {abaixo45,registros45} from './abaixo45.js'
import {escollera45,campa45,varada45} from './ribera45.js'
import {avenida45,cipreses45} from './avenida45.js'
export const PIEZAS45={cenefa45,abaixo45,registros45,escollera45,campa45,varada45,avenida45}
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
 const menudo=g.children.filter(m=>/mobiliario|registros|cenefa/.test(m.name));g.userData.nivel=v=>{for(const m of menudo)m.visible=v<220}
 return g
}
