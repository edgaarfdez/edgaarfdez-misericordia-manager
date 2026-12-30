// Operación Punto Cero (0.44): reúne las zonas rehechas. Cada lote va por sectores; lo menudo se oculta en panorámica.
import * as T from 'three'
import {suelo44,terraza44,bordillos44,muelle44,verde44} from './muelle44.js'
import {enrasado44} from './pavimentos44.js'
import {marcas44} from './marcas44.js'
import {cierres44,setos44} from './cierres44.js'
import {casa44,verdeCasa44} from './casa44.js'
import {calles44,tabicas44,verdeCalles44} from './calles44.js'
import {giro40} from '../real/aceras40.js'
import {sanFrancisco44,verdeSF44} from './sanfrancisco44.js'
export function* ceroPorPasos(batch,porCajas){
 const g=new T.Group();g.name='Punto_cero'
 const lote=function*(nombre,f,celda,{sombra=true,...o}={}){const b=batch({modelo:true,contexto:'mise',...o});f(b);yield;const m=yield* b.meshPorPasos();yield;m.name=nombre;m.castShadow=sombra;m.userData.suelo=/suelo|bordillos/.test(nombre)?'cero44':'cero-alzado';if(m.geometry.attributes.position.count){g.add(yield* porCajas(m,celda));yield}}
 yield* lote('Cero_suelo',suelo44,26,{sombra:false})
 yield* lote('Cero_suelo_terraza',terraza44,60,{sombra:false,modelo:false,contexto:'real'})
 yield* lote('Cero_bordillos',bordillos44,30,{sombra:false,contexto:'real'})
 yield* lote('Cero_muelle_mobiliario',muelle44,26)
 yield* lote('Cero_suelo_calles',enrasado44,30,{sombra:false,contexto:'real',giro:giro40})
 yield* lote('Cero_cierres',cierres44,30)
 yield* lote('Cero_casa',casa44,30)
 yield* lote('Cero_tabicas',tabicas44,60,{sombra:false,contexto:'real'})
 yield* lote('Cero_suelo_marcas',marcas44,40,{sombra:false,contexto:'real'})
 yield* lote('Cero_San_Francisco',sanFrancisco44,24)
 yield* lote('Cero_calles_mobiliario',calles44,26)
 verde44();verdeSF44();verdeCalles44();verdeCasa44();setos44()
 const menudo=g.children.filter(m=>/mobiliario|bordillos/.test(m.name));g.userData.nivel=v=>{for(const m of menudo)m.visible=v<320}
 return g
}
