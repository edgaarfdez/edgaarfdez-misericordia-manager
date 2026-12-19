import {scene,groups,mapData,T,suelo} from './escena29.mjs'
import {writeFileSync} from 'node:fs'
scene.updateMatrixWorld(true)
const records=['via;x;z;superficie_m;cesped_m;desnivel_m;resultado']
const sample=[]
for(const [id,,width,p,n] of mapData.roads){
 if(!['377660710','72230576','395907284','625734714','232569902','783473703','783473704','869896462'].includes(id))continue
 for(let j=1;j<p.length;j++){
  const [a,b]=p[j-1],[u,v]=p[j],N=Math.ceil(Math.hypot(u-a,v-b))
  for(let i=0;i<N;i++){
   const x=a+(u-a)*i/N,z=b+(v-b)*i/N
   if(x>=-60&&x<=175&&z>=-54&&z<=190)sample.push({id,x,z,base:-Infinity,turf:-Infinity})
  }
 }
}
const bins=new Map(),key=(x,z)=>10000*x+z
for(const pt of sample){
 const k=key(Math.floor(pt.x/4),Math.floor(pt.z/4))
 if(!bins.has(k))bins.set(k,[])
 bins.get(k).push(pt)
}
const tri=new T.Triangle(),p=new T.Vector3(),bar=new T.Vector3()
scene.traverse(o=>{
 if(!o.isMesh)return
 const kind=o.parent===groups.terrain?'turf':o.userData.suelo==='base'?'base':null
 if(!kind)return
 const pos=o.geometry.attributes.position
 for(let i=0;i<pos.count;i+=3){
  const vs=[tri.a,tri.b,tri.c],ys=[]
  vs.forEach((v,k)=>{v.fromBufferAttribute(pos,i+k).applyMatrix4(o.matrixWorld);ys.push(v.y);v.y=0})
  if(Math.max(...ys)<-4.3)continue
  const X=vs.map(v=>Math.floor(v.x/4)),Z=vs.map(v=>Math.floor(v.z/4))
  for(let a=Math.min(...X);a<=Math.max(...X);a++)for(let b=Math.min(...Z);b<=Math.max(...Z);b++)
   for(const r of bins.get(key(a,b))||[]){
    if(tri.getBarycoord(p.set(r.x,0,r.z),bar)&&Math.min(bar.x,bar.y,bar.z)>=-1e-6)
      r[kind]=Math.max(r[kind],bar.x*ys[0]+bar.y*ys[1]+bar.z*ys[2])
   }
 }
})
const stats={}
for(const {id,x,z,base,turf} of sample){
 const state=!Number.isFinite(base)?'sin base':turf>=base?'oculto':base<suelo(x,z)-.02?'revisar firme':'libre'
 const st=stats[id]??={};st[state]=(st[state]||0)+1
 records.push([id,x,z,base,turf,base-turf,state].map(v=>typeof v==='number'?Number.isFinite(v)?v.toFixed(4):'':v).join(';'))
}
console.log(stats)
writeFileSync(process.argv[2],records.join('\n')+'\n')
if(process.argv.includes('--comprobar')){
 const {default:assert}=await import('node:assert/strict')
 assert.equal(sample.length,712)
 assert.equal(stats['395907284'].libre,145)
 assert(sample.every(r=>r.base>r.turf&&r.base>=suelo(r.x,r.z)-.02))
}
