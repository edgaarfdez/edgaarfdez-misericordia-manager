import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {crearColision} from '../../mise41/colision.js'
import {indice,puertaCercana} from '../../mundo393/proximidad.mjs'
import {llenarRejilla} from '../../grafico/rejilla.mjs'
import {sectorizar} from '../../fluido/sectores.js'

test('Censo estable, bordes y cambios de geometría, visibilidad e índice',()=>{
 const scene=new T.Scene(),g=new T.PlaneGeometry(8,8).rotateX(-Math.PI/2)
 const o=new T.Mesh(g,new T.MeshBasicMaterial())
 scene.add(o);o.position.set(16,2,4)
 const col=crearColision(scene)
 function cota(){col.preparar(16,4,true);return col.suelo(16,4,10)}
 assert.equal(cota(),2);const b=col.bloques.get('1,0')
 assert.equal(cota(),2);assert.equal(col.bloques.get('1,0'),b)
 o.visible=false;assert.equal(cota(),null)
 o.visible=true;o.position.y=3;assert.equal(cota(),3)
 g.translate(0,1,0);assert.equal(cota(),4)
 const ix=g.index;g.setIndex([]);assert.equal(cota(),null)
 g.setIndex(ix);assert.equal(cota(),4)
 scene.remove(o);assert.equal(cota(),null)
 for(let i=0;i<100;i++)col.preparar(17*i,0,true)
 assert.equal(col.bloques.size,30)
})

test('La selección conserva los empates, prioridad privada y radios en límites negativos',()=>{
 const l=[{x:-8,z:-8,radio:7,uso:'tienda'},{x:-8,z:-8,radio:8,uso:'cine'},{x:-9,z:-9,radio:2,uso:'privado'}]
 const candidatos=indice(l)
 for(let x=-20;x<=4;x+=.25)for(let z=-20;z<=4;z+=.25){
  const pos={x,z}
  assert.equal(puertaCercana(candidatos(pos),pos),puertaCercana(l,pos))
 }
 assert.equal(puertaCercana(l,{x:-9,z:-9}),l[0])
})

test('Las cuatro luces elegidas coinciden con la ordenación estable, incluidos empates y bordes',()=>{
 const l=Array.from({length:180},(_,i)=>[-640+i*37%100,0,-240+i*57%100,[7.5,17,28][i%3],1,1,1,[-1,1,2][i%3]])
 l.push(...l.slice(0,15))
 const c=new Float32Array(16*16*4).fill(17);llenarRejilla(l,c)
 for(let x=0;x<16;x++)for(let z=0;z<16;z++){
  const k=(z*16+x)*4
  const indices=l.map((a,i)=>{
   const dx=x*8-636-a[0],dz=z*8-236-a[2]
   const entra=Math.hypot(Math.max(0,Math.abs(dx)-4),Math.max(0,Math.abs(dz)-4))<a[3]
   return [i+1,entra?Math.hypot(dx,dz)+(a[7]<0?-6:a[7]>1?5:0):Infinity]
  }).filter(a=>isFinite(a[1])).sort((a,b)=>a[1]-b[1]).slice(0,4).map(a=>a[0])
  assert.deepEqual([...c.slice(k,k+4)],indices.concat([0,0,0,0]).slice(0,4))
 }
 llenarRejilla([],c);assert(!c.some(Boolean))
})

test('Cajas y esfera coinciden con Three para la malla completa',()=>{
 const g=new T.TorusGeometry(24,5,45,180).toNonIndexed(),m=new T.Mesh(g)
 sectorizar(m,8)
 const b=g.boundingBox.clone(),r=g.boundingSphere.clone()
 g.computeBoundingBox();g.computeBoundingSphere()
 assert(b.equals(g.boundingBox));assert(r.equals(g.boundingSphere))
})

