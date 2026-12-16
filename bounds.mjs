// Orthographic ray footprint on a horizontal plane below all terrain.
export function frame(edge){
 const [o,l,,r]=edge
 function unit(p){let x=p[0]-o[0],z=p[1]-o[1],d=Math.hypot(x,z);return [x/d,z/d,d]}
 const axes=[unit(r),unit(l)]
 return function fit(x,z,y,a,e,v,aspect,offset=0){
  const s=Math.sin(a),c=Math.cos(a),sin=Math.sin(e),back=(y+5)/Math.tan(e)
  const limits=axes.map(([u,w,d])=>{
   const across=u*c-w*s, along=u*s+w*c
   return [u,w,d,(Math.abs(across)*aspect+Math.abs(along)/sin)/2]
  })
  v=Math.min(v,...limits.map(([u,w,d,k])=>(d-8)/2/k))
  let X=x+c*offset*v-s*back,Z=z-s*offset*v-c*back
  for(const [u,w,d,k] of limits){
   const q=(X-o[0])*u+(Z-o[1])*w,h=k*v+3
   const delta=Math.max(h,Math.min(d-h,q))-q
   X+=delta*u;Z+=delta*w
  }
  return {x:X+s*back,z:Z+c*back,v,radius:v*.5*Math.hypot(aspect,1/sin)+Math.abs(back)}
 }
}
