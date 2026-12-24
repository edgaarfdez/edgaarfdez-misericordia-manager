// Viveiro Real, fase II (0.42). Reúne suelo, jardín, muelle, conservatorio, mobiliario, arbolado y señales. Cada lote va
// sectorizado; las piezas menudas se ocultan a partir de 300 m de encuadre.
import * as T from 'three'
import {enlosado42,boca42,firme42,bordillos42,giro42} from './suelo42'
import {muelle42,quiosco42,xardin42,pabellon42,arboles42} from './xardin42'
import {conservatorio42} from './conservatorio42'
import {mobiliario42,SENALES42,postes42} from './mobiliario42'
import {tablero42} from './puente42'
import {monolito42,letrasMonolito42} from './monolito42'
import {monumento42} from './monumento42'
import {remates42} from './remates42'
import {rosa42,rosaMuebles42} from './rosa42'
import {placas} from '../mise41/orilla41'
export function fase2(batch,sectorizar,anclaPuente){
 const g=new T.Group();g.name='Viveiro_fase2'
 const lote=(nombre,f,celda,{sombra=true,...o}={})=>{const b=batch({modelo:true,contexto:'mise',...o});f(b);const m=b.mesh();m.name=nombre;m.castShadow=sombra;m.userData.suelo=/suelo|bordillos/.test(nombre)?'fase2':'fase2-alzado';if(m.geometry.attributes.position.count)g.add(sectorizar(m,celda))}
 lote('F2_suelo_enlosado',b=>{enlosado42(b);boca42(b)},24,{sombra:false,contexto:'real',giro:giro42});lote('F2_suelo_firme',firme42,24,{sombra:false,giro:giro42});lote('F2_bordillos',bordillos42,30,{sombra:false})
 lote('F2_muelle',muelle42,24);lote('F2_monumento',monumento42,40);lote('F2_remates',remates42,40);lote('F2_quiosco',quiosco42,24);lote('F2_conservatorio',conservatorio42,24);lote('F2_jardin_mobiliario',b=>{xardin42(b);pabellon42(b);monolito42(b)},20);lote('F2_suelo_rosa',rosa42,40,{sombra:false});lote('F2_paseo_mobiliario',rosaMuebles42,40)
 lote('F2_calle_mobiliario',b=>{mobiliario42(b);postes42(b)},22)
 lote('Ponte_tablero',tablero42,24,{modelo:false,puente:true,ancla:anclaPuente})
 arboles42()
 if(typeof document!=='undefined'){g.add(placas(SENALES42,[],'F2_senales'));g.add(letrasMonolito42())}
 const menudo=g.children.filter(m=>/mobiliario|bordillos|senales/.test(m.name));g.userData.nivel=v=>{for(const m of menudo)m.visible=v<300}
 return g
}
