// Posición aproximada de los pilares sobre la alineación de la finca,
// ajustada al umbral de la sacristía. Alturas interpretadas.
export function enclosure({box,ball,col,iron,trim,white}){
 const path=[[10.38,9.26],[12.35,8.04],[15.52,6.1],[17.31,5.02],[20.26,3.69],[23.25,2.34],[26.24,.97],[29.24,-.42],[29.12,-4.58],[29,-8.77],[28.9,-12.97],[28.72,-17.5]]
 for(let i=0;i<path.length;i++){
  const [x,z]=path[i]
  for(const [y,h,r] of [[.42,1.04,.47],[1.81,1.78,.37],[2.67,.16,.49],[2.83,.16,.4],[2.98,.14,.29]])box(x,y,z,r,h,r,'stone')
  col(x,3.12,z,.13,.2,trim,.06);ball(x,3.27,z,.096,trim)
  if(i===0)continue
  let [u,v]=path[i-1],len=Math.hypot(x-u,z-v),angle=-Math.atan2(z-v,x-u)
  function bar(t,y,w,h,d,m){box(u+(x-u)*t,y,v+(z-v)*t,w,h,d,m,0,angle)}
  const gate=i===2
  if(!gate){
   bar(.5,.36,len,.94,.33,white);bar(.5,.84,len,.105,.39,trim)
   bar(.5,.04,len,.19,.365,0xb1a692)
  }else{
   bar(.5,.015,len, .055,.8,'walk')
   for(const t of [.47,.53])bar(t,1.27,.079,2.47,.085,iron)
  }
  for(const y of [gate?.21:.96,2.38])bar(.5,y,len,.047,.044,iron)
  for(let j=1;j<len/.16-1;j++){
   let t=j*.16/len,low=gate?.10:.86,high=2.57+(gate?.29:.1)*Math.sin(t*Math.PI)
   bar(t,(high+low)/2,.026,high-low,.03,iron)
   col(u+(x-u)*t,high+.05,v+(z-v)*t,.043,.12,iron,0,5)
  }
 }
}
