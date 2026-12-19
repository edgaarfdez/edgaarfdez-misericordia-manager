// Base afín del atlas.geojson en metros locales. Puntos A1[0,1,3] proyectados
// a ETRS89 / UTM 29N con audit/atlas291.py. No ampliar el rectángulo de la ciudad.
export function uv(x,z){
 x-=169.40477983;z+=168.40233455
 const a=41.65133042,b=103.59567489,c=-94.31638318,d=37.92052944
 return [(x*d-z*c)/(a*d-b*c),(a*z-b*x)/(a*d-b*c)]
}
export function celda(x,z){
 const [u,v]=uv(x,z)
 return u>=0&&u<8&&v>=0&&v<8?'ABCDEFGH'[Math.floor(v)]+(1+Math.floor(u)):null
}
export function recorta(p,dist){
 const r=[]
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length],x=dist(a),y=dist(b)
  if(x>=0)r.push(a)
  if((x<0&&y>0)||(x>0&&y<0))r.push(a.map((n,k)=>n+(b[k]-n)*x/(x-y)))
 }
 return r
}
export const area2=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
// Recortar cada triángulo de costa, no el rectángulo de la celda. La interpolación
// conserva exactamente el campo de color escalar heredado y el borde exterior.
export function sectoresAgua(tide){
 const grupos=new Map()
 const idx=n=>Math.min(7,Math.max(0,Math.floor(n)))
 for(const t of tide){
  const tri=t.map(([x,z,k])=>[x,z,k,...uv(x,z)])
  const u=tri.map(q=>q[3]),v=tri.map(q=>q[4])
  for(let i=idx(Math.min(...u));i<=idx(Math.max(...u));i++)
  for(let j=idx(Math.min(...v));j<=idx(Math.max(...v));j++){
   let p=tri
   if(i>0)p=recorta(p,q=>q[3]-i)
   if(i<7)p=recorta(p,q=>i+1-q[3])
   if(j>0)p=recorta(p,q=>q[4]-j)
   if(j<7)p=recorta(p,q=>j+1-q[4])
   const id='ABCDEFGH'[j]+(i+1)
   for(let h=2;h<p.length;h++){
    const a=p[0],b=p[h-1],c=p[h],area=Math.abs(area2(a,b,c))*.5
    if(area<1e-7)continue
    if(!grupos.has(id))grupos.set(id,{id,area:0,tri:[]})
    const g=grupos.get(id)
    g.area+=area
    g.tri.push([a,b,c])
   }
  }
 }
 return [...grupos.values()].sort((a,b)=>a.id.localeCompare(b.id))
}
export function distanciaTramo(x,z,[u,v],[p,q]){
 const a=p-u,b=q-v,t=Math.max(0,Math.min(1,((x-u)*a+(z-v)*b)/(a*a+b*b||1)))
 return Math.hypot(x-u-t*a,z-v-t*b)
}
