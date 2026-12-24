import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {city} from './escena29.mjs'
import {fresh,play,verify} from '../simulation.mjs'
import {balance} from '../engine.mjs'
import {validar,caminante,inicio} from '../rutas32.mjs'
import {poblacion,circulacion,vias} from '../movilidad33.mjs'
import {persona,turismo} from '../figuras33.mjs'
const red=validar(city.redPeatonal(),JSON.parse(fs.readFileSync('pasos32.json')))
const copia=s=>verify(JSON.parse(JSON.stringify(s)))
const convocar=(s,orden)=>play(s,{type:'convocar',orden,revision:s.revision})
const votar=(s,asunto,si=true)=>play(s,{type:'votar',id:s.junta.pendiente.id,asunto,si})
const firmar=s=>play(s,{type:'firmar',id:s.junta.pendiente.id})
test('Importar 0320, recuperar identidad y punto exacto en un tramo y rechazar un salto',()=>{
 const s=fresh();delete s.junta;delete s.presidente
 const a=caminante(red,copia(s).presidente)
 a.ir('calle:-51000:575000');a.avanzar(18.47)
 verify(s);Object.assign(s.presidente,a.guardar())
 const nueva=copia(s)
 assert.deepEqual(nueva.presidente,s.presidente)
 assert.deepEqual(caminante(red,nueva.presidente).punto,a.punto)
 assert.equal(caminante(red,{...s.presidente,extremo:inicio}).nodo.id,inicio)
 const tramo={origen:'calle:-3108:14086',extremo:'calle:-4860:14640',t:0.21026516731328918}
 assert.deepEqual(caminante(red,tramo).guardar(),tramo)
})
test('Dos accesos, una única acta y gastos, sin tope semanal',()=>{
 let s=convocar(fresh(),['campana','cruz','culto'])
 assert.throws(()=>convocar(s,['campana']))
 s=votar(s,'cruz');s=votar(copia(s),'campana');assert.throws(()=>firmar(s))
 s=votar(s,'culto')
 const id=s.junta.pendiente.id
 s=copia(firmar(s))
 assert.deepEqual([s.week,s.xp,s.members,s.satisfaction,balance(s),s.junta.actas.length,s.prepared.length],[1,5,602,71,450000,1,1])
 assert.throws(()=>play(s,{type:'firmar',id}))
 assert.throws(()=>play(s,{type:'prepare',id:'tres-gracias'}))
 for(let i=0;i<15;i++)s=firmar(votar(convocar(s,['campana']),'campana'))
 assert.equal(s.members,632);assert.equal(s.week,1)
 assert.equal(copia(play(s,{type:'advance'})).junta.actas.length,16)
})
test('Saldo insuficiente, cambio de voto, aplazar y cancelar sin doble aplicación',()=>{
 let s=play(fresh(),{type:'expense',amount:489999,category:'cultos'})
 s=votar(votar(convocar(s,['campana','cruz']),'campana'),'cruz')
 assert.throws(()=>firmar(s));assert.equal(s.members,600);assert.equal(balance(s),10001)
 s=firmar(votar(s,'campana',false));assert.equal(balance(s),5001);assert.equal(s.xp,5)
 s=convocar(s,['campana'])
 assert.equal(play(s,{type:'desconvocar',id:s.junta.pendiente.id}).junta.pendiente,null)
})
test('Nunca sustituir un acto votado ni repetir mantenimiento desde la gestión directa',()=>{
 let s=votar(convocar(fresh(),['culto']),'culto')
 s=play(s,{type:'prepare',id:'tres-gracias'});assert.throws(()=>firmar(s))
 s=votar(convocar(fresh(),['cruz']),'cruz')
 s=play(s,{type:'maintain',id:'cruz-guia'});assert.throws(()=>firmar(s))
})
test('Tráfico durante 120 s, separación, parada, arranque y estacionamiento',()=>{
 const c=circulacion(),a=c.autos[0],b=c.autos.at(-1),q=a.via.en(a.s+7)
 let min=1000,aparcado=false,salio=false
 for(let i=0;i<2400;i++){
  c.paso(.05,12,i<80?[{punto:q}]:[],()=>false)
  if(i===79)assert(a.v<.05&&a.s<21)
  if(b.s===b.via.largo)aparcado=true
  if(aparcado&&b.atras&&b.s<15)salio=true
  for(const [k,v] of c.autos.entries())for(const w of c.autos.slice(k+1)){
   const d=Math.hypot(w.p.x-v.p.x,w.p.z-v.p.z)
   min=Math.min(min,d)
   if(w.via===v.via)assert(Math.abs(w.s-v.s)>5.9)
  }
 }
 console.log('Separación mínima entre centros',min)
 assert(min>2&&aparcado&&salio&&a.s>50)
 for(const v of vias)for(let k=1;k<v.puntos.length;k++)assert(Math.abs(v.puntos[k].y-v.puntos[k-1].y)<.06)
})
test('Tráfico y población autónomos sin escribir la carrera, con actividad nocturna reducida',()=>{
 const s=fresh(),inicial=JSON.stringify(s),a=caminante(red),p=poblacion(red)
 const vista={x:0,z:13,v:18},oculto=()=>false
 const antes=p.gente.map(n=>({...n.a.punto}))
 for(let i=0;i<220;i++)p.paso(.05,vista,12,16,oculto,a,[])
 assert(p.gente.some((n,i)=>antes[i]&&Math.hypot(n.a.punto.x-antes[i].x,n.a.punto.z-antes[i].z)>2))
 assert(p.gente.every(n=>n.a.cola.every(q=>red.nodos.has(q.id))))
 const dia=p.gente.length
 for(let i=0;i<80;i++)p.paso(.05,vista,22,16,oculto,a,[])
 assert(p.gente.length<dia);assert.equal(JSON.stringify(s),inicial)
})
test('Figuras articuladas y coches con posiciones finitas y geometrías compartidas',()=>{
 for(let i=0;i<12;i++){
  const m=persona(i);m.animar(.16,1.35,1,2)
  m.root.updateMatrixWorld(true)
  for(const g of [m.root,turismo(i)])g.traverse(o=>{if(o.isMesh)assert(o.geometry.attributes.position.array.every(Number.isFinite))})
  assert.equal(m.root.children[0].children[0].geometry,persona(i).root.children[0].children[0].geometry)
 }
})

for(const speed of [1,40])test('Recorrido entre peatones y turismos a ×'+speed,()=>{
const actor=caminante(red),gente=poblacion(red),trafico=circulacion()
actor.ir('calle:-51000:575000')
let min=Infinity,crit=0,minauto=100,mins=99,sp=0,stops=0
for(let i=0;i<13000&&actor.cola.length;i++){
 const h=.05,p=actor.punto
 const visible=b=>Math.hypot(p.x-b.x,p.z-b.z)<12
 gente.paso(h,{...p,v:10},12,18,visible,actor,trafico.autos)
 trafico.paso(h,12,[actor,...gente.gente.map(n=>n.a)],visible)
 const q=actor.cola[0],giro=Math.atan2(q.x-p.x,q.z-p.z)
 const ocupado=trafico.autos.some(c=>{
   if(Math.abs(c.p.y-p.y)>1.9)return false
   const a=Math.sin(giro),b=Math.cos(giro),x=c.p.x-p.x,z=c.p.z-p.z
   return x*a+z*b>0&&x*a+z*b<3.12&&Math.abs(x*b-z*a)<1.25
 })
 for(const [k,n] of gente.gente.entries()){
  let r=n.a.punto
  const d=Math.hypot(p.x-r.x,p.z-r.z)
  if(d<.48)crit++
  min=Math.min(min,d)
  // Los peatones en niveles separados pueden compartir planta sobre el paso inferior.
  for(const u of gente.gente.slice(k+1))if(Math.abs(u.a.punto.y-r.y)<1.65)mins=Math.min(mins,Math.hypot(u.a.punto.x-r.x,u.a.punto.z-r.z))
  // La prolongación sobre el paso inferior requiere distinguir alturas.
  for(const c of trafico.autos)if(Math.abs(c.p.y-r.y)<1.9)minauto=Math.min(minauto,Math.hypot(c.p.x-r.x,c.p.z-r.z))
 }
 if(!ocupado){actor.avanzar(1.42*h*speed);sp=0}
 else {sp++;stops++;if(sp>=80)break}
}
console.log({speed,nodo:actor.nodo.id,min,crit,minauto,mins,stops})
assert.equal(actor.nodo.id,'calle:-51000:575000')
assert.equal(crit,0);assert(minauto>1.5&&mins>.52)
})

test('La silueta lejana comparte geometría y devuelve las articulaciones al acercar',()=>{
 for(let i=1;i<12;i++){
  const a=persona(i),b=persona(i),vistas=new Set()
  const ver=n=>{const m=[];n.root.traverseVisible(o=>{if(o.isMesh&&o.name!=='Contacto')m.push(o.geometry)});return m}
  const cerca=ver(a),cuenta=cerca.reduce((n,g)=>n+g.index.count,0)
  assert(cerca.length>=8)
  a.root.position.set(42,1,396);a.root.updateMatrixWorld(true)
  for(let k=0;k<28;k++){
   for(const p of [a,b])p.animar(.13,k<2?0:1.04,1,k/10,true)
   const m=ver(a)
   assert.equal(m.length,1);assert.equal(m[0],ver(b)[0]);vistas.add(m[0])
   assert.equal(m[0].index.count,cuenta)
   assert(m[0].boundingSphere.radius<1.6&&Math.abs(m[0].boundingSphere.center.z)<.65)
  }
  assert.equal(vistas.size,5)
  a.animar(.12,1,0,8,false)
  assert.deepEqual(ver(a),cerca)
 }
})
