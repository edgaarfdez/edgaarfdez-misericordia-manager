// Desde la raíz del proyecto, ejecutar node audit/paso14.mjs.
// Acceso a los generadores privados solo en la copia instrumentada en memoria.
import {build} from 'esbuild'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const result=await build({loader:{'.bin':'binary'},stdin:{contents:`
import {agotar} from './pasos39.mjs'
import {base,gate,batch,routePath,district} from './urban'
import {transitable,anclaPuente} from './altimetria'
import {porta42} from './fase2/porta42'
import {ponte} from './landro'
import {paseo14} from './marina14'
import data from './city.json'
import gis from './ribeira14.json'
import * as T from 'three'
const rows=data.buildings.filter(row=>gis.build[row[0]])
const bank=batch()
paseo14(bank,true)
const parts=[['terreno y mobiliario',agotar(base())],['puerta',gate(batch())],['Carlos V',porta42()],['orillas',bank.mesh()]]
for(const high of [false,true]){
 parts.push(['puente '+Number(high),ponte(()=>batch({ancla:anclaPuente(),puente:true}),high)],['edificios '+Number(high),district(rows,high)])
}
export {T,routePath,parts,transitable}
`,resolveDir:process.cwd()},bundle:true,format:'esm',platform:'node',write:false,plugins:[{name:'prueba',setup(api){
 api.onLoad({filter:/[/]urban\.js$/},args=>({contents:readFileSync(args.path,'utf8')+'\nexport {base,district}'}))
}}]})
const {parts,routePath:p,T,transitable}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'))
const routes=[['Ida',p.slice(16,39)],['Vuelta',p.slice(64,80)]]
assert.deepEqual(p.slice(19,28),p.slice(68,77).reverse())
assert.equal(p[64][1],522.38)
const width=1.2,length=2.4,baseY=.93-1.35/2,top=.93+1.35/2
const radius=Math.hypot(width,length)/2
const tests=[]
for(const [dir,pts] of routes){
 let dist=0
 for(let j=1;j<pts.length;j++){
  const [x,z]=pts[j-1],[u,v]=pts[j],len=Math.hypot(u-x,v-z)
  dist+=len
  const dx=(u-x)/len,dz=(v-z)/len
  // Barrido horizontal completo. En las esquinas se añade un cuadrado circunscrito al giro.
  // El paso sigue la rasante, como recorrido29. Envolvente conservadora cada 25 cm.
  const n=Math.ceil(len/.25)
  const altura=i=>transitable(x+(u-x)*i/n,z+(v-z)*i/n).y
  let y=altura(0)
  for(let i=0;i<n;i++){
   const h=altura(i+1)
   const box=new T.Box3(new T.Vector3(-width/2,baseY+Math.min(y,h),-length/2),new T.Vector3(width/2,top+Math.max(y,h),len/n+length/2))
   tests.push({dir,j,x:x+(u-x)*i/n,z:z+(v-z)*i/n,dx,dz,box})
   y=h
  }
  const turn=new T.Box3(new T.Vector3(-radius,y+baseY,-radius),new T.Vector3(radius,y+top,radius))
  tests.push({dir,j,x:u,z:v,dx:0,dz:1,box:turn})
 }
 console.log(dir,pts.length-1,'segmentos,',dist.toFixed(2),'m')
}
// Índice longitudinal para conservar todo el barrido sin comparar cada cara con cada caja.
const bandas=new Map()
for(const test of tests)for(let k=Math.floor(test.z-2);k<=Math.floor(test.z+2);k++){
 if(!bandas.has(k))bandas.set(k,[])
 bandas.get(k).push(test)
}
// El cuadrado de giro genera candidatos. Para tocar el paso en cualquier
// orientación hace falta también cortar el disco circunscrito. Separar por
// el eje centro-vértice o por la normal de una arista demuestra holgura.
// Solo descartamos si los tres vértices están estrictamente fuera del disco
// en el mismo semiplano, incluso con triángulos verticales o degenerados.
function separado(vertices){
 const fuera=(x,z)=>{const limite=radius*Math.hypot(x,z)+1e-8
  return vertices.every(p=>p.x*x+p.z*z>limite)||vertices.every(p=>p.x*x+p.z*z<-limite)}
 return vertices.some(({x,z},i)=>{
  const q=vertices[(i+1)%3]
  return fuera(x,z)||fuera(z-q.z,q.x-x)
 })
}
assert.ok(!separado([{x:0,z:0},{x:2,z:0},{x:0,z:2}]))
assert.ok(!separado([{x:radius,z:0},{x:2,z:0},{x:2,z:0}]))
assert.ok(separado([{x:1.32,z:.8},{x:2,z:.8},{x:2,z:.9}]))
let hits=0,esquinas=0
for(const [name,root] of parts){
 root.updateMatrixWorld(true)
 const meshes=[]
 root.traverse(o=>{if(o.isMesh)meshes.push(o)})
 assert.ok(meshes.length,name)
 for(const mesh of meshes){
 const g=mesh.geometry,attr=g.attributes.position
 const tmp=new T.Triangle(),tri=new T.Triangle(),a=[tmp.a,tmp.b,tmp.c],b=[tri.a,tri.b,tri.c]
 let count=0
 for(let i=0;i<(g.index?.count??attr.count);i+=3){
  for(let k=0;k<3;k++)a[k].fromBufferAttribute(attr,g.index?g.index.getX(i+k):i+k).applyMatrix4(mesh.matrixWorld)
  const lo=Math.floor(Math.min(...a.map(v=>v.z))),hi=Math.floor(Math.max(...a.map(v=>v.z)))
  if(hi<287||lo>525)continue
  const candidatos=lo===hi?bandas.get(lo)??[]:new Set()
  if(lo!==hi)for(let k=lo;k<=hi;k++)for(const t of bandas.get(k)??[])candidatos.add(t)
  for(const {box,x,z,dx,dz,dir,j} of candidatos){
   if(a.every(v=>v.y<box.min.y)||a.every(v=>v.y>box.max.y)||a.every(v=>v.x<x-2)||a.every(v=>v.x>x+2))continue
   for(let k=0;k<3;k++){
    const X=a[k].x-x,Z=a[k].z-z
    b[k].set(X*dz-Z*dx,a[k].y,X*dx+Z*dz)
   }
   if(box.intersectsTriangle(tri)){
    if(box.max.x===radius&&separado(b)){esquinas++;continue}
    if(count++<3)console.log(name,dir,j,tmp.a.toArray(),tmp.b.toArray(),tmp.c.toArray())
   }
  }
 }
 console.log(name,(g.index?.count??attr.count)/3,'triángulos,',count,'contactos')
 hits+=count
 }
}
console.log('Candidatos de esquina fuera del radio máximo',esquinas)
assert.equal(hits,0)
