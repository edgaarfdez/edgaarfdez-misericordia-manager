import ground from './viario18.json' with {type:'json'}
import * as T from 'three'
import {asentar,frente,zocaloCalle,umbral} from './asiento'
import {documentada,muroPropio,describe,muro} from './fachadas_doc'
import {cubierta,remates,vuelos,PIZARRAS} from './constructivo'
import gis from './ribeira14.json' with {type:'json'}
const white=0xf2eee3,blue=0x304550,metal=0x33403e,stone=0xaf9e87
export function casa14(b,id,fine){
 const row=gis.build[id]
 if(!row)return false
 const {p,s,roof}=row,h=describe.datos[id]?.h?.[0]??row.h,cruz=id==='151347627',muelle=id==='192763329',hall=cruz||muelle
 const c=({151347627:0xac6a51,192763329:0xe9e9dc,195272518:0xe6d6b8,196483977:0xeae3d5,196483981:0xb6a287,196484022:0xf2dcad,196484028:0xe7d8c6})[id]
 const H=cruz?4.7:muelle?6.6:h*3.08+.48
 // La Cruz Roja (orilla de la Misericordia) conserva íntegra su geometría anterior.
 const libre=!cruz,step=hall?H-.3:3.08
 if(libre)asentar(b,id,{p,s,h:hall?1:h},[{p,s,h:hall?1:h}],()=>0,step)
 roof.forEach((face,i)=>{
  const t=T.ShapeUtils.triangulateShape(face.map(([x,z])=>new T.Vector2(x,z)),[])
  for(const f of t)b.tri(...f.map(k=>[face[k][0],H+face[k][2],face[k][1]]),cruz?0x924e39:muelle?0xabb1ac:PIZARRAS[i%4])
 })
 const G=j=>describe(id,0,j,null)
 if(fine&&b.nivel===2&&!hall)cubierta(b,{p,s:s.map((v,j)=>G(j)||v===2?1:0),r:roof,top:H,id,vuelo:vuelos(p.length,G)})
 p.forEach(([x,z],j)=>{
  const [u,v]=p[(j+1)%p.length],L=Math.hypot(u-x,v-z),a=Math.atan2(v-z,u-x)
  const pt=(l,y,d)=>[x+Math.cos(a)*l+Math.sin(a)*d,y,z+Math.sin(a)*l-Math.cos(a)*d]
  const panel=(l,y,d,w,h,k)=>b.quad(pt(l-w/2,y,d),pt(l+w/2,y,d),pt(l+w/2,y+h,d),pt(l-w/2,y+h,d),k)
  const box=(l,y,d,w,h,D,k)=>b.block(...pt(l,y,d),w,h,D,k,a)
  const F0=libre&&!hall&&L>.05?frente(b,x,z,u,v,0,step,h):null
  if(!(F0&&L>1.3&&muroPropio(b,id,0,j,null,fine)))panel(L/2,-.26,0,L,H+.26,F0?muro(id,0,j,c,s[j]):c)
  if(F0&&L>1.3&&documentada(b,id,0,j,{pt,F:F0,L,h,step,top:H,a},fine)){if(fine)remates(b,pt,F0,L,H,describe(id,0,j,null),true);return}
  if(!s[j])return
  const n=Math.max(1,Math.round(L/(hall?3.4:2.55))),w=L/n
  const F=libre?frente(b,x,z,u,v,0,step,hall?1:h):null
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
     const Y0=F?Math.max(.07,F.alta(l,w)+.04):.07
     if(F)b.exacto(true)
     panel(l,Y0,.07,w-.08,y-.24-Y0,0x303a3e)
     if(F){if(fine)umbral(b,box,pt,F,l,w-.1,Y0,id,stone);b.exacto(false)}
     box(l-w/2+.065,0,.25,.19,y-.16,.44,white)
    }
   }
   if(cruz)box(L/2,3.8,.46,L+.2,.32,1.04,0xc1643e)
   return
  }
  const main=s[j]===2
  if(fine)zocaloCalle(b,pt,F,.02,stone,.3,.4,.9)
  b.exacto(true)
  if(main&&F.max<1)box(L/2,3.03,.17,L,.23,.42,stone)
  for(let f=Math.min(0,F.min);f<h;f++){
   const Y=3.08*f+.18,bay=main&&f>0&&f>F.max&&(f===h-1&&id!=='196483981'||id==='196484028'&&f===2)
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
    const cal=F.calle(l);if(f<cal||F.tapado(l,Y))continue
    const f2=f-cal,W=f2?Math.min(w*.62,1.28):w*.8,hueco=f2?F.vano(l,W,Y+.42,2.08):[F.alta(l,W)+.04,Math.min(2.7,Y+2.76-F.alta(l,W)-.04)]
    if(!hueco)continue
    const [base,height]=hueco
    if(!f2&&k===0&&fine)umbral(b,box,pt,F,l,W,base,id,stone)
    panel(l,base,.04,W+.18,height+.1,f2?stone:metal)
    panel(l,base,.055,W,height,f2?0x4c6069:k===0?0x564135:0x344954)
    panel(l,base,.076,.085,height,white)
    panel(l,base+height*.75,.078,W,.083,white)
    if(!main)continue
    for(const dir of [-1,1])box(l+dir*(W*.5+.042),base,.092,.116,height,.21,f2?white:stone)
    if(!f2){box(l,base+height-.02,.17,w-.05,.34,.39,id==='196484028'?0x58433b:0x574e44);continue}
    const len=Math.min(w-.1,W+.49)
    box(l,base-.17,.225,len,.15,.65,stone)
    box(l,base+.83,.53,len,.065,.06,metal)
    if(fine)for(let q=0;q<=8;q++)box(l+(q/8-.5)*(len-.05),base-.04,.53,.031,.89,.036,metal)
   }
  }
  b.exacto(false)
 })
 return true
}
export function paseo14(b,fine){
 const B=b.block
 for(const path of ground.banks.slice(1))for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i],L=Math.hypot(u-x,v-z),a=Math.atan2(v-z,u-x)
  const beam=(y,h,d,c)=>B((x+u)/2,y,(z+v)/2,L,h,d,c,a)
  beam(-4.49,1.16,.41,0x676758);beam(-3.33,3.21,.36,0x928977)
  beam(-.12,.32,.56,0xc6bda8)
  const n=Math.ceil(L/2.5)
  if(fine)for(let k=0;k<n;k++)B(x+(u-x)*k/n,.2,z+(v-z)*k/n,.03,.008,.53,0x72695d,a)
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
