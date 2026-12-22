import {test} from 'node:test'
import assert from 'node:assert/strict'
import {city,suelo,roofs} from './escena29.mjs'
import {validar,caminante,inicio,destinos} from '../rutas32.mjs'
import fs from 'node:fs'
const data=JSON.parse(fs.readFileSync('pasos32.json')),red=city.redPeatonal(),v=validar(red,data)
const plaza='calle:-51000:575000',puerta='calle:-70680:519365'
test('La zona alta de la casa granate conserva su apoyo y reduce la pendiente',()=>{
 let m=0
 for(let x=-99;x<=-63;x+=3)for(let z=-6;z<=18;z+=3)for(const [u,w] of [[0,3],[3,0]])m=Math.max(m,Math.abs(suelo(x,z)-suelo(x+u,z+w))/3)
 assert(m<.32)
 assert(Math.abs(suelo(-75.5421279476604,6.889887683056763)+1.30384047)<.00001)
})
test('Separación del tablero, la rampa y el arco. Cuatro enlaces comprobados',()=>{
 assert.equal(v.aristas.filter(q=>q.tipo==='enlace').length,4)
 assert(v.ruta(inicio,'inferior:-64760:488450').camino.some(id=>id.startsWith('costa368:rampa:')))
 assert(v.ruta(inicio,plaza).camino.includes(puerta))
 assert(v.ruta(inicio,plaza).camino.filter(k=>k.startsWith('tablero:')).length>90)
 assert.equal(red.bloqueo(-73.6,519.36,'calle'),'obstáculo')
})
test('A* con distancias 3D y Dijkstra dan la misma longitud. Ida y vuelta',()=>{
 let n=0,coste=0,base=0
 for(const [,x,z] of destinos){
  const q=v.cerca(x,z,3)
  const p=v.ruta(inicio,q?.id,false,'astar'),r=v.ruta(inicio,q?.id,false,'dijkstra')
  if(!p){assert(!r);continue}
  assert(Math.abs(p.metros-r.metros)<.00001)
  assert(Math.abs(p.metros-v.ruta(q.id,inicio).metros)<.00001)
  n++;coste+=p.visitas;base+=r.visitas
 }
 assert(n>=9&&coste<base);console.log('Extracciones A* y Dijkstra',coste,base)
})
test('No reutilizar el camino tras cerrar temporalmente el arco',()=>{
 const first=v.ruta(inicio,plaza)
 assert.equal(v.ruta(inicio,plaza),first)
 v.cerrar(puerta)
 assert(!v.ruta(inicio,plaza)?.camino.includes(puerta))
 v.cerrar(puerta,false)
 assert.equal(v.ruta(inicio,plaza).metros,first.metros)
})
test('Cancelar y cambiar el destino a mitad de tramo no teletransporta ni consume saldo',()=>{
 const a=caminante(v)
 assert(a.ir(plaza));a.avanzar(42.15);a.cancelar()
 const p={...a.punto};a.avanzar(60);assert.deepEqual(a.punto,p)
 assert(!a.ir('inexistente'));assert(a.ir(puerta));assert.deepEqual(a.punto,p)
 a.avanzar(.01);assert(Math.hypot(p.x-a.punto.x,p.z-a.punto.z)<.011)
 a.avanzar(1000);assert.equal(a.nodo.id,puerta);assert.equal(a.cola.length,0)
})
test('Grafo simétrico, pasos validados y ninguna conexión vertical con el túnel',()=>{
 assert.equal(v.componentes.reduce((a,b)=>a+b),v.nodos.size)
 for(const e of v.aristas){
  const a=v.nodos.get(e.a),b=v.nodos.get(e.b)
  assert(a.salidas.some(t=>t[0]===e.b)&&b.salidas.some(t=>t[0]===e.a))
  if((a.nivel==='inferior')!==(b.nivel==='inferior')){assert.equal(e.id,'litoral:rampa');assert(Math.abs(a.y-b.y)<.2);assert(Math.max(a.x,b.x)<-130)}
  assert(e.longitud>0&&Number.isFinite(e.longitud))
  assert(e.pendiente<=.25||e.tipo==='steps')
 }
})
test('Desmontar una cubierta no modifica el terreno ni el paso peatonal',()=>{
 const p=v.ruta(inicio,plaza).metros
 for(const [id,x,z] of [['capilla',0,9.57],['santa-maria',-87.86,680.5],['claustros-sf',116,628]]){
  const h=suelo(x,z)
  for(const on of [true,false]){
   roofs.toggle(id,on);roofs.update(.6,{a:1,elev:.8})
   assert.equal(h,suelo(x,z));assert.equal(v.ruta(inicio,plaza,false,'astar').metros,p)
  }
 }
})
test('Los muros cierran las dos caras laterales bajo las losas sin tapar la boca',async()=>{
 const {T,scene}=await import('./escena29.mjs')
 const paso=scene.getObjectByName('Paso_inferior_Ponte')
 scene.updateMatrixWorld(true)
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,1),0,.41)
 for(const [x,z] of [[-71.25,496.2],[-60.7,491.6]])for(let y=-1.3;y<.4;y+=.15){
  ray.ray.origin.set(x,y,z-.2)
  assert(ray.intersectObject(paso).length>0,[x,y,z].join(','))
 }
})

test('Los cortes de cimentación corresponden a desvíos del apoyo superiores a 1 cm',()=>{
 const b=JSON.parse(fs.readFileSync('Barrido-0320.json'))
 const ids=Object.keys(b.apoyos)
 assert(ids.length>0)
 const porCelda=fs.readFileSync('Atlas-0320.csv','utf8').trim().split(/\r?\n/).slice(1).flatMap(f=>f.split(';')[7].split(' ').filter(Boolean))
 assert.deepEqual(ids.sort(),porCelda.sort())
 for(const h of Object.values(b.apoyos))assert(Number.isFinite(h)&&h>.01)
})
