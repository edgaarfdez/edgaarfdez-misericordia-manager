import test from 'node:test'
import assert from 'node:assert/strict'
import {circulacion35} from '../../trafico35.mjs'
import {crearPiloto45,permitido,ID45} from '../coche/piloto45.mjs'
import {validarPiloto} from '../coche/validar45.mjs'
const mundo=()=>circulacion35(null,60,[],()=>0)
function corre(t,c,seg,cada){let q=c.pose();for(let i=0;i<seg*20;i++){t.paso(.05,12,[]);c.paso(.05);const p=c.pose(.05);const d=Math.hypot(p.x-q.x,p.z-q.z);assert(d<1.3,`salto de ${d.toFixed(2)} m en ${c.g.modo} S=${c.g.S.toFixed(1)}`);q=p;if(cada?.(p)===false)return i/20;if(['aparcado','detenido'].includes(c.g.modo))return i/20}return -1}
test('De casa al muelle, y vuelta a casa sin saltos',()=>{
 const t=mundo(),c=crearPiloto45({trafico:t});c.sube();assert.equal(c.ir({nombre:'Muelle',x:60,z:480}),'');assert(c.g.fin.plaza?.startsWith('E'))
 const s=corre(t,c,900);assert(s>0,'no llega: '+c.g.modo+' '+c.g.S);assert.equal(c.g.modo,'aparcado');assert.match(c.g.plaza,/^E/);assert.equal(t.parking.plazas.find(p=>p.id===c.g.plaza).auto,ID45);assert.equal(t.autos.filter(a=>a.propio).length,0)
 c.ir({nombre:'Casa',x:-19,z:2});const v=corre(t,c,1200);assert(v>0,'no vuelve: '+c.g.modo+' '+c.g.S.toFixed(1));assert.equal(c.g.plaza,'casa');assert(!t.parking.plazas.some(p=>p.auto===ID45))
 console.log('ida',s.toFixed(0),'s · vuelta',v.toFixed(0),'s')
})
test('Destino lejos de aparcamiento: parada permitida, se baja y el coche aparca solo',()=>{
 const t=mundo(),c=crearPiloto45({trafico:t});c.sube();const p={nombre:'Porta de Carlos V',x:-72,z:512};c.ir(p);if(c.g.fin.S==null)return assert(c.g.fin.plaza)
 corre(t,c,900);assert.equal(c.g.modo,'detenido');assert(permitido(c.g.S));c.baja();for(let i=0;i<80;i++){t.paso(.05,12,[]);c.paso(.05)}corre(t,c,900);assert.equal(c.g.modo,'aparcado')
})
test('Parar, cambiar de destino, saltar y guardar a mitad de viaje',()=>{
 const t=mundo(),c=crearPiloto45({trafico:t});c.sube();c.ir({nombre:'Muelle',x:60,z:480});corre(t,c,120,()=>c.g.modo!=='carril'||c.g.S<30);assert.equal(c.parar(),'Pararé en el próximo sitio permitido');corre(t,c,900);assert.equal(c.g.modo,'detenido');assert(permitido(c.g.S))
 c.ir({nombre:'Casa',x:-19,z:2});for(let i=0;i<400;i++){t.paso(.05,12,[]);c.paso(.05)}const g=c.guardar();validarPiloto(g);const lista=t.guardar();assert(!lista.lista.some(a=>a.id===ID45))
 const t2=circulacion35(lista,60,[],()=>0),c2=crearPiloto45({trafico:t2,guardado:g});const a=c.pose(),b=c2.pose();assert(Math.hypot(a.x-b.x,a.z-b.z)<1.5);assert(t2.autos.filter(a=>a.propio).length<=1)
 assert(c2.saltar()>5);assert.equal(c2.g.plaza,'casa');assert.equal(t2.autos.filter(a=>a.propio).length,0)
})
test('Estados dañados se rechazan',()=>{for(const g of [{v:2},{v:1,modo:'vuela',S:0,d:0,vel:0},{v:1,modo:'aparcado',S:0,d:0,vel:0,plaza:'jardín'},{v:1,modo:'carril',S:-4,d:0,vel:0}])assert.throws(()=>validarPiloto(g))})
