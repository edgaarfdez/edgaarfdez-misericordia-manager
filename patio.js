// Orthogonal facade with open reveals. u follows the wall, n points out.
export function patio({box,col,put,T,white,iron,wood,trim}){
 const front=(side,origin,lo,hi,openings)=>{
  function piece(u,y,n,w,h,d,m){
   if(side) box(origin+n,y,u,d,h,w,m)
   else box(u,y,origin+n,w,h,d,m)
  }
  let cuts=[lo,hi,...openings.flatMap(([u,y,w,h])=>[u-w/2,u+w/2])].sort((a,b)=>a-b)
  for(let i=1;i<cuts.length;i++){
   let l=cuts[i-1],r=cuts[i],u=(l+r)/2,y=-.12
   if(r-l<.001)continue
   const fill=t=>{if(t-y>.001)piece(u,(t+y)/2,-.18,r-l,t-y,.36,white)}
   for(let [x,v,w,h] of openings.filter(o=>Math.abs(o[0]-u)<o[2]/2).sort((a,b)=>a[1]-b[1])){fill(v-h/2);y=v+h/2}
   fill(6.01)
  }
  for(const [x,y,w,h,type] of openings){
   const door=type==='door',bar=type==='bars'
   for(let s of [-1,1]){
    piece(x+s*(w/2+.102),y,.017,.202,h,.103,trim)
    piece(x+s*(w/2-.048),y,-.11,.095,h,.19,wood)
   }
   piece(x,y+h/2+.117,.025,w+.48,.234,.14,trim)
   piece(x,y-h/2-.083,.055,w+.48,.165,.25,trim)
   piece(x,y,-.235,w,h,.035,door?0x362923:'glass')
   if(door){
    for(let i=-5;i<=5;i++)piece(x+w*i/11,y,-.202,w/11-.014,h,.05,0x42322b)
    for(let s of [-1,1])piece(x+s*.11,1.12,-.14,.043,.31,.069,iron)
   }else{
    for(let j=-2;j<=2;j++)piece(x+j*w/5,y,-.068,.035,h,.048,bar?iron:wood)
    for(let j=-2;j<=2;j++)piece(x,y+j*h/5,-.06,w,.032,.048,bar?iron:wood)
    piece(x,y,-.04,.074,h,.065,wood)
   }
  }
 }
 // Patio face and court return; private back-of-house kept opaque
 box(7.13,2.95,.7,5.56,6.1,17.42,white)
 front(true,10.39,-8.01,9.41,[[6.75,4.59,1.17,1.62],[1.42,4.59,1.17,1.62],[-1.28,4.59,1.17,1.62],[-5,4.59,1.17,1.62],[1.42,1.22,1.05,2.42,'door'],[-1.28,2.08,.87,.79,'bars']])
 for(let z of [6.75,1.42,-1.28,-5])for(let i=0;i<3;i++)box(10.403,3.54-i*.245,z,.092,.23,1.52,i===1?0xab9375:trim)
 box(14.98,2.96,-11.99,17.6,6.12,6.86,white)
 front(false,-8.16,10.09,23.78,[[12.43,4.63,1.25,1.55],[15.58,4.63,1.25,1.55],[20.7,4.63,1.25,1.55],[12.43,1.35,1.98,2.65,'door'],[15.58,2,.97,.72,'bars']])
 for(let z of [8.44,-7.76]){
  col(10.53,3,z,.053,6.08,iron)
  for(let j=0;j<5;j++)col(10.53,.61+j*1.12,z,.071,.047,iron)
 }
 box(10.49,6.02,.68,.197,.16,17.64,iron)
 box(17,6.03,-8.09,13.85,.17,.22,iron)
 for(let z of [3.65,-4.04]){
  box(10.71,3.95,z,.67,.046,.054,iron)
  col(11,4.15,z,.109,.32,'glow',.19,4)
  col(11,4.39,z,.235,.174,iron,.027,4)
 }
 // paving along the photographed access
 const points=[[12.1,8.05],[15.37,6.2],[14.13,-8.13],[10.45,-8.13],[10.45,3.76]]
 put(new T.ShapeGeometry(new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-Math.PI/2),'walk',0,.014,0)
}
