// Viveiro Real, fase II (0.42). Reúne suelo, jardín, muelle, conservatorio, mobiliario, arbolado y señales. Cada lote va
// sectorizado; las piezas menudas se ocultan a partir de 300 m de encuadre.
import * as T from 'three'
import {agotar} from '../pasos39.mjs'
import {enlosado42,boca42,firme42,bordillos42,giro42} from './suelo42'
import {muelle42,quiosco42,xardin42,pabellon42,arboles42} from './xardin42'
import {conservatorio42} from './conservatorio42'
import {mobiliario42,SENALES42,postes42} from './mobiliario42'
import {SENALES44} from '../cero/muelle44'
import {tablero42} from './puente42'
import {EXTREMO43} from './estribo43.mjs'
import {S41,F41} from '../mise41/materiales41'
import {monolito42,letrasMonolito42} from './monolito42'
import {monumento42} from './monumento42'
import {remates42} from './remates42'
import {rosa42,rosaMuebles42} from './rosa42'
import {placas} from '../mise41/orilla41'
// Acera que faltaba en el estribo este: baldosa hidráulica con encintado de granito, sobre el murete existente mientras lo cubre
function estribo43(b){const {x0,x1,x2,PERFIL}=EXTREMO43,q=(a,c,d,e,k)=>b.quad(a,c,d,e,k),BASE=.35
 for(let i=1;i<PERFIL.length;i++){const [z0,y0]=PERFIL[i-1],[z1,y1]=PERFIL[i],alto=Math.min(y0,y1)>1.09,g=alto?x2:x1
  q([x0,y0,z0],[x0,y1,z1],[x1,y1,z1],[x1,y0,z0],S41.hidraulica)
  if(alto)q([x1,y0,z0],[x1,y1,z1],[x2,y1,z1],[x2,y0,z0],F41.granito)
  q([g,y0,z0],[g,y1,z1],[g,BASE,z1],[g,BASE,z0],F41.granitoG);q([x0,BASE,z0],[x0,BASE,z1],[x0,y1,z1],[x0,y0,z0],F41.granitoG)
  if(alto&&!(Math.min(y1,PERFIL[i+1]?.[1]??0)>1.09))q([x1,BASE,z1],[x2,BASE,z1],[x2,y1,z1],[x1,y1,z1],F41.granitoG)}
}
export function* fase2PorPasos(batch,porCajas,anclaPuente){
 const g=new T.Group();g.name='Viveiro_fase2'
 const lote=function*(nombre,f,celda,{sombra=true,...o}={}){const b=batch({modelo:true,contexto:'mise',...o});f(b);yield;const m=yield* b.meshPorPasos();yield;m.name=nombre;m.castShadow=sombra;m.userData.suelo=/suelo|bordillos/.test(nombre)?'fase2':'fase2-alzado';if(m.geometry.attributes.position.count){g.add(yield* porCajas(m,celda));yield}}
 yield* lote('F2_suelo_enlosado',b=>{enlosado42(b);boca42(b)},24,{sombra:false,contexto:'real',giro:giro42});yield* lote('F2_suelo_firme',firme42,24,{sombra:false,giro:giro42});yield* lote('F2_bordillos',bordillos42,30,{sombra:false})
 yield* lote('F2_muelle',muelle42,24);yield* lote('F2_monumento',monumento42,40);yield* lote('F2_remates',remates42,40);yield* lote('F2_quiosco',quiosco42,24);yield* lote('F2_conservatorio',conservatorio42,24);yield* lote('F2_jardin_mobiliario',b=>{xardin42(b);pabellon42(b);monolito42(b)},20);yield* lote('F2_suelo_rosa',rosa42,40,{sombra:false});yield* lote('F2_paseo_mobiliario',rosaMuebles42,40)
 yield* lote('F2_calle_mobiliario',b=>{mobiliario42(b);postes42(b,SENALES44)},22)
 yield* lote('Ponte_tablero',tablero42,24,{modelo:false,puente:true,ancla:anclaPuente})
 yield* lote('F2_estribo43',estribo43,24)
 arboles42()
 if(typeof document!=='undefined'){g.add(placas([...SENALES42,...SENALES44],[],'F2_senales'));g.add(letrasMonolito42())}
 const menudo=g.children.filter(m=>/mobiliario|bordillos|senales/.test(m.name));g.userData.nivel=v=>{for(const m of menudo)m.visible=v<300}
 return g
}
export const fase2=(batch,sectorizar,anclaPuente)=>agotar(fase2PorPasos(batch,function*(m,c){return sectorizar(m,c)},anclaPuente))
