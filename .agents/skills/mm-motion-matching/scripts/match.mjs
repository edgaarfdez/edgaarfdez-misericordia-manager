// Búsqueda de pose por características normalizadas, con coste de continuidad.
export function crear(frames,pesos){
 const n=pesos.length,med=Array(n).fill(0),des=Array(n).fill(0)
 for(const f of frames)f.v.forEach((x,i)=>med[i]+=x/frames.length)
 for(const f of frames)f.v.forEach((x,i)=>des[i]+=(x-med[i])**2/frames.length)
 const z=v=>v.map((x,i)=>(x-med[i])/(Math.sqrt(des[i])||1)*pesos[i]),db=frames.map(f=>({...f,z:z(f.v)}))
 return (consulta,actual,cambio=.25)=>{const q=z(consulta);let best,c=Infinity
  for(const f of db){let s=actual&&f.clip===actual.clip&&Math.abs(f.t-actual.t)<.2?0:cambio
   for(let i=0;i<n&&s<c;i++)s+=(f.z[i]-q[i])**2
   if(s<c){c=s;best=f}}
  return {clip:best.clip,t:best.t,coste:c}}
}
if(process.argv[1]===import.meta.filename){
 const fr=[];for(const [clip,v] of [['idle',0],['andar',1.4],['correr',3.8]])for(let t=0;t<1;t+=.1)fr.push({clip,t,v:[v,0]})
 const m=crear(fr,[1,1]),r=[0.1,1.5,3.5].map(v=>m([v,0]).clip).join();if(r!=='idle,andar,correr')throw Error(r);console.log('OK',r)
}
