// Coordenadas en metros de city.roads y contornos triangulados de viario18.
export const ramal=[[162,543.5],[155,544.6],[150.5,544.1],[143.65,542.59],[106.53,529.53],[102.56,522.49]]
const sur=[[-.66,503.44],[5.38,504.78],[17.99,503.73],[34.45,503.76],[43.1,504.04],[52.45,506.01],[59.82,508.28],[70.49,511.5],[74.71,512.86],[82.44,516.54],[94.2,519.99],[102.56,522.49]]
const calles=[[[3.71,472.01],[17.99,503.73]],[[18.49,464.69],sur[3]],[[33.08,458.7],sur[5]],[[47.6,453.04],sur[8]],[[60.38,447.15],sur[10]]]
export function suavizar(ps,n=3,limite=()=>2.2){
 for(let i=0;i<n;i++){
  const out=[ps[0]]
  for(let j=1;j<ps.length;j++){
   const a=ps[j-1],b=ps[j],w=Math.min(.23,limite(a,b)/Math.hypot(a[0]-b[0],a[1]-b[1]))
   for(const k of [w,1-w])out.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k])
  }
  out.push(ps.at(-1));ps=out
 }
 return ps
}
export function itinerario(x,z,u,v,cruce,union){
 const opciones=calles.map(([[a,b],fin],i)=>{
  const dx=fin[0]-a,dz=fin[1]-b,l=Math.hypot(dx,dz)
  const k=((x-a)*dx+(z-b)*dz)/l
  const p=[a+dx*k/l,b+dz*k/l]
  return {i,p,fin,error:Math.hypot(p[0]-x+4.65*u,p[1]-z+4.65*v),avance:[p[0]+dx*3/l,p[1]+dz*3/l]}
 })
 const {i,p,fin,avance}=opciones.sort((a,b)=>a.error-b.error)[0]
 const enlace=sur.filter(q=>q[0]>=fin[0]&&q[0]<102).reverse()
 const ida=suavizar([[cruce.x,cruce.z],[187,580],[194,575],[197,566],[194,557],[187,551],[179,550],[173,545],[166,543],...ramal,...enlace,avance,p,[x,z]])
 const vuelta=suavizar([p,avance,...enlace.reverse(),...ramal.slice(1).reverse(),[157,546],[157.9,549],[158.5,554],[156,555],[157,556],[union.x,union.z]])
 return {ida,vuelta,p}
}
