// Continuidad del suelo dibujado: huecos (sin superficie junto a la rasante) y superficies casi coplanarias de distinto color.
import {T,scene,suelo,mapData,cells} from '../escena29.mjs'
import {ocupante} from './auditar.mjs'
import {dentro,protegido} from './ambito.mjs'
import {celda} from '../../atlas31.mjs'
import {writeFileSync} from 'node:fs'
scene.updateMatrixWorld(true)
const cubo=new Map(),v=new T.Vector3(),K=(i,j)=>i+4096*j,C=x=>Math.floor(x/4)+512
let tri=0
for(const o of scene.children)o.traverse(m=>{
 if(!m.isMesh||m.isInstancedMesh||['Landro','Arbolado_y_mobiliario'].includes(m.name))return
 let r=m,nom='';while(r){nom=nom||r.name||r.userData.suelo||'';r=r.parent}
 const p=m.geometry.attributes.position,c=m.geometry.attributes.color
 for(let i=0;i<p.count;i+=3){
  const q=[0,1,2].map(k=>v.fromBufferAttribute(p,i+k).applyMatrix4(m.matrixWorld).toArray())
  const ar=(q[1][0]-q[0][0])*(q[2][2]-q[0][2])-(q[1][2]-q[0][2])*(q[2][0]-q[0][0]);if(Math.abs(ar)<1e-5)continue
  const x=q.map(a=>a[0]),z=q.map(a=>a[2]);if(Math.max(...z)<330)continue
  tri++;const t={q,ar,k:c?[c.getX(i),c.getY(i),c.getZ(i)].map(w=>Math.round(w*255)).join():'',nom}
  for(let a=C(Math.min(...x));a<=C(Math.max(...x));a++)for(let b=C(Math.min(...z));b<=C(Math.max(...z));b++){const k=K(a,b);if(!cubo.has(k))cubo.set(k,[]);cubo.get(k).push(t)}
 }
})
export function capas(X,Z){
 const r=[]
 for(const {q:[a,b,c],ar,k,nom} of cubo.get(K(C(X),C(Z)))||[]){
  const f=((X-a[0])*(c[2]-a[2])-(Z-a[2])*(c[0]-a[0]))/ar,g=((b[0]-a[0])*(Z-a[2])-(b[2]-a[2])*(X-a[0]))/ar
  if(f<0||g<0||f+g>1)continue
  r.push([a[1]+f*(b[1]-a[1])+g*(c[1]-a[1]),k,nom])
 }
 return r.sort((a,b)=>b[0]-a[0])
}
const enAgua=(x,z)=>dentro(x,z,mapData.sea),res={},huecos=[],pares=new Map();let n=0
for(let x=-398;x<520;x+=2.37)for(let z=400;z<960;z+=2.41){
 if(!dentro(x,z,mapData.edge)||protegido(x,z)||enAgua(x,z)||ocupante(x,z))continue
 const g=suelo(x,z),l=capas(x,z).filter(q=>q[0]>g-1&&q[0]<g+1.2);n++
 const cel=celda(x,z);res[cel]??={muestras:0,huecos:0,coplanares:0};res[cel].muestras++
 if(!l.length){huecos.push([+x.toFixed(1),+z.toFixed(1),+g.toFixed(2)]);res[cel].huecos++;continue}
 if(l.length>1&&l[0][0]-l[1][0]<.012&&l[0][1]!==l[1][1]){res[cel].coplanares++;const k=l[0][1]+' | '+l[1][1]+' | '+l[0][2]+' | '+l[1][2];if(!pares.has(k))pares.set(k,[0,x,z,l[0][0]-l[1][0]]);pares.get(k)[0]++}
}
console.log(tri,'triángulos de suelo',n,'muestras; huecos',huecos.length,'coplanares',[...pares.values()].reduce((a,b)=>a+b[0],0))
console.log(huecos.slice(0,25).join('  '));console.log([...pares].sort((a,b)=>b[1][0]-a[1][0]).slice(0,14).map(([k,q])=>k+' → '+q.map(w=>+w.toFixed(3))).join('\n'))
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify({muestras:n,huecos,porCelda:res}))
