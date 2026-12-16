// Posición aproximada de los pilares sobre la alineación de la finca,
// ajustada al umbral de la sacristía. Alturas interpretadas.
export function enclosure({box,ball,col,iron,trim,white}){
 const path=[[10.38,9.26],[12.35,8.04],[15.52,6.1],[17.31,5.02],[20.26,3.69],[23.25,2.34],[26.24,.97],[29.24,-.42],[29.12,-4.58],[29,-8.77],[28.9,-12.97],[28.72,-17.5]]
 for(let i=0;i<path.length;i++){
  const [x,z]=path[i]
  if(i>=8){
   const [u,v]=path[i-1]
   const len=Math.hypot(x-u,z-v),a=-Math.atan2(z-v,x-u)
   box((x+u)/2,1.28,(z+v)/2,len+.04,2.74,.44,0x64594b,0,a)
   for(let j=0;j<12;j++)for(let k=0;k<8;k++){
    const edge=n=>n===0||n===8?n:n+.26*Math.sin(n*34+j*73+i*19)
    const t=(edge(k)+edge(k+1))/16
    box(u+(x-u)*t+.19,.09+j*.222,v+(z-v)*t,len*(edge(k+1)-edge(k))/8-.012,.211,.12+.04*Math.sin(k*21+j),[0x796c59,0x746858,0x817361,0x716554][Math.floor(43*Math.abs(Math.sin(k*51+j*17+i)))%4],.035*Math.sin(k*j),a)
   }
   continue
  }
  for(const [y,h,r] of [[.42,1.04,.47],[1.81,1.78,.37],[2.67,.16,.49],[2.83,.16,.4],[2.98,.14,.29]])box(x,y,z,r,h,r,'stone')
  for(const [y,h,r] of [[2.74,.07,.56],[2.91,.068,.42],[3.02,.08,.23]])box(x,y,z,r,h,r,'stone')
  col(x,3.14,z,.068,.18,trim,.12);col(x,3.32,z,.12,.19,trim,.023)
  ball(x,3.2,z,.113,trim)
  if(i===0)continue
  let [u,v]=path[i-1],len=Math.hypot(x-u,z-v),angle=-Math.atan2(z-v,x-u)
  function bar(t,y,w,h,d,m){box(u+(x-u)*t,y,v+(z-v)*t,w,h,d,m,0,angle)}
  const gate=i===2||i===6
  if(!gate){
   bar(.5,.36,len,.94,.33,white);bar(.5,.84,len,.105,.39,trim)
   bar(.5,.04,len,.19,.365,0xb1a692)
  }else{
   bar(.5,.015,len, .055,.8,'walk')
   for(const t of [.47,.53])bar(t,1.27,.079,2.47,.085,iron)
  }
  for(const y of [gate?.21:.96,2.38])bar(.5,y,len,.047,.044,iron)
  for(let k=0;k<16;k++){
   let t=(k+.5)/16
   const f=u=>2.46+(gate?.43:.22)*Math.sin(Math.PI*u)
   let h=f(t+1/32)-f(t-1/32)
   box(u+(x-u)*t,f(t),v+(z-v)*t,Math.hypot(len/16,h)+.008,.032,.036,iron,Math.atan2(h,len/16),angle)
  }
  for(let j=1;j<len/.16-1;j++){
   let t=j*.16/len,low=gate?.10:.86,high=2.57+(gate?.29:.1)*Math.sin(t*Math.PI)
   if(gate)bar(t,.62,.06,.085,.064,iron)
   bar(t,(high+low)/2,.026,high-low,.03,iron)
   col(u+(x-u)*t,high+.05,v+(z-v)*t,.043,.12,iron,0,5)
  }
 }
}
