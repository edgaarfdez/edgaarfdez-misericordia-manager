// Infraestructura viaria medida (claude/assets/infraestructura-viaria) que aún no se veía en el juego.
// Solo entran piezas con certeza A o B fuera de la orilla ya rehecha y sin otra farola dibujada a menos de 12 m;
// de los semáforos, el cruce del puente (SF01), con la posición de tres cabezas provisional (certeza C).
// Datos: [id, modelo, certeza, x, y medida sobre la malla dibujada, z, giro].
import * as T from 'three'
import piezas from './infra43.json'
import {registrarFarola} from '../fachadas35.js'
import {baculo45} from '../viveiro45/baculo45.js'
import {crearCalle44} from '../rescate44/calle44.js'
import {crearMicro48} from '../milimetro48/micro48.js'
const COLOR={ROJO:0xff1c14,AMBAR:0xffa412,VERDE:0x14ffa0}
export function crearInfra(flota){
 const g=new T.Group();g.name='Infra43';const m=new T.Matrix4(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0),U=new T.Vector3(1,1,1),grupos=new Map(),semaforos=[]
 const matriz=([,,,x,y,z,a])=>m.compose(new T.Vector3(x,y,z),q.setFromAxisAngle(Y,a),U)
 for(const p of piezas)if(p[0]!=='SF01-V2')grupos.set(p[1],[...(grupos.get(p[1])||[]),p])
 for(const [n,l] of grupos){
  const I=new T.InstancedMesh(flota.formas['v43K'+n](),flota.material('K'),l.length);I.name='Infra43_'+n;I.castShadow=n!=='REGISTRO';I.receiveShadow=true
  l.forEach((p,i)=>I.setMatrixAt(i,matriz(p)));I.computeBoundingSphere();g.add(I)
  if(n==='FAROLA_BACULO')for(const [,,,x,y,z,a] of l)registrarFarola(x+Math.sin(a)*1.88,y+7.9,z+Math.cos(a)*1.88)
  if(n.startsWith('SEM_'))for(const p of l)for(const c in COLOR){
   const k=`v43K${n}_LUZ_${c}`;if(!flota.formas[k])continue
   const o=new T.Mesh(flota.formas[k](),new T.MeshBasicMaterial({color:COLOR[c],toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));o.name=p[0]+'_'+c
   o.matrixAutoUpdate=false;o.matrix.copy(matriz(p));o.visible=false;o.userData.noColision=true;g.add(o);semaforos.push({o,c,peaton:n==='SEM_PEATON'})
  }
 }
 g.add(baculo45(semaforos))   // 0.45: SF01-V2 es un semáforo de báculo, no de poste
 const calle44=crearCalle44();g.add(calle44.grupo)   // 0.44: kit urbano rescatado de Nueva Generación
 const micro48=crearMicro48();g.add(micro48.grupo)   // 0.48: microdetalle a pie de calle
 let ultima
 return {grupo:g,micro48,calle44:{...calle44,ver(x,z,v,pie){calle44.ver(x,z,v,pie);micro48.ver(x,z,v,pie)}},semaforos(fase){   // la fase es la del tráfico simulado; aquí solo se enciende la luz que toca
  if(fase===ultima)return;ultima=fase
  const v=fase==='verde'?'VERDE':fase==='ámbar'?'AMBAR':'ROJO',p=fase==='peatones'?'VERDE':'ROJO'
  for(const s of semaforos){const si=s.c===(s.peaton?p:v);if(s.o.visible!==si)s.o.visible=si}
 }}
}
