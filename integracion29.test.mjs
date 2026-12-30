import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {build} from 'esbuild'
import {A} from './audit/altimetria/cargar.mjs'
const json=f=>JSON.parse(fs.readFileSync(f))
test('Fuentes originales por ID Git y contrato de perímetro, gestión, cámara y tejados',()=>{
 // Exclusiones explícitas de 0310. Se conserva la firma histórica de todos los demás bytes.
 // 0.38. Deshacer uno a uno los cambios del motor gráfico (audit/grafico38/contrato.mjs) antes de comprobar la firma histórica.
 const fuente=json('audit/grafico38/world-cambios.json').reduce((s,[a,b])=>{assert.equal(s.split(a).length,2,a.slice(0,200));return s.replace(a,()=>b)},fs.readFileSync('world.js','utf8'))
 const anterior=[
   ["import {pintarPasos} from './luz37'\n", ""],
   ["  pintarPasos(scene,suelo)\n  renderer.toneMapping=T.NeutralToneMapping\n  renderer.toneMappingExposure=1.09\n  if(location.hash==='#perfil37')window.perfil37=()=>({...renderer.info.render,...renderer.info.memory})\n", ""],
   // 0.36.12. Verificar los cambios precisos de visibilidad y precarga antes de reconstruir la firma histórica.
   ["  });\n  const sincronizarCapilla=adaptarCapilla(scene,groups,capillaY,renderer,wake,camera)\n  let consecutive = false,\n", "  });\n  const sincronizarCapilla=adaptarCapilla(scene,groups,capillaY)\n  let consecutive = false,\n"],
   ["    fullRatio = 1;\n\n  const crowns = groups.town.children.filter((o) => o.isInstancedMesh);\n", "    fullRatio = 1;\n  const crowns = groups.town.children.filter((o) => o.isInstancedMesh);\n"],
   ["    renderer.setPixelRatio(next ? Math.min(fullRatio * 0.71, 0.72) : fullRatio);\n\n  }\n", "    renderer.setPixelRatio(next ? Math.min(fullRatio * 0.71, 0.72) : fullRatio);\n    for (const obj of crowns) obj.visible = !next;\n  }\n"],
   ["    }\n    groups.detail.visible = !inside && v < 120 && level > 0;\n    groups.house.visible = (!inside || v > 19) && now.elev > 0.1;\n", "    }\n    groups.detail.visible = !inside && v < 34 && level > 0;\n    groups.house.visible = (!inside || v > 19) && now.elev > 0.1;\n"],
   ["      interactive = dirty && !reduce && !peaton?.enRuta;\n      wake();\n    }\n", "      interactive = dirty && !reduce && !peaton?.enRuta;\n      wake();\n      groups.detail.visible = false;\n    }\n"],
   ["      );\n      obj.visible = v < 105 && obj.count > 0;\n    }\n", "      );\n      obj.visible = !coarse && v < 38 && obj.count > 0;\n    }\n"],

   // 0.36.10. Comprobar y descontar solo las tres conexiones ambientales.
   ["import {espejo} from './espejo3610'\n", ""],
   ["    const alturaMar=setTide(reduce?0:t,night,level,dt)\n    if(ambiente.transicionMar&&!menu&&!inside)wake()\n", "    setTide(reduce?0:t,night,level)\n"],
   ["    }else {\n      espejo(renderer,scene,camera,alturaMar,menu||inside?0:level,t,ambiente.reflejos)\n      renderer.render(scene,camera)\n    }\n", "    }else renderer.render(scene, camera);\n"],

   ["  roofs.register({\n    id:\"san-francisco\",nombre:\"San Francisco\",landmark:5,\n    marco:{X0:74.22,Z0:616.82,A:-.23},rect:[-14.2,15.7,-2.4,57.7],\n    suelo:6.60,luz:12,factor:.33,minCorte:2.9,maxCorte:8,poche:null,\n    ocultar:()=>[city.part(\"151229065\",\"cubierta\")],\n    cortar:()=>[city.part(\"151229065\",\"estructura\")],\n    mostrar:()=>[]\n  })\n",""],
   // Revertir solo los cambios previstos de calidad, cámara y luces para comprobar la base.
   ["  let opciones35={}\n  function quality(q,opciones=opciones35) {\n    opciones35=opciones", "  function quality(q) {"],
   ["    ratio*=opciones.resolucion35??1\n    renderer.setPixelRatio(ratio);\n    renderer.shadowMap.enabled = opciones.sombras35==null ? level>0 : !!opciones.sombras35;", "    renderer.setPixelRatio(ratio);\n    renderer.shadowMap.enabled = level > 0;"],
   ["      renderer.shadowMap.enabled = opciones35.sombras35==null ? level>0 : !!opciones35.sombras35;", "      renderer.shadowMap.enabled = level > 0;"],
   ["      peaton.restaurar()", "      peaton.localizar(-1,12.5,16)"],
   ["  altarLight.position.set(.25, 4.52 + capillaY, -1.55);", "  altarLight.position.set(0.5, 4.52 + capillaY, -5.7);"],
   ["          Object.assign(goal,id==='altar'?{x:0,z:-4.2,y:capillaY+3.45,a:-.08,elev:.44,v:8.6}", "          Object.assign(goal,id==='altar'?{x:0,z:-4.6,y:2.4,a:0.06,elev:0.62,v:11}"],
   ["        if(id==='titular-ecce'||id==='titular-clemencia'){\n          view(false);roofs.toggle('capilla',true)\n          Object.assign(goal,id==='titular-ecce'?{x:2,z:-3.35,y:capillaY+1.9,a:-.79,elev:.42,v:3.3}:{x:1.55,z:-4.38,y:capillaY+1.9,a:-.19,elev:.38,v:3.5})\n          wake();return\n        }\n        if(id==='interior'||id==='altar'){", "        if(id==='interior'||id==='altar'){"],

   // 0.36.0. Reconstruir para esta comparación la inscripción antigua de los claustros.
   ["  // 0.36.0: la cubierta de los claustros de San Francisco permanece fija.\n", "  // 0.25.0: claustros del convento de San Francisco (galerías y patios desde la cámara isométrica).\n  {\n    roofs.register({\n      id: \"claustros-sf\", nombre: \"Claustros de San Francisco\", landmark: 11,\n      marco: SF, rect: [5.6, 68.6, -.8, 43.6],\n      suelo: cotaConvento(suelo), luz: 21, factor: 0.34, minCorte: 2.9, maxCorte: 7.4, poche: 0xe8e3d6,\n      ocultar: () => [city.part(\"r3394133\", \"cubierta\")],\n      cortar: () => [city.part(\"r3394133\", \"estructura\")],\n      mostrar: () => [],\n    });\n  }\n"],
   ["import { build } from \"./model\";", "import { SF } from \"./sanfrancisco\";\nimport { cotaConvento } from \"./convento\";\nimport { build } from \"./model\";"],
   ['import {ambiente34} from "./ambiente31"\n',''],
   ['    if(!menu&&!inside)ambiente34(scene,sky,sun,dt,range,f.radius,reduce,level)\n',''],
   // Revertir únicamente las conexiones de 0.33 antes de comprobar la huella histórica.
   ["Viveiro-0366.json", "Viveiro-0320.json"],
   ["version: \"0.36.6\"", "version: \"0.32.0\""],
   ["    carrera(opciones){\n      if(peaton?.id!==opciones.perfil.id){\n        peaton?.destruir()\n        peaton=paseo32({city,scene,goal,wake,groups,...opciones})\n      }\n      window.__movilidad=()=>peaton.inspeccion(camera)\n      peaton.localizar(-1,12.5,16)\n    },\n    iniciarPaseo(t,destino){\n      stop();peaton.seleccionar(destino)\n    },\n    get vida(){return peaton},", "    iniciarPaseo(t){\n      view(false)\n      peaton=paseo32({city,scene,goal,wake,t,salir:salir32})\n    },"],
   ["      if(peaton?.elegir(ray)){start=null;return}", "      if(peaton){peaton.elegir(ray);start=null;return}"],
   ["      interactive = dirty && !reduce && !peaton?.enRuta;", "      interactive = dirty && !reduce;"],
   ["    const detalle=sincronizarCapilla(roofs.activo('capilla'),night,level)\n    canvas.dataset.interior=detalle?'modulo':'base'\n    const extent=v>60", "    const extent=v>60"],
   ["    if(!menu)peaton?.actualizar(t,now,night,level,camera)", "    peaton?.actualizar(t)"],
   ["  const sincronizarCapilla=adaptarCapilla(scene,groups,capillaY)\n  let consecutive = false,", "  let consecutive = false,"],
   ["function salir32(){peaton?.salir()}", "function salir32(){peaton?.destruir();peaton=null;wake()}"],
   ["import {adaptarCapilla} from './interior33'\nimport {paseo32}", "import {paseo32}"],

   ["import {paseo32} from './paseo32'\nimport {ambiente,atmosfera}", "import {ambiente,atmosfera}"],
   ["  let peaton\n  function salir32(){peaton?.destruir();peaton=null;wake()}\n  let probeStart = null;", "  let probeStart = null;"],
   ["  function stop() {\n    if(peaton)salir32()", "  function stop() {"],
   ["    dirty = false;\n    peaton?.actualizar(t)", "    dirty = false;"],
   ["  function pan(dx, dy) {\n    peaton?.soltar()", "  function pan(dx, dy) {"],
   ["      if(peaton){peaton.elegir(ray);start=null;return}\n      if (!inside) {\n        let i = city.select(ray);", "      if (!inside) {\n        let i = city.select(ray);"],
   ["    iniciarPaseo(t){\n      view(false)\n      peaton=paseo32({city,scene,goal,wake,t,salir:salir32})\n    },\n    diagnostics() {", "    diagnostics() {"],

   ["import {ambiente,atmosfera} from './ambiente31'\n",''],
   ['    atmosfera(scene,f.x,now.y,f.z,v,reduce?0:t,level,!menu&&!inside)\n',''],
   ['setTide(reduce?0:t,night,level)','setTide(t,night)'],
   ['(ambiente.lluvia||Math.abs(now.z-314)<256&&now.x>-585&&now.x<420)','Math.abs(now.z-357)<200&&now.x>-224&&now.x<188'],
   ['level>1?80:level?145:240','level>1?65:120'],
   ['version: "0.32.0"','version: "0.11.1"'],
   ['Viveiro-0320.json','Viveiro-050.json']
 ].reduce((s,[a,b])=>{assert.equal(s.split(a).length,2,a);return s.replace(a,b)},fuente)
 const original=Buffer.from(anterior.replace("import {recorrido29} from './recorrido29.mjs'\n",'').replace("  const path = recorrido29(T,routePath,transitable);\n","  const path = new T.CurvePath();\n  routePath.slice(1).forEach(([x, z], i) => {\n    const [u, v] = routePath[i];\n    path.add(\n      new T.LineCurve3(\n        new T.Vector3(u, transitable(u, v).y + 0.93, v),\n        new T.Vector3(x, transitable(x, z).y + 0.93, z),\n      ),\n    );\n  });\n"))
 assert.equal(createHash('sha1').update('blob '+original.length+'\0').update(original).digest('hex'),'196adb3a41856ade7ad23c05fc47fe302a824196')
 for (const [f,id] of [
 [
  "atlas.geojson",
  "33b69f1bb602b9c574b94b5c33d39a9d5590a669"
 ],
 [
  "limite.geojson",
  "42458921feffae2a6edaf43bafd9e71566682894"
 ],
 [
  "city.json",
  "a89b51903e940f3ee5f419b0592e014fd6d44c37"
 ],
 [
  "store.js",
  // 0.39.4: Astra comprime las partidas de censos grandes (6862c5b). Firma actualizada a propósito.
  // Núcleo estable sustituye d18686ac897bc489b062ed50d5f21f8bbeb9c3fe. Contrato de respaldo en audit/nucleo/estable.test.mjs.
  "e11fca9d2a75aec3c97f84ed690675278ffae695"
 ],
 [
  "sectores/itinerario.json",
  "9e7adc84d19699c737d6f873e8c93a740eedaf74"
 ],
 [
  "lodeiro28.json",
  "9e4034822ba2827258936b275aeba14f6b5d59a7"
 ],
 [
  "este27.json",
  "1c18e05472d375f8c7b6b46741535ffc846e29f3"
 ],
 [
  "Edificios-0280.csv",
  "06ed83f2457beeda509521d9ab073a4079737931"
 ],
 [
  "Cuadriculas-0280.csv",
  "e7f7bad162b1031aefb9123911a913561682236e"
 ],
 [
  "altimetria/terreno.bin",
  "7ee9b57242e37c33dee5acd40114c4f860fdb367"
 ],
 [
  "altimetria/terreno.json",
  "4ffc55a4632f20cbb784109b48c0797fbeaa6883"
 ],
 [
  "altimetria_nucleo.mjs",
  "96a2f06d251fe550c01c9236cf3b9692d9dfbf61"
 ],
 [
  "tejados.js",
  "16fb5a0751e9c487f4433ed2a7d59d282a6934dd"
 ]
]) {
   const b=fs.readFileSync(f)
   assert.equal(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),id,f)
 }
})
test('64 celdas, 43 intervenidas incluidas 7 perfeccionadas y 752 IDs únicos',()=>{
 const rows=json('atlas.geojson').features.map(f=>f.properties)
 const ids=rows.flatMap(r=>r.edificios)
 assert.equal(rows.length,64); assert.equal(new Set(rows.map(r=>r.id)).size,64)
 const prev=rows.filter(r=>r.estado!=='Pendiente')
 assert.equal(prev.length,43)
 assert.equal(fs.readFileSync('Cuadriculas-0280.csv','utf8').match(/^[A-H][1-8];Perfeccionada;/gm).length,7)
 assert.equal(ids.length,752);assert.equal(new Set(ids).size,752)
 for(const c of ['A6','A7','B6','A8','D8','E8'])assert(prev.some(r=>r.id===c))
})
test('367 controles de la red utilizada por Claude y continuidad en los ejes de Astra',async()=>{
 assert.equal(A.meta.crs,'EPSG:25829')
 const rows=fs.readFileSync('altimetria/puntos_control.csv','utf8').trim().split(/\r?\n/).slice(1)
 const result=await build({stdin:{contents:"import './urbano25';export {transitable} from './altimetria'",resolveDir:process.cwd()},loader:{'.bin':'binary'},bundle:true,format:'esm',platform:'node',write:false})
 const {transitable}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'))
 let e=[]
 for(const row of rows){
   const q=row.split(',');if(!q[15])continue
   e.push(Math.abs(transitable(+q[2],+q[3]).y+A.Y0-Number(q[15])))
 }
 console.log('Controles, máximo frente a alt_red (m)',e.length,Math.max(...e))
 assert.equal(e.length,367);assert(Math.max(...e)<.05)
 for(const f of ['este27','lodeiro28'])for(const [id,,pts] of json(f+'.json').axes){
  for(let i=1;i<pts.length;i++){
   const [x,z]=pts[i-1],[u,v]=pts[i],n=Math.ceil(Math.hypot(u-x,v-z)*2)
   for(let j=0;j<=n;j++){
    const a=x+(u-x)*j/(n||1),b=z+(v-z)*j/(n||1)
    assert(Math.abs(A.suelo(a+.0001,b)-A.suelo(a-.0001,b))<.01,id)
    assert(Math.abs(A.suelo(a,b+.0001)-A.suelo(a,b-.0001))<.01,id)
   }
  }
 }
})
test('48 edificios específicos · cubiertas rígidas y apoyos en el lote del juego',async()=>{
 const src=fs.readFileSync('urban.js','utf8').replace('function district(', 'export function district(')
 const result=await build({stdin:{contents:src+`
 export {data,extra,rigidoEdificio,suelo,zona27,zona28}
 export {asientos} from './asiento'
 `,resolveDir:process.cwd()},loader:{'.bin':'binary'},bundle:true,format:'esm',platform:'node',write:false})
 const api=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'))
 const {data,extra,rigidoEdificio,suelo,zona27,zona28,district,usarModelo,H,asientos}=api
 let n=0,vertices=0
 for(const id of Object.keys({...zona27.models,...zona28.models})){
   const row=[...data.buildings,...extra.models].find(r=>r[0]===id).slice()
   if(extra.levels[id])row[4]=extra.levels[id]*3+.6
   const [,p,x,z,h]=row,d=rigidoEdificio(p,z,h)
   usarModelo(true);const a=district([row],true).geometry.attributes.position
   usarModelo(false);const b=district([row],true).geometry.attributes.position
   assert.equal(a.count,b.count,id);assert(a.count>0,id)
   // Desde el asiento por fachada principal (asiento.js) cada cuerpo sube o baja en bloque con su propia ancla.
   const anclas=[d,...(id==='129208828'?[0]:[]),...[...(asientos.get(id)?.values()||[])].map(q=>q.k)]
   let contact=false,clear=false
   for(let i=0;i<b.count;i++){
    const X=b.getX(i),Z=b.getZ(i),Y=b.getY(i)
    assert.equal(X,a.getX(i));assert.equal(Z,a.getZ(i));assert(Number.isFinite(Y))
    if(a.getY(i)>H(Z)+.03){assert(anclas.some(k=>Math.abs(Y-a.getY(i)-k)<.0015),id);vertices++}
    const delta=Y-suelo(X,Z)
    if(delta<=.05)contact=true
    if(delta>1)clear=true
   }
   assert(contact&&clear,id+' sin contacto o sin altura libre')
   n++
 }
 assert.equal(n,48);console.log(n,'lotes comprobados y',vertices,'vértices rígidos')
})

test('5.401 muestras de la trayectoria, mismo recorrido en planta y vehículo sobre la rasante',async()=>{
 const {recorrido29}=await import('./recorrido29.mjs')
 const T=await import('three')
 const result=await build({stdin:{contents:"import './urbano25';export {transitable} from './altimetria'",resolveDir:process.cwd()},loader:{'.bin':'binary'},bundle:true,format:'esm',platform:'node',write:false})
 const {transitable}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'))
 const {points}=json('sectores/itinerario.json')
 assert.deepEqual(points[0],points.at(-1))
 const path=recorrido29(T,points,transitable)
 let max=0
 for(let i=0;i<=5400;i++){
   const t=i/5400,p=path.getPoint(t),q=T.CurvePath.prototype.getPoint.call(path,t)
   assert.equal(p.x,q.x);assert.equal(p.z,q.z)
   const h=p.y-transitable(p.x,p.z).y
   max=Math.max(max,Math.abs(h-.93))
   assert(h>1.35/2)
 }
 assert(max<1e-8)
 console.log('Error máximo en el centro del vehículo, m',max)
})

test('Boca del paso inferior libre en las dos mallas del puente, sin descarte por shader',async()=>{
 const result=await build({stdin:{contents:`
   import {batch} from './urban'
   import {anclaPuente} from './altimetria'
   import {ponte} from './landro'
   import {PASO,PASO_ANCLA} from './urbano25'
   import * as T from 'three'
   export function rayos(fine){
     const m=ponte(()=>batch({ancla:anclaPuente(),puente:true}),fine)
     m.updateMatrixWorld(true)
     const hits=[]
     for(const z of [-.9,0,.9])for(const h of [.6,1.2,1.6]){
       const ray=new T.Raycaster(new T.Vector3(-74,PASO.suelo+PASO_ANCLA+h,488.45+z),new T.Vector3(1,0,0),0,16)
       if(ray.intersectObject(m).length)hits.push([z,h])
     }
     return hits
   }
 `,resolveDir:process.cwd()},loader:{'.bin':'binary'},bundle:true,format:'esm',platform:'node',write:false})
 const api=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'))
 for(const fine of [false,true])assert.deepEqual(api.rayos(fine),[])
})
