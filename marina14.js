import * as T from 'three'
import gis from './ribeira14.json'
const white=0xf2eee3,blue=0x304550,metal=0x33403e,stone=0xaf9e87
export function casa14(b,id,fine){
 const row=gis.build[id]
 if(!row)return false
 const {p,s,h,roof}=row,cruz=id==='151347627',muelle=id==='192763329',hall=cruz||muelle
 const c=({151347627:0xac6a51,192763329:0xe9e9dc,195272518:0xe6d6b8,196483977:0xeae3d5,196483981:0xb6a287,196484022:0xf2dcad,196484028:0xe7d8c6})[id]
 const H=cruz?4.7:muelle?6.6:h*3.08+.48
 roof.forEach((face,i)=>{
  const t=T.ShapeUtils.triangulateShape(face.map(([x,z])=>new T.Vector2(x,z)),[])
  for(const f of t)b.tri(...f.map(k=>[face[k][0],H+face[k][2],face[k][1]]),cruz?0x924e39:muelle?0xabb1ac:0x454954+(i%3)*0x080808)
 })
 p.forEach(([x,z],j)=>{
  const [u,v]=p[(j+1)%p.length],L=Math.hypot(u-x,v-z),a=Math.atan2(v-z,u-x)
  const pt=(l,y,d)=>[x+Math.cos(a)*l+Math.sin(a)*d,y,z+Math.sin(a)*l-Math.cos(a)*d]
  const panel=(l,y,d,w,h,k)=>b.quad(pt(l-w/2,y,d),pt(l+w/2,y,d),pt(l+w/2,y+h,d),pt(l-w/2,y+h,d),k)
  const box=(l,y,d,w,h,D,k)=>b.block(...pt(l,y,d),w,h,D,k,a)
  panel(L/2,-.26,0,L,H+.26,c)
  if(!s[j])return
  const n=Math.max(1,Math.round(L/(hall?3.4:2.55))),w=L/n
  box(L/2,H-.24,.11,L,.23,.38,cruz?0x984f35:stone)
  if(hall){
   const y=cruz?2.45:4.84
   box(L/2,-.12,.04,L,.85,.11,cruz?0x844934:0x496780)
   box(L/2,y-.21,.105,L,.19,.3,white)
   for(let k=0;k<n;k++){
    const l=w*(k+.5)
    panel(l,y,.045,w-.17,1.08,0x546974)
    if(fine)for(let t=-2;t<=2;t++)panel(l+t*w/5,y,.074,.048,1.08,white)
    if((muelle&&j===0||cruz&&j===0)&&k>=Math.floor(n/2)-1){
     panel(l,.07,.07,w-.08,y-.31,0x303a3e)
     box(l-w/2+.065,0,.25,.19,y-.16,.44,white)
    }
   }
   if(cruz)box(L/2,3.8,.46,L+.2,.32,1.04,0xc1643e)
   return
  }
  const main=s[j]===2
  if(main)box(L/2,3.03,.17,L,.23,.42,stone)
  for(let f=0;f<h;f++){
   const Y=3.08*f+.18,bay=main&&f>0&&(f===h-1&&id!=='196483981'||id==='196484028'&&f===2)
   if(bay){
    box(L/2,Y,.29,L-.06,3.03,.6,white)
    box(L/2,Y-.1,.317,L,.18,.76,stone)
    for(const dir of [-1,1]){
     const e=L/2+dir*(L/2-.029)
     b.quad(pt(e,Y+.59,.08),pt(e,Y+.59,.54),pt(e,Y+2.72,.54),pt(e,Y+2.72,.08),blue)
    }
   }
   for(let k=0;k<n;k++){
    const l=(k+.5)*w
    if(bay){
     const panes=fine?4:2
     for(let q=0;q<panes;q++){
      const m=l+w*((q+.5)/panes-.5),W=w/panes-.078
      panel(m,Y+.64,.608,W,2.1,[0x65818b,0x475865,0x82959a,0x344653][(k+q+f)%4])
      if(fine){
       for(let r=1;r<5;r++)panel(m,Y+.64+.42*r,.624,W,.052,white)
       panel(m,Y+.64,.626,.04,2.1,white)
       panel(m,Y+.14,.614,W,.34,0xd3cfc5)
      }
     }
     box(l-w*.5+.047,Y,.61,.09,2.98,.125,white)
     continue
    }
    const W=f?Math.min(w*.62,1.28):w*.8,base=Y+(f?.42:0),height=f?2.08:2.58
    panel(l,base,.04,W+.18,height+.1,f?stone:metal)
    panel(l,base,.055,W,height,f?0x4c6069:k===0?0x564135:0x344954)
    panel(l,base,.076,.085,height,white)
    panel(l,base+height*.75,.078,W,.083,white)
    if(!main)continue
    for(const dir of [-1,1])box(l+dir*(W*.5+.042),base,.092,.116,height,.21,f?white:stone)
    if(!f){box(l,2.65,.17,w-.05,.34,.39,id==='196484028'?0x58433b:0x574e44);continue}
    const len=Math.min(w-.1,W+.49)
    box(l,base-.17,.225,len,.15,.65,stone)
    box(l,base+.83,.53,len,.065,.06,metal)
    if(fine)for(let q=0;q<=8;q++)box(l+(q/8-.5)*(len-.05),base-.04,.53,.031,.89,.036,metal)
   }
  }
 })
 return true
}
export function paseo14(b,fine){
 const B=b.block
 for(const tri of gis.infill)b.tri(...tri.map(([x,z])=>[x,.04,z]),0x696b6c)
 for(const tri of gis.slab)b.tri(...tri.map(([x,z])=>[x,.08,z]),0xc7bdae)
 for(const path of gis.banks)for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i],L=Math.hypot(u-x,v-z),a=Math.atan2(v-z,u-x)
  if(Math.abs((x+u)/2+62)<6&&Math.abs((z+v)/2-326)<3||Math.abs((x+u)/2+64)<5&&Math.abs((z+v)/2-483)<4)continue
  const beam=(y,h,d,c)=>B((x+u)/2,y,(z+v)/2,L,h,d,c,a)
  beam(-4.49,1.16,.41,0x676758);beam(-3.33,3.21,.36,0x928977)
  beam(-.12,.32,.56,0xc6bda8)
  const n=Math.ceil(L/2.5)
  if(fine)for(let k=0;k<n;k++)B(x+(u-x)*k/n,.2,z+(v-z)*k/n,.03,.008,.53,0x72695d,a)
 }
 for(const [x,z,ang] of gis.lines)B(x,.026,z,4.68,.012,.09,white,ang)
 for(const [i,[x,z,a]] of gis.cars.entries()){
  const body=[0x495e70,0xc2c5c6,0xe8e5e0,0x943935,0x41444b,0x637981][i%6]
  B(x,.12,z,4.16,.71,1.77,body,a);B(x,.83,z,2.72,.55,1.58,blue,a)
  B(x,1.38,z,2.51,.1,1.6,body,a)
  if(fine)for(let d of [-1,1])for(let t of [-1,1])
   B(x+Math.cos(a)*d*1.35-Math.sin(a)*t*.82,-.06,z+Math.sin(a)*d*1.35+Math.cos(a)*t*.82,.51,.51,.21,0x272d2e,a)
 }
 // El paso atraviesa ambos carriles. El asfalto cubre las sendas OSM coincidentes.
 const x=-58.37,z=302.62,a=.091
 B(x,.046,z,8.28,.006,3.98,0x696b6c,a)
 for(let i=-3;i<=3;i++){
  B(x+1.11*i*Math.cos(a),.058,z+1.11*i*Math.sin(a),.54,.011,3.75,white,a)
  B(-70.3+.62*i*Math.cos(.04),.058,511.25+.62*i*Math.sin(.04),.34,.011,5.1,0xece7db,.04)
 }
}
export function coronacion(b){
 const B=b.block
 for(const side of [-1,1]){
  for(let i=0;i<5;i++)B(4.22*side,12.58+.21*i,0,.55-.084*i,.226,.55-.084*i,stone)
  for(let y of [5.89,9.95,10.64])B(side*4.22,y,-2.53,1.62,.21,.23,0xbbaa89)
  for(let j=0;j<4;j++){
   const x=side*(.58+j*.97)
   B(x,10.81,-2.19,.66,.82,.59,0xb5a98f)
   B(x,11.02,-2.5,.16,.34,.036,0x493f33)
   for(let q=0;q<4;q++)B(x,11.63+q*.113,-2.2,.83-q*.19,.12,.74-q*.16,0xc0ad8e)
  }
  for(let j=0;j<13;j++)B(side*(1.32-j*.093),9.38+j*.054,-2.69,.184,.128,.33,0xc5b499)
 }
 for(let i=0;i<6;i++)B(0,10.34+i*.52,-2.26,.71-i*.107,.55,.72-i*.11,0xa99c80)
 for(let j=0;j<8;j++)B(0,7+j*.202,-2.76,.49+Math.min(j,4)*.17,.205,.17,0x8c795d)
 for(const side of [-1,1])for(let j=0;j<7;j++)B(side*(.33+j*.086),8.6-j*.109,-2.77,.159,.59-j*.032,.14,0xa08c68)
}
