// Índice temporal de triángulos del modelo detallado. Solo se exportan trazas y descartes.
import {scene,city,T,transitable,suelo} from './escena29.mjs'
import {distanciaTramo} from '../atlas31.mjs'
export function malla(){
 city.update(-64,406,80,2,1300)
 scene.updateMatrixWorld(true)
 const buckets=new Map(),cell=x=>Math.floor(x/3),key=(i,j)=>i+2048*j
 const v=new T.Vector3(),m=new T.Matrix4(),instance=new T.Matrix4()
 scene.traverseVisible(o=>{
  if(!o.isMesh||o.material.transparent&&o.material.opacity<.45)return
  const p=o.geometry.attributes.position,g=o.geometry.index,name=o.name||o.userData.suelo||o.parent?.name||'inmueble'
  if(name==='Landro')return
  for(let n=0;n<(o.isInstancedMesh?o.count:1);n++){
   m.copy(o.matrixWorld)
   if(o.isInstancedMesh){o.getMatrixAt(n,instance);m.multiply(instance)}
   const point=i=>v.fromBufferAttribute(p,g?g.getX(i):i).applyMatrix4(m).toArray()
   for(let i=0;i<(g?.count??p.count);i+=3){
    const a=point(i),b=point(i+1),c=point(i+2)
    const x=Math.min(a[0],b[0],c[0]),z=Math.min(a[2],b[2],c[2]),u=Math.max(a[0],b[0],c[0]),w=Math.max(a[2],b[2],c[2])
    const lo=Math.min(a[1],b[1],c[1]),hi=Math.max(a[1],b[1],c[1])
    if(hi< -4.1)continue
    const t={a,b,c,x,z,u,w,lo,hi,name}
    for(let j=cell(z-.32);j<=cell(w+.32);j++)for(let k=cell(x-.32);k<=cell(u+.32);k++){
     const l=key(k,j)
     if(!buckets.has(l))buckets.set(l,[])
     buckets.get(l).push(t)
    }
   }
  }
 })
 // Corte con una columna vertical. Conservar todas las capas, incluido el paso inferior.
 function muestra(x,z,y,radio=.28){
  const lista=buckets.get(key(cell(x),cell(z)))||[]
  let piso=-Infinity,obj='',techo=Infinity
  for(const t of lista){
   if(x<t.x||x>t.u||z<t.z||z>t.w||t.hi<y-.55||t.lo>y+3)continue
   const {a,b,c}=t,dx=b[0]-a[0],dz=b[2]-a[2],ex=c[0]-a[0],ez=c[2]-a[2],d=dx*ez-ex*dz
   if(Math.abs(d)<1e-10)continue
   const f=((x-a[0])*ez-(z-a[2])*ex)/d,h=(dx*(z-a[2])-dz*(x-a[0]))/d
   if(f< -1e-7||h< -1e-7||f+h>1.0000001)continue
   const Y=a[1]+f*(b[1]-a[1])+h*(c[1]-a[1])
   if(Y>y+.175)techo=Math.min(techo,Y)
   else if(Y>piso&&Y>=y-.38){piso=Y;obj=t.name}
  }
  if(!obj)return {error:'sin apoyo'}
  if(techo-piso<1.84)return {error:'gálibo',piso,obj}
  // Recortar el triángulo entre tobillo y cabeza antes de medir la distancia horizontal.
  for(const t of lista){
   if(x<t.x-radio||x>t.u+radio||z<t.z-radio||z>t.w+radio||t.hi<=piso+.19||t.lo>=piso+1.84)continue
   let pol=[t.a,t.b,t.c]
   for(const [lim,dir] of [[piso+.19,1],[piso+1.84,-1]]){
    if(dir===1?t.lo>=lim:t.hi<=lim)continue
    const out=[]
    for(let k=0;k<pol.length;k++){
     const a=pol[k],b=pol[(k+1)%pol.length],u=dir*(a[1]-lim),v=dir*(b[1]-lim)
     if(u>=0)out.push(a)
     if(u*v<0)out.push(a.map((q,i)=>q+(b[i]-q)*u/(u-v)))
    }
    pol=out
   }
   for(let i=0;i<pol.length;i++){
    const a=pol[i],b=pol[(i+1)%pol.length]
    if(distanciaTramo(x,z,[a[0],a[2]],[b[0],b[2]])<radio)return {error:'contacto '+t.name,piso,obj}
   }
  }
  return {piso,obj}
 }
 return muestra
}
