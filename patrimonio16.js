import lotes from './f6.json'
export {lotes}
const stone=0x9d8b72,metal=0x333632,white=0xf2eee3
export function casaPraza({L,H,rect,box,band,top}){
 const y=H(594.7)
 rect(L/2,y-.36,.018,L,top-y+.35,white)
 band(top-.41,.44,.27,stone);band(top-.14,.54,.14,0x423e39)
 for(const h of [0,3.32,6.83])band(y+h,.15,.23,stone)
 for(let k=0;k<6;k++){
  const l=L*(k+.5)/6
  for(let f=0;f<3;f++){
   const h=f===2?.75:f===1?2.16:k===0?2.76:1.55
   const Y=y+[k===0?.13:1.04,3.96,7.88][f]
   rect(l,Y-.2,.064,1.98,h+.43,stone)
   rect(l,Y,.09,1.46,h,k===0&&!f?0x4c3021:0x444d4c)
   for(let j=-1;j<2;j++)rect(l+j*.51,Y,.105,.065,h,0x684937)
   rect(l,Y+h*.63,.11,1.46,.065,0x67432a)
   if(f===1){
    box(l,Y-.17,.24,2.1,.14,.53,stone)
    box(l,Y+.72,.47,2,.07,.07,metal)
    for(let j=-5;j<=5;j++)rect(l+j*.19,Y-.04,.47,.04,.79,metal)
   }
  }
 }
 for(const l of [.25,L-.25])box(l,y-.23,.11,.5,top-y+.2,.22,stone)
 for(const l of [2.78,14.4]){box(l,y+2.35,.27,.12,.87,.49,metal);box(l,y+2.43,.57,.27,.45,.28,0xffe6bc)}
 for(let k=0;k<3;k++)box(L/2,y-.35,.42+k*.38,L-.68,.54-k*.14,.38,stone)
}
export function praza16(b,H){
 const B=b.block
 for(const x of [-104.4,-107.6]){
  const z=591.7,y=H(z)
  B(x,y-.15,z,2.1,.45,1.84,stone)
  B(x,y+.3,z,.29,2.68,.29,0x665541)
  for(let j=0;j<3;j++){
   const p=(a,h,r)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)]
   const [low,high,r,R]=[[2.1,2.62,1.01,1.71],[2.62,3.57,1.71,1.54],[3.57,3.88,1.54,.06]][j]
   for(let m=0;m<10;m++){
    const a=m*Math.PI/5,c=(m+1)*Math.PI/5
    b.quad(p(a,low,r),p(a,high,R),p(c,high,R),p(c,low,r),[0x344a30,0x4c643c,0x647747][j])
   }
  }
 }
}
