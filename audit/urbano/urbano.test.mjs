import {createHash} from 'node:crypto'
// Validación urbana permanente. npm run test:urbano
import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {auditarTodo,auditarInmueble,ocupante,filas,resumen} from './auditar.mjs'
import {suelo,district,city} from '../escena29.mjs'
import {malla} from '../huella32.mjs'
import {dentro,protegido,PUENTE} from './ambito.mjs'
import {estado,clave} from './puertas.mjs'
const lee=f=>JSON.parse(readFileSync(f)),conocidos=lee('audit/urbano/conocidos.json')
const lista=auditarTodo(),zona=lista.filter(r=>!r.protegido)
test('Ningún inmueble autorizado con incidencias críticas o graves',()=>{
 console.log(JSON.stringify(resumen(zona).grados))
 assert.deepEqual(zona.filter(r=>['Crítico','Grave'].includes(r.grado)).map(r=>r.id+' '+Object.keys(r.incidencias)),[])
})
test('Ventanas y puertas sobre la rasante, muros apoyados',()=>{
 for(const k of ['ventana enterrada','ventana parcialmente enterrada','puerta enterrada','puerta hundida','muro sin apoyo','sin puerta practicable'])
  assert.equal(zona.reduce((s,r)=>s+(r.incidencias[k]||0),0),0,k)
})
test('Juntas de la rasante entre bloques y cuadrículas por debajo de 1 cm',()=>{
 let m=0
 for(let x=-400;x<460;x+=1.5)for(let k=167;k<290;k++){
  m=Math.max(m,Math.abs(suelo(x,3*k-.001)-suelo(x,3*k+.001)),Math.abs(suelo(3*k-700-.001,x+700)-suelo(3*k-700+.001,x+700)))
 }
 assert(m<.01,String(m))
})
test('Misericordia y puente idénticos a la referencia, salvo la arquitectura autorizada',()=>{
 // protegida.json (0.36.12) se conserva intacta. protegida39.json es la huella objeto a objeto de 0.38.1 (22af2e9), previa a la reconstrucción arquitectónica.
 // Excepción nominal en ambito.json > autorizado39: cualquier otro objeto o archivo distinto sigue siendo un fallo.
 const f=path.join(mkdtempSync(path.join(tmpdir(),'urb-')),'p.json')
 execFileSync(process.execPath,['--max-old-space-size=6000','audit/urbano/huella_protegida.mjs',f])
 // 0.42: protegida41_entrega.json es la huella de la fase I entregada (1f5e2c2); protegida42.json, la de la fase II, que se exige íntegra.
 const a=JSON.parse(readFileSync('audit/urbano/protegida41_entrega.json')),b=JSON.parse(readFileSync(f))
 // 0.47: el exterior de la casa del presidente (ambito.json > autorizado47). Igual que abajo: se exige su huella exacta y el resto se compara con la anterior.
 {const p47=JSON.parse(readFileSync('audit/urbano/protegida47.json')).objetos,p45=JSON.parse(readFileSync('audit/urbano/protegida45.json')).objetos;assert.deepEqual(Object.keys(p47),JSON.parse(readFileSync('audit/urbano/ambito.json')).autorizado47.objetos);for(const k in p47){assert.deepEqual(b.objetos[k],p47[k],k);b.objetos[k]=p45[k]}}
 // 0.46: un asiento del columpio pasa a moverse (ambito.json > autorizado46). Se exige su huella exacta y se devuelve la anterior para el resto de la comparación.
 for(const [k,v] of Object.entries(JSON.parse(readFileSync('audit/urbano/protegida46.json')).objetos)){assert.deepEqual(b.objetos[k],v,k);b.objetos[k]=(JSON.parse(readFileSync('audit/urbano/protegida44.json')).objetos[k]??JSON.parse(readFileSync('audit/urbano/protegida42.json')).objetos[k])}
 // 0.48: las rayas de aparcamiento de la Travesía da Marina pasan a azul (ambito.json > autorizado48). Se exige su huella exacta y se devuelve la anterior para el resto de la comparación.
 for(const [k,v] of Object.entries(JSON.parse(readFileSync('audit/urbano/protegida48.json')).objetos)){assert.deepEqual(b.objetos[k],v,k);b.objetos[k]=JSON.parse(readFileSync('audit/urbano/protegida45_viveiro.json')).objetos[k]}
 const {autorizado39:si,autorizado40:si40,autorizado41:si41,autorizado42:si42,autorizado44:si44,autorizado45_viveiro:si45}=JSON.parse(readFileSync('audit/urbano/ambito.json')),libre=k=>k.startsWith('zona40/')||si45.objetos.includes(k)||si44.objetos.includes(k)||si42.objetos.includes(k)||si.inmuebles.includes(/^inmueble (\S+)/.exec(k)?.[1])||si.objetos.includes(k.split('/')[0])
 const quita=(o,f)=>Object.fromEntries(Object.entries(o).filter(([k])=>!f(k)))
 Object.assign(a.objetos,Object.fromEntries(Object.entries(JSON.parse(readFileSync('audit/urbano/protegida45.json')).objetos).filter(([k])=>a.objetos[k])))
 assert.deepEqual(quita(b.objetos,libre),quita(a.objetos,libre))
 // 0.38.3: la única diferencia con la fase II es la baja del poste genérico de semáforo (tres cajas, 30 triángulos), sustituido por vehiculos43/infra43.js.
 // Y la acera que faltaba en el estribo este (fase2/estribo43.mjs), 52 triángulos en el lote de la fase II.
 // 0.44: Punto Cero cambia once lotes de esta zona (ambito.json > autorizado44) y su huella exacta queda en protegida44.json; el resto sigue siendo el de la fase II.
 const f2=JSON.parse(readFileSync('audit/urbano/protegida42.json')).objetos,f44=JSON.parse(readFileSync('audit/urbano/protegida44.json')).objetos,cambia=k=>si44.objetos.includes(k)
  // 0.45: Viveiro Real cambia los objetos nominales de autorizado45_viveiro, cuya huella exacta queda en protegida45_viveiro.json (null: retirado). El resto, como en la fase II o Punto Cero.
  // La vivienda del presidente solo cambia las hojas del portón, abiertas hacia el patio: su lote, con las dos operaciones unidas, tiene la huella exacta de protegida45.json.
  const f45=JSON.parse(readFileSync('audit/urbano/protegida45_viveiro.json')).objetos,porton=JSON.parse(readFileSync('audit/urbano/protegida45.json')).objetos,de45=k=>si45.objetos.includes(k)
  for(const k in porton){assert(de45(k));assert.equal(porton[k].triangulos,f45[k].triangulos);f45[k]=porton[k]}
  for(const k of si45.objetos)assert.deepEqual(b.objetos[k]??null,f45[k],k)
 assert.deepEqual(quita(b.objetos,k=>cambia(k)||de45(k)),quita(f2,k=>cambia(k)||de45(k)));assert.deepEqual(quita(b.objetos,k=>!cambia(k)||de45(k)),quita(f44,de45))
 const h=JSON.parse(readFileSync('audit/urbano/protegida.json')).archivos,ref=JSON.parse(readFileSync('audit/grafico38/protegida.json'))
 for(const k in h)if(!ref.archivosConCambioGrafico.includes(k)&&!si.archivos.includes(k)&&!si40.archivos.includes(k)&&!si41.archivos.includes(k)&&!si42.archivos.includes(k)&&!si44.archivos.includes(k)&&!si45.archivos.includes(k))assert.equal(createHash('sha256').update(readFileSync(k)).digest('hex'),h[k],k)
})

// ---- Fase 2
test('El auditor detecta edificios hundidos y flotantes inyectados a propósito',()=>{
 for(const id of conocidos.muestra){
  const row=filas.find(r=>r[0]===id)
  for(const [dy,causas] of [[-2,['ventana enterrada','ventana parcialmente enterrada','puerta enterrada']],[1.2,['muro sin apoyo','puerta elevada sin acceso','umbral desajustado','sin puerta practicable']]]){
   const g=district([row],true);g.position.y+=dy
   const r=auditarInmueble(row,g)
   assert(['Crítico','Grave'].includes(r.grado),id+' '+dy+' '+r.grado)
   assert(Object.keys(r.incidencias).some(k=>causas.includes(k)),id+' '+dy+' '+Object.keys(r.incidencias))
  }
 }
})
test('Escalinatas: peldaños regulares, unidas a sus dos calles y transitables',()=>{
 const T=lee('escaleras.json'),red=city.redPeatonal(),err=new Set(lee('pasos32.json').errores),f=malla(),mal=[]
 for(const t of T){
  const h=[t.cotas[0],...t.e.map(e=>e[2])]
  for(let i=1;i<h.length;i++)if(h[i]-h[i-1]<.05||h[i]-h[i-1]>.19)mal.push(t.id+' contrahuella '+(h[i]-h[i-1]).toFixed(3))
  t.e.forEach(([a,b],i)=>{if(b-a<.24)mal.push(t.id+' huella '+(b-a).toFixed(2));if(i&&Math.abs(a-t.e[i-1][1])>.002)mal.push(t.id+' hueco entre peldaños')})
  // Los dos extremos enrasan con el pavimento de la calle a la que llegan.
  const [ini,fin]=t.sube>0?[t.eje[0],t.eje.at(-1)]:[t.eje.at(-1),t.eje[0]],[pre,ult]=t.sube>0?[t.eje[1],t.eje.at(-2)]:[t.eje.at(-2),t.eje[1]]
  for(const [p,q,y] of [[ini,pre,t.cotas[0]],[fin,ult,t.cotas[1]]]){
   const L=Math.hypot(p[0]-q[0],p[1]-q[1]),X=p[0]+(p[0]-q[0])*.35/L,Z=p[1]+(p[1]-q[1])*.35/L,m=f(X,Z,suelo(X,Z)+.12,.02)
   if(Math.abs((m.piso??suelo(X,Z))-y)>.32)mal.push(t.id+' extremo a '+((m.piso??suelo(X,Z))-y).toFixed(2))
  }
  red.aristas.forEach((e,i)=>{if(e.id===t.id&&err.has(i)&&!conocidos.aristasEscalera.includes(i))mal.push(t.id+' arista '+i+' bloqueada')})
 }
 assert.deepEqual(mal,[])
})
test('Muros: con base bajo tierra, coronación continua, foto y sin invadir edificios',()=>{
 const mal=[]
 for(const m of lee('muros_doc.json')){
  if(!m.foto)mal.push(m.id+' sin foto')
  m.p.forEach((q,i)=>{
   const [x,z,alto,pie,dx,dz]=q
   if(suelo(x-dx*.4,z-dz*.4)<pie-.45)mal.push(m.id+' base al aire en '+i)
   if(alto+(m.libre??.1)-pie<.3)mal.push(m.id+' sin altura en '+i)
   if(i&&Math.abs(alto-m.p[i-1][2])>1.2)mal.push(m.id+' coronación partida en '+i)
   if(i&&i<m.p.length-1&&ocupante(x-dx*.1,z-dz*.1))mal.push(m.id+' dentro de un edificio en '+i)
   if(protegido(x,z))mal.push(m.id+' en zona protegida')
  })
 }
 assert.deepEqual(mal,[])
})
test('Puertas: ninguna nueva sin umbral ni recorrido a pie',()=>{
 const f=path.join(mkdtempSync(path.join(tmpdir(),'urb-')),'d.json')
 execFileSync(process.execPath,['--max-old-space-size=6000','audit/urbano/accesos.mjs',f])
 const l=lee(f),ya=new Set(conocidos.puertas),nuevas=l.filter(p=>estado(p)!=='conectada'&&!ya.has(clave(p))).map(p=>clave(p)+' '+estado(p))
 // 0.38 tenía 1114; 0.39 retira portales inferidos que las fotos no muestran.
 assert(l.length>=1050,'puertas '+l.length);assert.deepEqual(nuevas,[])
})
test('Cimientos: ningún lado libre nuevo con más de 3 m de muro ciego',()=>{
 execFileSync(process.execPath,['--max-old-space-size=6000','audit/urbano/cimientos.mjs'])
 const ya=new Set(conocidos.muroCiego),l=lee('audit/urbano/resultados/cimientos.json').filter(q=>q.ciego>3).map(q=>q.id+':'+q.n+':'+q.j)
 assert.deepEqual(l.filter(k=>!ya.has(k)),[])
})
test('La máscara protege capilla, barrio, puente y paso inferior',()=>{
 for(const [x,z] of [[0,0],[-1.5,12],[40,-30],[-87,420],[-87,300],[-80,490]])assert(protegido(x,z),x+','+z)
 for(const [x,z] of [[-51,575],[79,645],[-88,694],[-67,795]])assert(!protegido(x,z),x+','+z)
 assert(PUENTE.length>=4&&dentro(-80,400,PUENTE))
})
