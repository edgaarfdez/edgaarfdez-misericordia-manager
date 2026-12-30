import test from 'node:test'
import assert from 'node:assert/strict'
import {crearCoche41} from './coche41.mjs'
import {COCHE} from './fisica.mjs'

// Calle recta a lo largo de z en x=0; el suelo sube un 2 % hacia +z
const calle={largo:200,en:s=>({x:0,y:(s-100)*.02,z:s-100,s})}
const mundo=({muro=()=>false,estorbo=()=>null}={})=>{
 const guardado={}
 const col={preparar(){},suelo:(x,z)=>z*.02,apartar:(x,z,y,r)=>{const c=muro(x,z,r);return {x:c?x+.1:x,z,choque:c}}}
 const vida={coche41:()=>guardado.c,ponerCoche41:o=>{guardado.o=o;guardado.c={x:o.p.x,y:o.p.y,z:o.p.z,rumbo:o.rumbo}},estorbo}
 return {guardado,coche:crearCoche41({col,vida:()=>vida,vias:[calle]})}
}

test('aparca junto a la calle, fuera del carril y orientado con ella',()=>{
 const {coche,guardado}=mundo()
 assert.ok(coche.aparcar({x:6,y:0,z:3}))
 const p=coche.dibujo.p;assert.ok(Math.abs(p.x)>=1.9&&Math.abs(p.x)<4,'x='+p.x);assert.ok(Math.abs(p.z-3)<20)
 assert.ok(Math.abs(Math.sin(coche.estado.rumbo))<1e-6,'paralelo al carril');assert.equal(guardado.o,coche.dibujo)
})
test('recupera el coche donde se dejó',()=>{
 const m=mundo();m.coche.aparcar({x:6,y:0,z:3});m.coche.estado.x=7;m.coche.sincronizar()
 const otro=crearCoche41({col:{preparar(){},suelo:()=>0,apartar:(x,z)=>({x,z})},vida:()=>({coche41:()=>m.guardado.c,ponerCoche41(){},estorbo:()=>null}),vias:[calle]})
 assert.ok(otro.recuperar());assert.equal(otro.estado.x,7)
})
test('solo ofrece subir cuando se está pegado a la carrocería',()=>{
 const {coche}=mundo();coche.aparcar({x:6,y:0,z:0});const {x,z}=coche.estado
 assert.ok(coche.junto({x:x+COCHE.ancho/2+.6,y:coche.estado.y,z}))
 assert.ok(!coche.junto({x:x+COCHE.ancho/2+2,y:coche.estado.y,z}))
 assert.ok(!coche.junto({x:x+COCHE.ancho/2+.6,y:coche.estado.y+4,z}),'en otra planta no')
})
test('se baja por el lado del conductor y, si está tapado, por el otro',()=>{
 const libre=mundo();libre.coche.aparcar({x:6,y:0,z:0});const c=libre.coche.estado
 const lado=p=>Math.sign((p.x-c.x)*Math.cos(c.rumbo)-(p.z-c.z)*Math.sin(c.rumbo))   // +1: izquierda
 assert.equal(lado(libre.coche.salida()),1)
 const izq=libre.coche.salida()
 const tapado=mundo({muro:(x,z,r)=>r>.25&&Math.hypot(x-izq.x,z-izq.z)<.4});tapado.coche.aparcar({x:6,y:0,z:0})
 assert.equal(lado(tapado.coche.salida()),-1)
 const preso=mundo({muro:(x,z,r)=>r>.25});preso.coche.aparcar({x:6,y:0,z:0});assert.equal(preso.coche.salida(),null)
})
test('muros, coches y vecinos cuentan como obstáculo',()=>{
 const m=mundo({muro:x=>x>5,estorbo:(x,z)=>z>50?{x:0,z:1}:null});m.coche.aparcar({x:6,y:0,z:0})
 assert.equal(m.coche.choca(-3,0,0),0);assert.ok(m.coche.choca(5,0,0)>0);assert.ok(m.coche.choca(-3,49,0)>0)
})
test('al conducir avanza, sigue la cota del suelo, mueve las ruedas y guarda la posición',()=>{
 const {coche,guardado}=mundo();coche.aparcar({x:6,y:0,z:0});const z=coche.estado.z,s=coche.dibujo.s,dir=Math.cos(coche.estado.rumbo)
 for(let i=0;i<120;i++)coche.conducir({avance:1},1/60)
 assert.ok((coche.estado.z-z)*dir>3);assert.ok(Math.abs(coche.dibujo.p.y-coche.estado.z*.02)<1e-3);assert.ok(coche.dibujo.s>s)
 assert.ok(Math.abs(guardado.c.z-coche.estado.z)<1e-9)
 const q=coche.dibujo.via.en(coche.dibujo.s+1);assert.ok(Math.abs(Math.hypot(q.x-coche.dibujo.p.x,q.z-coche.dibujo.p.z)-1)<1e-9)
})

test('no aparca subido a la acera',()=>{
 // Acera 12 cm por encima de la calzada a la derecha del sentido de la marcha (x<-1.5)
 const col={preparar(){},suelo:(x,z)=>z*.02+(x<-1.5?.12:0),apartar:(x,z)=>({x,z})}
 const coche=crearCoche41({col,vida:()=>({ponerCoche41(){},estorbo:()=>null}),vias:[calle]})
 assert.ok(coche.aparcar({x:-6,y:0,z:0}));assert.ok(coche.estado.x>1.5,'x='+coche.estado.x)
})

test('aparca donde se puede arrancar: con vía libre por delante',()=>{
 // Poste junto al bordillo a la derecha, tres metros por delante del primer hueco
 const poste=(x,z)=>Math.hypot(x+2.1,z-.5)<.2
 const col={preparar(){},suelo:(x,z)=>z*.02,apartar:(x,z,y,r)=>poste(x,z)?{x:x+.1,z}:{x,z}}
 const coche=crearCoche41({col,vida:()=>({ponerCoche41(){},estorbo:()=>null}),vias:[calle]})
 assert.ok(coche.aparcar({x:-6,y:0,z:-4}))
 const c=coche.estado
 for(let d=0;d<=6;d+=.25)assert.equal(coche.choca(c.x+Math.sin(c.rumbo)*d,c.z+Math.cos(c.rumbo)*d,c.rumbo),0,'tropieza a '+d+' m')
})
