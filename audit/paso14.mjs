// Desde la raíz del proyecto, ejecutar node audit/paso14.mjs.
// Acceso a los generadores privados solo en la copia instrumentada en memoria.
import {build} from 'esbuild'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const result=await build({loader:{'.bin':'binary'},stdin:{contents:`
import {base,gate,batch,routePath,district,usarModelo} from './urban'
usarModelo(true)   // 0.28.0: comprobación geométrica en espacio de modelo
import {ponte} from './landro'
import {paseo14} from './marina14'
import data from './city.json'
import gis from './ribeira14.json'
import * as T from 'three'
const rows=data.buildings.filter(row=>gis.build[row[0]])
const bank=batch()
paseo14(bank,true)
const parts=[['terreno y mobiliario',base()],['puerta',gate(batch())],['orillas',bank.mesh()]]
for(const high of [false,true]){
 parts.push(['puente '+Number(high),ponte(batch,high)],['edificios '+Number(high),district(rows,high)])
}
export {T,routePath,parts}
`,resolveDir:process.cwd()},bundle:true,format:'esm',platform:'node',write:false,plugins:[{name:'prueba',setup(api){
 api.onLoad({filter:/[/]urban\.js$/},args=>({contents:readFileSync(args.path,'utf8')+'\nexport {base,district}'}))
}}]})
const {parts,routePath:p,T}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'))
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
  const box=new T.Box3(new T.Vector3(-width/2,baseY,-length/2),new T.Vector3(width/2,top,len+length/2))
  tests.push({dir,j,x,z,dx,dz,box})
  const turn=new T.Box3(new T.Vector3(-radius,baseY,-radius),new T.Vector3(radius,top,radius))
  tests.push({dir,j,x:u,z:v,dx:0,dz:1,box:turn})
 }
 console.log(dir,pts.length-1,'segmentos,',dist.toFixed(2),'m')
}
let hits=0
for(const [name,mesh] of parts){
 mesh.updateMatrixWorld(true)
 const g=mesh.geometry,attr=g.attributes.position
 const tmp=new T.Triangle(),tri=new T.Triangle(),a=[tmp.a,tmp.b,tmp.c],b=[tri.a,tri.b,tri.c]
 let count=0
 for(let i=0;i<(g.index?.count??attr.count);i+=3){
  for(let k=0;k<3;k++)a[k].fromBufferAttribute(attr,g.index?g.index.getX(i+k):i+k).applyMatrix4(mesh.matrixWorld)
  if(a.every(v=>v.y<baseY)||a.every(v=>v.y>top)||a.every(v=>v.z<287)||a.every(v=>v.z>525))continue
  for(const {box,x,z,dx,dz,dir,j} of tests){
   for(let k=0;k<3;k++){
    const X=a[k].x-x,Z=a[k].z-z
    b[k].set(X*dz-Z*dx,a[k].y,X*dx+Z*dz)
   }
   if(box.intersectsTriangle(tri)){
    if(count++<3)console.log(name,dir,j,tmp.a.toArray(),tmp.b.toArray(),tmp.c.toArray())
   }
  }
 }
 console.log(name,(g.index?.count??attr.count)/3,'triángulos,',count,'contactos')
 hits+=count
}
assert.equal(hits,0)
