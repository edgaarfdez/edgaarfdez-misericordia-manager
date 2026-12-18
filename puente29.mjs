// Exclusivo del puente. Los vértices compartidos se evalúan en su estación
// longitudinal. El lecho no es una cimentación para el pretil ni el tablero.
import {AGUA} from './altimetria_nucleo.mjs'
export function puente29(pos,rgb,anc,P,offset){
 const out=[],cols=[],lo=P.suelo+offset-.4,hi=P.clave+offset
 const zc=(P.z0+P.z1)/2,r=(P.z1-P.z0)/2
 const planes=[p=>p[1]-lo,p=>p[2]-P.z0,p=>P.z1-p[2]]
 // Mismas doce dovelas del generador pasoInferior. La sustracción se
 // limita al estribo y no depende del shader, también funciona al exportar.
 for(let i=0;i<12;i++){
   const a=i*Math.PI/12,b=(i+1)*Math.PI/12
   const z=zc+r*Math.cos(a),y=offset+P.arranque+(P.clave-P.arranque)*Math.sin(a)
   const m=(P.clave-P.arranque)*(Math.sin(b)-Math.sin(a))/(r*(Math.cos(b)-Math.cos(a)))
   planes.push(p=>y+m*(p[2]-z)-p[1])
 }
 const emit=(points,c)=>{
   for(let j=1;j+1<points.length;j++){
     const a=points[0],b=points[j],d=points[j+1]
     const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=d[0]-a[0],v=d[1]-a[1],w=d[2]-a[2]
     if(Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)<1e-10)continue
     out.push(...a,...b,...d);cols.push(...c,...c,...c)
   }
 }
 for(let i=0;i<pos.length;i+=9){
   for(let k=i;k<i+9;k+=3)if(pos[k+1]>AGUA)pos[k+1]+=anc[k/3]
   if(Math.min(pos[i+2],pos[i+5],pos[i+8])>=P.z1||Math.max(pos[i+2],pos[i+5],pos[i+8])<=P.z0||
      Math.min(pos[i+1],pos[i+4],pos[i+7])>=hi||Math.max(pos[i+1],pos[i+4],pos[i+7])<=lo){
     for(let k=i;k<i+9;k++){out.push(pos[k]);cols.push(rgb[k])}
     continue
   }
   let p=[pos.slice(i,i+3),pos.slice(i+3,i+6),pos.slice(i+6,i+9)]
   const c=rgb.slice(i,i+3)
   for(const f of planes){
     if(p.length<3)break
     const inside=[],outside=[]
     for(let j=0;j<p.length;j++){
       const a=p[j],b=p[(j+1)%p.length],u=f(a),v=f(b)
       ;(u>=0?inside:outside).push(a)
       if((u>=0)!==(v>=0)){
          const q=a.map((t,k)=>t+(b[k]-t)*u/(u-v))
          inside.push(q);outside.push(q)
       }
     }
     emit(outside,c);p=inside
   }
 }
 return {pos:out,rgb:cols}
}
