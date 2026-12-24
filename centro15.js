import {asentar,frente,zocaloCalle,umbral,cuerpos as revisar,principal} from './asiento'
import {documentada,muro,muroPropio,describe} from './fachadas_doc'
import {cubierta,bajante,buhardillas,PIZARRAS} from './constructivo'
import {fachadaCentro,retorno,lateralGaleria,losa} from './frentes30'
import {rigido} from './altimetria'
import {casa21,export21} from './chamorro'
import south from './fg20.json'
import real from './fg19.json'
import {valado,prado} from './valado19'
import {muroValado,quiosco} from './urbano25'
import casco from './fg18.json'
import fg from './fg17.json'
import {lotes,casaPraza,praza16} from './patrimonio16'
import stock from './centro15.json'
import partidos from './cuerpos39.json'
const reales={...real,...partidos}
const white=0xf9f6ec, stone=0xb3a38b, slate=0x46505a, iron=0x32363c, glass=0x3e5361
export const signals={'1970232369':[53,524.12],'4512038535':[58,515.74],'7999569865':[70.1,530.38]}
export function centro(b,id,H,fine){
 if(casa21(b,id,H,fine))return true
 if(id==='151332265'){valado(b,H,fine);return true}
 if(id==='187975700'){muroValado(b,H,fine);return true}   // 0.25.0: muro, no vivienda
 if(id==='206371442'){quiosco(b);return true}               // 0.25.0: quiosco de música, no torre
 if(south[id]){if(id==='r8113888')lannion(b,H);const k=b.cota,filas=revisar(id,south[id]);for(const r of filas)cuerpo(b,id,H,fine,r,filas);b.anchor(k);return true}
 if(reales[id]){
  const k=b.cota,filas=revisar(id,reales[id])
  for(const row of filas)cuerpo(b,id,H,fine,row,filas)
  b.anchor(k)
  if(id==='90000000008')prado(b,H)
  return true
 }
 return cuerpo(b,id,H,fine)
}
const paso=(id,{t,h})=>t==="musica"?3.72:id==="195272502"?3.46:t==='mercado'?8.6:t==='concello'?3.46:t==='biblioteca'?3.43:h>=5?2.91:3.12
const cima=(id,{p,t,h},H)=>(t==='mercado'?.8:t==='concello'||t==='biblioteca'?H((p[0][1]+p[1][1])/2):H(p.reduce((a,v)=>a+v[1],0)/p.length))+paso(id,{t,h})*h+.32
// Cota de modelo del forjado de planta baja. Los perfiles de fg20, música y casco 31 lo dibujan 32 cm más alto.
const forjado=(id,f,H)=>f.t==='mercado'?0:cima(id,f,H)-f.h*paso(id,f)-(south[id]||f.t==='musica'||casco[id]&&f.i===31?0:.32)
function cuerpo(b,id,H,fine,part,cuerpos){
 const propia=part||stock[id]||lotes[id]||fg[id]||casco[id]
 if(!propia)return false
 const row=part||revisar(id,[propia])[0],orden=cuerpos?cuerpos.indexOf(row):0
 const {p,s,r,c,t,i,h}=row,market=t==='mercado',town=t==='concello',lib=t==='biblioteca'
 const step=paso(id,row),base=H((p[0][1]+p[1][1])/2),top=cima(id,row,H),suelo0=forjado(id,row,H)
 if(t!=='muralla')asentar(b,id,row,cuerpos||[row],f=>forjado(id,f,H),step)
 // Cubiertas descompuestas en faldones según el esqueleto recto.
 for(const [j,face] of r.entries()){
  const vs=face.map(([x,z])=>new T.Vector2(x,z))
  for(const tri of T.ShapeUtils.triangulateShape(vs,[]))
   b.tri(...tri.map(k=>[face[k][0],top+face[k][2]*(market?.45:1),face[k][1]]),PIZARRAS[+String(id).slice(-3)%4])
 }
 const pr=principal(p,s),generica=!(market||town||lib||['musica','muralla','anexo','nave'].includes(t)||id==='195272502'||casco[id]&&i===31)
 if(fine&&b.nivel===2&&t!=='muralla'&&!market){
  const G=j=>describe(id,orden,j,generica&&s[j]?{t,h,L:1.4,previa:true,s:s[j],c,step,pr:pr===j}:null)
  cubierta(b,{p,s:s.map((v,j)=>v&&(v===2||G(j))?v:0),r,top,id,vuelo:p.map((_,j)=>/^G+[=~#]?$|\^/.test(G(j)?.f.at(-1)??'')?.82:.38),madera:G(s.indexOf(2))?.alero})
 }
 const wood=[7,14,18,44,55,98].includes(i)?0x714438:[16,37,48,69].includes(i)?0x3c5852:white
 if(row.hole)row.hole.forEach(([x,z],j)=>{
  const [u,v]=row.hole[(j+1)%row.hole.length]
  b.quad([x,H(z)-.2,z],[u,H(v)-.2,v],[u,top,v],[x,top,z],0xc8beac)
 })
 p.forEach(([x,z],j)=>{
  const [u,v]=p[(j+1)%p.length],L=Math.hypot(u-x,v-z),a=Math.atan2(v-z,u-x),C=Math.cos(a),S=Math.sin(a)
  const pt=(l,y,d)=>[x+C*l+S*d,y,z+S*l-C*d]
  const box=(l,y,d,w,hh,D,col)=>b.block(...pt(l,y,d),w,hh,D,col,a)
  const rect=(l,y,d,w,hh,col)=>b.quad(pt(l-w/2,y,d),pt(l+w/2,y,d),pt(l+w/2,y+hh,d),pt(l-w/2,y+hh,d),col)
  const band=(y,d,hh,col)=>box(L/2,y,d/2,L,hh,d,col)
  const bottom=Math.min(H(z),H(v))-.27
  const F=frente(b,x,z,u,v,suelo0,step,h)
  const body=market?0x96baba:lib?0xc1ac8e:muro(id,orden,j,c,generica?s[j]:1)
  const g0=generica?{t,h,L,s:s[j],c,step,pr:pr===j}:null
  if(!(s[j]&&L>=1.3&&!market&&muroPropio(b,id,orden,j,g0,fine)))b.quad(pt(0,bottom,0),pt(L,bottom,0),pt(L,top,0),pt(0,top,0),body)
  if(market){
   const burgundy=0x5d3632, trim=0xece9df
   band(top-.26,.38,.26,trim);band(top,.58,.14,slate)
   if(j===1){
    box(L/2,top+.4,-7.65,L*.79,1.66,6.35,burgundy)
    box(L/2,top+2.06,-7.65,L*.82,.17,6.82,slate)
    for(let k=0;k<14;k++)rect(L*(.145+.055*k),top+1.15,-4.46,L*.047,.73,0x493e3e)
   }
   if(j===2)return
   band(4.01,.22,.21,trim);band(8.43,.2,.17,trim)
   rect(L/2,bottom,.018,L,2.1-bottom,trim)
   const W=j===1?4.1:2.9
   for(const side of [-1,1]){
    let width=(L-W)/2-1.6,l=L/2+side*(W/2+.5+width/2)
    rect(l,4.24,.07,width,3.98,burgundy);rect(l,7.04,.09,width,1.18,0x343038)
    box(l,4.17,.23,width+.22,.14,.45,trim)
    for(let k=0;k<=Math.round(width/1.26);k++)box(l+width*(k/Math.round(width/1.26)-.5),4.25,.13,.088,4,.13,0x482725)
    if(fine)for(let k=1;k<=8;k++)rect(l,4.24+.32*k,.084,width,.024,0x382a2a)
    box(L/2+side*(L/2-.41),bottom,.095,.8,top-bottom,.21,trim)
   }
   const y=H((z+v)/2)
   rect(L/2,y-.12,.06,W,3.59,0x253741);rect(L/2,5.63,.085,W,2.42,burgundy)
   for(let k=-2;k<=2;k++)box(L/2+W*k/4,y,.16,.11,3.55,.14,0x736c60)
   for(let side of [-1,1])box(L/2+side*(W/2+.18),y-.26,.25,.34,4.6,.59,0x957367)
   box(L/2,y+3.68,.36,W+.82,.24,.84,trim)
   return
  }
  if(s[j]&&L>=1.3&&documentada(b,id,orden,j,{...g0,pt,F,L,h,step,top,a},fine)){
   if(fine&&b.nivel===2&&s[j]===2&&L>2.2){bajante(b,pt,F,.14,top);const m=describe(id,orden,j,null)?.mans;if(m)buhardillas(b,pt,F,L,top,m,describe(id,orden,j,null))}
   return
  }
  if(id==="195272502"&&j===4){casaPraza({L,H,rect,box,band,top});return}
  if(t==='musica'){
   if(!fine){for(let f=0;f<h;f++) {const y=top-(h-f)*step;rect(L/2,y,.04,L,.25,0xf3e7d8);for(let m=0;m<6;m++){const l=L*(m+.5)/6;rect(l,y+.31,.04,2,2.88,0xf3e7d8);rect(l,y+.49,.08,1.58,2.47,iron)}}return}
   const ivory=0xf3e7d8,N=j%2?5:7,w=L/N
   band(top-.24,.34,.22,ivory)
   band(top,.15,.41,ivory)
   for(let f=0;f<h;f++){
    const y=top-(h-f)*step
    band(y-.12,.17,.16,ivory)
    for(let k=0;k<N;k++){
     const l=(k+.5)*w,bal=f>0&&f<3&&k%3!==2
     const width=k===Math.floor(N/2)?w*.69:w*.47
     const low=f===3?.95:f&&!bal?.56:0
     if(f<F.calle(l))continue
     if(!F.vano(l,width,y+low,step-low-.72,0)||F.alta(l,width)>y+low-.02){
      // Vano de la planta baja recortado por la calle en pendiente.
      const q=F.vano(l,width,y+low,step-low-.72,.05);if(!q)continue
      b.exacto(true);rect(l,q[0],.04,width+.36,q[1]+.3,ivory);rect(l,q[0],.07,width,q[1],0x382d35);if(fine)rect(l,q[0],.09,.08,q[1],ivory);b.exacto(false);continue
     }
     rect(l,y+low-.2,.04,width+.36,step-low-.22,ivory)
     rect(l,y+low,.07,width,step-low-.72,0x382d35)
     if(fine){
      rect(l,y+low,.09,.08,step-low-.72,ivory)
      rect(l,y+step-1.36,.1,width,.08,ivory)
     }
     if(bal){
      box(l,y-.15,.27,width+.65,.21,.76,ivory)
      box(l,y+.85,.59,width+.56,.12,.17,ivory)
      for(let m=-4;m<=4;m++)rect(l+m*(width+.39)/8,y,.59,.095,.85,ivory)
     }
    }
   }
   for(let k=0;k<=N;k++)box(.18+(L-.36)*k/N,bottom,.09,.32,top-bottom,.23,ivory)
   return
  }
  if(casco[id]&&i===31&&L>4){
   const n=Math.round(L/3.3),w=L/n
   for(let f=0;f<h;f++){
    const y=top-(h-f)*step
    b.exacto(true)
    if(f>F.max)rect(L/2,y,.035,L,.22,white)
    for(let k=0;k<n;k++){
     const l=(k+.5)*w,q=f<F.calle(l)||F.tapado(l,y)?null:F.vano(l,w*.64,y+.65,1.66)
     if(!q)continue
     rect(l,q[0],.06,w*.64,q[1],glass)
     if(fine){rect(l,q[0],.08,.08,q[1],white);rect(l,q[0]-.17,.09,w*.73,.19,white)}
    }
    b.exacto(false)
   }
   return
  }
  if(south[id]){
   if(!s[j]||L<1.6||t==='anexo')return
   const front=s[j]===2||[4,5,8,9,78,110,112].includes(i), red=t==='colexio',court=i===4, trim=red?0x974736:court?0x6a5747:0xf5f2e9
   if(!front&&!fine)return
   const wide=t==='franja',bay=t==='galeria',bal=t==='forja',high=fine&&front
   const N=Math.max(1,Math.round(L/(red?2.54:wide?3.23:bal?2.65:2.91))),w=L/N
   const base=top-step*h,entry=j===principal(p,s)||court&&L>16
   if(high){
    band(top-.22,.23,.19,trim)
    zocaloCalle(b,pt,F,.018,red?0x885143:stone,.35,.24,1)
    if(red||court||[8,15,54,65].includes(i))for(const l of [.16,L-.16])box(l,bottom,.056,.29,top-bottom,.13,red?trim:stone)
   }
   b.exacto(true)
   for(let f=Math.min(0,F.min);f<h;f++){
    const y=base+step*f
    if(high&&f>F.max&&(court||red||wide||bal&&f===F.max+1))band(y-.12,.105,.15,red?trim:court?iron:white)
    if(t==='nave'&&h===1){
     if(front&&f===F.calle(L/2)){const W=Math.min(L-.5,3.8),Y=F.alta(L/2,W)+.04;rect(L/2,Y,.04,W,Math.min(2.6,top-.3-Y),0x776a5d);umbral(b,box,pt,F,L/2,W,Y,id)}
     continue
    }
    if(!high&&L>12&&wide&&f>F.max){rect(L/2,y+.68,.04,L-.93,1.48,glass);continue}
    for(let k=0;k<N;k++){
     const l=(k+.5)*w,cal=F.calle(l),bajo=f===cal,door=bajo&&entry&&k===Math.floor(N/2)
     if(f<cal||F.tapado(l,y))continue
     const gal=front&&bay&&f>F.max&&f>0&&(f===h-1||i===75||i===11&&k===0)
     const rail=front&&f>cal&&!gal&&(bal||bay&&f===cal+1),shop=bajo&&front&&[2,3,9,11,20,21,22,23,24,27,39,40,41,50,52,60,61,72,74,75,93,94,100,101,106,112,119].includes(i)
     const W=Math.min(w-.28,gal?w-.13:shop?w*.85:wide?w*.78:red?1.54:rail?1.29:1.16)
     const G=F.alta(l,W),hueco=door?[G+.05,Math.min(2.75,y+step-.4-G-.05)]:F.vano(l,W,shop?G+.12:y+(gal||rail?.16:.77),shop?Math.min(2.8,y+step-.52-G-.12):step-.52-(gal||rail?.16:.77))
     if(!hueco)continue
     const [Y,ht]=hueco
     if(door&&high)umbral(b,box,pt,F,l,W,Y,id)
     const D=high&&gal?.51:.09
     if(high){
      if(gal)box(l,Y-.13,.22,W+.1,ht+.26,.51,white)
      else rect(l,Y-.11,.048,W+.24,ht+.24,red?trim:wide?iron:stone)
     }
     rect(l,Y,D,W,ht,door?0x513f36:[0x40515f,0x556b77,0x384653,0x596875][(i+f+k)%4])
     if(!high)continue
     const div=gal?4:wide||shop?3:2
     for(let u=1;u<div;u++)rect(l-W/2+W*u/div,Y,D+.014,.058,ht,trim)
     rect(l,Y+ht*.7,D+.021,W,.069,trim)
     if(!door&&!gal)box(l,Y-.13,.095,W+.24,.105,.22,red?trim:stone)
     if(rail){
      box(l,Y-.14,.28,W+.33,.12,.65,stone)
      box(l,Y+.85,.59,W+.26,.06,.055,iron)
      for(let m=0;m<8;m++)rect(l+(m/7-.5)*(W+.22),Y-.05,.59,.041,.9,iron)
     }
    }
   }
   b.exacto(false)
   return
  }
  if(part){
   if(t==='muralla'||t==='anexo'||!s[j]||L<2)return
   const front=s[j]===2,datum=top-h*step-.32
   if(t==='nave'&&h===1){
    if(front&&L>4){
     const W=Math.min(4,L-.4),Y=F.alta(L/2,W)+.04
     if(top-.36-Y>1.9){b.exacto(true);rect(L/2,Y,.04,W,Math.min(3.1,top-.36-Y),0x959b99);umbral(b,box,pt,F,L/2,W,Y,id);b.exacto(false)}
    }
    return
   }
   if(!fine&&!front)return
   const N=Math.max(1,Math.round(L/(i===5?3.04:i===21?3.8:3.34))),w=L/N
   if(fine&&front)band(top-.19,.22,.19,white)
   if(fine&&L>1.6)zocaloCalle(b,pt,F,.014,stone,.35,.5,1.1)
   b.exacto(true)
   for(let f=Math.min(0,F.min);f<h;f++){
    const y=datum+f*step
    if(!fine&&L>9&&f>F.max){
     rect(L/2,y+.83,.025,L-.84,1.36,0x60717b)
     continue
    }
    for(let k=0;k<N;k++){
     const l=(k+.5)*w,cal=F.calle(l),door=f===cal&&front&&k===Math.floor(N/2)
     if(f<cal||F.tapado(l,y))continue
     const bay=front&&f>cal&&t==='galeria'&&(k===0||k===N-1||i===15&&k%3===0)
     const bal=front&&f>cal&&(t==='forja'||i===5&&!bay&&k%2===1)
     const W=Math.min(w-.35,bay?w-.25:bal?1.38:i===21?2.16:1.55)
     const G=F.alta(l,W),hueco=door?[G+.05,Math.min(2.75,y+step-.4-G-.05)]:F.vano(l,W,y+(bay?.33:bal?.12:.86),step-.46-(bay?.33:bal?.12:.86))
     if(!hueco)continue
     const [Y,ht]=hueco
     if(door&&fine)umbral(b,box,pt,F,l,W,Y,id)
     const D=bay&&fine?.46:.048
     if(fine&&front){
      if(bay)box(l,Y-.13,.21,W+.18,ht+.27,.46,white)
      else rect(l,Y-.11,.023,W+.21,ht+.22,i===5?stone:white)
     }
     rect(l,Y,D,W,ht,door?0x52483f:[0x455662,0x647883,0x52636c][(f+i+k)%3])
     if(!fine||!front)continue
     rect(l,Y,D+.01,.065,ht,white)
     if(bay||i===21)rect(l,Y+ht*.66,D+.016,W,.08,white)
     if(bal){
      box(l,y+.01,.28,W+.42,.12,.65,stone)
      rect(l,y+.27,.58,W+.36,.74,iron)
      rect(l,y+.35,.59,W+.3,.56,0x7b8987)
     }
    }
   }
   b.exacto(false)
   return
  }
  if(!s[j]||L<1.3)return
  const front=s[j]===2||id==="195272464"&&j===3, hero=j===0&&(town||lib)
  const calle=front&&fachadaCentro((x+u)/2,(z+v)/2)
  const cornice=t==='canteria'||lib||town?stone:white
  if(!fine&&!hero&&!front)return
  if(!fine&&!hero&&(lotes[id]||fg[id]||casco[id])&&L<3.6)return
  if(!fine&&!hero){
   b.exacto(true)
   if(front)for(let f=Math.min(0,F.min);f<h;f++){
    const gal=t==='galeria'&&(f===h-1||fg[id]&&f>=2)&&f>0&&f>F.max
    const width=gal?L-.2:L*.69
    if(gal){
     const y=top-(h-f)*step+.25
     rect(L/2,y,.047,width,2.16,calle?0x536976:0x889aa5)
     if(calle){
      const n=Math.ceil(L/.79)
      for(let k=1;k<n;k++)rect(.13+(L-.26)*k/n,y,.066,.069,2.16,wood)
      rect(L/2,y+.92,.071,width,.079,wood)
     }
    }
    else{const n=Math.max(1,Math.round(L/3));for(let k=0;k<n;k++){const l=(k+.5)*L/n,W=Math.min(L/n-.18,1.22),q=f<F.calle(l)||F.tapado(l,top-(h-f)*step)?null:F.vano(l,W,top-(h-f)*step+.38,1.6);if(q)rect(l,q[0],.047,W,q[1],0x47535d)}}
   }
   b.exacto(false)
   return
  }
  band(top-.26,.21,.23,cornice);band(top-.03,.41,.095,slate)
  if(hero&&town){
   // La ampliación acristalada se une al edificio de revoco por la junta vertical.
   const width=20.6,join=width+2.5
   rect((L+width)/2,base-1,.04,L-width,top-base+1,0xc1beb8)
   rect(width+1.25,base-.5,.09,2.5,top-base+.68,0x42515b)
   for(let f=0;f<3;f++){
    const y=base+step*f
    rect((L+join)/2,y+(f?.84:0),.095,L-join,f?1.54:2.71,f?0x7d919e:glass)
    for(let k=0;k<8;k++)rect(join+k*(L-join)/8,y,.113,.047,step,0x8e8d88)
    rect(width+1.25,y,.119,2.5,.088,iron)
    for(let k=0;k<7;k++){
     const l=(k+.5)*width/7,door=f===0&&k===3,Y=y+(f?.72:door?-.15:.28),ht=door?3.08:f?1.8:2.5
     rect(l,Y-.15,.05,door?2.7:1.55,ht+.35,stone)
     rect(l,Y,.09,door?2.09:1.15,ht,door?0x322c25:glass)
     // Frentes de cantería del consistorio. Mantener el número de huecos.
     for(const side of [-1,1])box(l+side*(door?1.18:.675),Y-.15,.094,door?.26:.18,ht+.35,.115,stone)
     box(l,Y+ht+.04,.115,door?2.7:1.55,.16,.17,stone)
     rect(l,Y,.12,.064,ht,0x755744);rect(l,Y+ht*.7,.13,1.18,.07,white)
     if((f===1&&k===3)||(f===2&&k%2===1)){
      const bw=f===1?4.6:1.97
      box(l,Y-.18,.41,bw,.16,.93,stone);box(l,Y+.72,.86,bw,.071,.08,iron)
      retorno(pt,b,l,bw,Y+.72,.86,iron)
      for(let m=0;m<=Math.ceil(bw/.19);m++)rect(l+bw*(m/Math.ceil(bw/.19)-.5),Y-.05,.85,.042,.82,iron)
     }
    }
   }
   for(const k of [1,3,5]){
    const x=(k+.5)*width/7
    rect(x,base+7.13,.91,1.43,.67,0x563254)
    rect(x,base+7.13,.916,1.44,.07,0xd1ad60)
   }
   for(let k=0;k<19;k++)box(width-.16,base+k*.55,.08,k%2?.28:.49,.52,.2,stone)
   for(let k=0;k<3;k++)box(width/2,base-.23,.48+k*.32,4.75,.41-k*.11,.33,stone)
   return
  }
  if(hero&&lib){
   for(let k=0;k<17;k++)rect(L/2,base+.58*k,.015,L,.026,0x90806b)
   for(let k=0;k<3;k++){
    const l=L*(k+.5)/3
    for(let f=0;f<3;f++){
     let y=base+3.46*f+(f===0&&k!==1?.87:.16)
     rect(l,y-.14,.045,1.86,2.69,0xb19a77)
     rect(l,y,.073,1.49,2.43,f===0?0x633922:glass)
     for(let m=-1;m<=1;m++)rect(l+.62*m,y,.11,.08,2.43,0x754836)
     for(let m=1;m<=3;m++)rect(l,y+m*.58,.114,1.49,.05,0x98704e)
    }
    rect(l,base+11.1,.04,1.22,1.32,glass)
   }
   for(const l of [.31,L-.31])box(l,base-.5,.09,.43,top-base+.45,.2,stone)
   for(let k=0;k<3;k++){
    box(L*(k+.5)/3,base+9.77,.16,2.1,.16,.44,stone)
    box(L*(k+.5)/3,base+6.32,.16,2.1,.16,.44,stone)
   }
   band(base+3.36,.97,.22,stone)
   for(let k=0;k<=42;k++)rect((k+.5)*L/43,base+3.58,.91,.05,1,iron)
   box(L/2,base+4.56,.91,L,.085,.084,iron)
   retorno(pt,b,L/2,L,base+4.56,.91,iron)
   for(let k=0;k<9;k++)box((k+.5)*L/9,base+2.92,.34,.19,.44,.74,stone)
   band(top-.43,.55,.3,stone)
   box(L/2,top-.12,.13,2.21,1.47,.5,stone)
   rect(L/2,top,.4,1.56,1.17,0xe2ceb1)
   for(let k=-4;k<=4;k++)b.tri(pt(L/2,top+1,.416),pt(L/2+k*.17,top+.14,.416),pt(L/2+k*.17+.022,top+.14,.416),iron)
   b.tri(pt(L/2,top+.95,.42),pt(L/2,top+.95,.84),pt(L/2,top+.41,.42),iron)
   return
  }
  const main=front&&(L>2.7||j===principal(p,s)&&L>1.4), n=Math.max(1,Math.round(L/(front?2.72:3.5))),w=L/n
  const y0=top-h*step-.32
  zocaloCalle(b,pt,F,.012,stone)
  b.exacto(true)
  for(let f=Math.min(0,F.min);f<h;f++){
   const y=y0+f*step
   const gal=main&&t==='galeria'&&f>0&&f>F.max&&(f===h-1||((casco[id]?[36,44,45,46,61,62,63,78,79,85]:fg[id]?[0,1,9,10,13,14,25,30,34,41,42,49,51,53]:lotes[id]?[1,2,3,7,8,21,36,47,53,56,58,79,87]:[12,17,32,33,34,35,41,42,45,46,49,54,104,105,106]).includes(i)&&f>=2))
   if(gal&&F.tapado(L/2,y))continue
   if(gal){
    box(L/2,y+.08,.31,L-.1,step-.12,.66,wood)
    box(L/2,y,.29,L+.04,.14,.91,stone)
    rect(L/2,y+.42,.65,L-.26,step-.77,0x526879)
    if(calle)lateralGaleria(pt,b,L,y,step,wood,glass)
    const m=Math.ceil(L/.79)
    for(let k=1;k<m;k++)rect(.13+(L-.26)*k/m,y+.36,.662,.069,step-.65,wood)
    for(const dy of [.92,step-1.04])rect(L/2,y+dy,.667,L-.2,.079,wood)
    if(fine&&!fg[id]&&!casco[id])for(let k=0;k<n;k++)box((k+.5)*w,y-.33,.21,.14,.32,.49,stone)
    continue
   }
   for(let k=0;k<n;k++){
    const l=(k+.5)*w,cal=F.calle(l),door=f===cal&&main&&k===i%n
    if(f<cal||F.tapado(l,y))continue
    const shop=main&&f===cal&&h>1&&L>4.1&&i!==2
    const bal=main&&f>cal&&(t==='forja'||t==='canteria'&&f===cal+1||t==='galeria'&&f===cal+1)
    const W=Math.min(w-.28,shop&&!door?w*.84:t==='franja'?1.87:bal?1.3:1.15)
    const G=F.alta(l,W),hueco=door||shop?[G+.05,Math.min(2.95,y+step-.39-G-.05)]:F.vano(l,W,y+(bal?.14:.74),step-.39-(bal?.14:.74))
    if(!hueco||hueco[1]<.5)continue
    const [Y,hh]=hueco
    if(door&&fine)umbral(b,box,pt,F,l,W,Y,id)
    rect(l,Y-.11,.042,W+.24,hh+.26,t==='canteria'?0x92816d:stone)
    rect(l,Y,.079,W,hh,door?0x553928:[0x344651,0x556b77,0x45535d][(i+f+k)%3])
    if(!fine)continue
    rect(l,Y,.095,.068,hh,wood);rect(l,Y+hh*.69,.103,W,.07,wood)
    if(calle){
     // Dar espesor a las jambas y umbrales existentes. Sin rótulos ni nuevos vanos.
     const marco=shop?wood:t==='canteria'?0x92816d:stone
     for(const side of [-1,1])box(l+side*(W/2+.065),Y-.11,.078,.108,hh+.26,.12,marco)
     box(l,Y+hh+.067,.102,W+.24,.115,.16,marco)
     if(!door&&!bal)box(l,Y-.11,.103,W+.24,.102,.21,marco)
    }
    if(shop)box(l,Y+hh+.07,.18,w-.08,.21,.43,[iron,0x743c32,0x345f57][i%3])
    if(bal){
     const bw=Math.min(w-.08,W+.53)
     box(l,y+.02,.26,bw,.11,.69,stone)
     box(l,y+1,.58,bw,.065,.074,iron)
     for(let m=0;m<=8;m++)rect(l+bw*(m/8-.5),y+.12,.58,.041,.88,iron)
     if(calle)retorno(pt,b,l,bw,y+1,.58,iron)
     else for(const side of [-1,1])box(l+side*bw/2,y+1,.31,.05,.06,.55,iron)
    }else if(!shop&&!door)rect(l,Y-.13,.113,W+.32,.105,white)
   }
  }
  b.exacto(false)
 })
 return true
}
import * as T from 'three'
export function export15(scene,batch,H){
 export21(scene,batch,H)
 for(const [id,a] of Object.entries({...stock,...lotes,...fg,...casco,...real,...south})){
  const b=batch();centro(b,id,H,true)
  const m=b.mesh();m.name=(south[id]?"FG20_":real[id]?"FG19_":casco[id]?"FG18_":fg[id]?'FG17_':lotes[id]?'F6_':'Centro15_')+id+'_'+ (id==='187975700'?'muralla':(a.t||a[0].t));scene.add(m)
 }
 const b=batch();praza(b,H);const m=b.mesh();m.name='Centro15_Praza';scene.add(m)
}
import paving from './praza15.json'
import {enPlaza} from './real/praza40'
export function praza(b,H){
 praza16(b,H)
 for(const [j,v] of paving.entries()){
  const pt=i=>[v[i]/1000,H(v[i+1]/1000)+.014,v[i+1]/1000]
  for(let i=0;i<v.length;i+=6)if(!enPlaza((v[i]+v[i+2]+v[i+4])/3000,(v[i+1]+v[i+3]+v[i+5])/3000))b.tri(pt(i),pt(i+2),pt(i+4),losa(v,i,j))
 }
 // 0.25.0: posición del monumento según Google Maps (43.6624393, −7.5956267), al norte del centro de la plaza.
 const X=-38.1,Z=562.0,Y=H(Z),B=b.block,bronze=0x46534a
 // Todas las piezas del bronce y el pedestal comparten la misma cota.
 b.anchor(rigido(X,Z))
 for(const [w,y,h,k] of [[3.52,-.17,.39,stone],[3.1,.22,.21,0xc3b59f],[2.65,.43,.32,stone],[2.2,.75,.22,0x94846f],[1.88,.97,2.52,0xac9d8b],[2.05,3.49,.18,0x958777],[2.27,3.67,.24,stone],[1.76,3.91,.16,bronze]])B(X,Y+y,Z,w,h,w,k)
 B(X,Y+1.6,Z-.96,.94,1.32,.08,bronze)
 // Silueta de la escultura de Pastor Díaz, con levita y libro.
 function lathe(cx,cz,rs,k){
  for(let j=1;j<rs.length;j++)for(let m=0;m<10;m++){
   const pt=(i,t)=>[X+cx+rs[i][1]*Math.cos(t*Math.PI/5),Y+rs[i][0],Z+cz+rs[i][2]*Math.sin(t*Math.PI/5)]
   if(rs[j][1])b.quad(pt(j-1,m),pt(j,m),pt(j,m+1),pt(j-1,m+1),k);else b.tri(pt(j-1,m),pt(j,m),pt(j-1,m+1),k)
  }
 }
 for(const s of [-1,1]){
  B(X+.16*s,Y+4.07,Z+s*.11,.23,.14,.42,bronze)
  lathe(.16*s,.1*s,[[4.16,.09,.11],[4.63,.119,.135],[5.16,.14,.17]],bronze)
  lathe(.36*s,-.07,[[5.08,.078,.09],[5.42,.105,.15],[5.83,.11,.14],[5.92,.025,.02]],bronze)
 }
 lathe(0,.04,[[4.55,.39,.245],[5.19,.288,.19],[5.68,.342,.237],[5.87,.39,.202],[6,.113,.1],[6.06,.115,.1]],bronze)
 lathe(0,-.045,[[6,.086,.117],[6.11,.156,.186],[6.29,.185,.19],[6.42,.12,.15],[6.47,0,0]],bronze)
 B(X-.32,Y+5.09,Z-.24,.41,.09,.36,0x656354,.24)
 b.anchor()
 // 0.39: los cinco faroles que había aquí no existen (panorámica de 2018); la plaza se alumbra desde las fachadas.
 for(let x of []){
  const y=H(593)
  b.anchor(rigido(x,593))
  B(x,y,593,.19,3.84,.19,iron);B(x,y,593,.39,.54,.39,iron)
  B(x,y+3.74,593,.58,.13,.58,iron);B(x,y+3.87,593,.44,.69,.44,0xffe6bc);B(x,y+4.56,593,.62,.13,.62,iron)
  for(const dx of [-.22,.22])for(const dz of [-.22,.22])B(x+dx,y+3.87,593+dz,.043,.69,.043,iron)
  b.anchor()
 }
}
export function lannion(b,H){
 for(const [x,z] of [[-306.2,651.2],[-300.2,653.7],[-333.9,662],[-347.2,659.1],[-353.1,664.7],[-366.2,655.5]]){
  const y=H(z),r=z<655?1.86:2.9+.44*Math.sin(x)
  b.block(x,y-.22,z,.4,r,.4,0x695949)
  const p=(j,k)=>[x+r*Math.cos(j*Math.PI/4)*Math.sin(k*Math.PI/4),y+1.47*r-r*1.17*Math.cos(k*Math.PI/4),z+r*Math.sin(j*Math.PI/4)*Math.sin(k*Math.PI/4)]
  for(let j=0;j<8;j++)for(let k=0;k<4;k++){
   const col=[0x354f35,0x41633b,0x567947,0x71914f][k]
   if(k)b.tri(p(j,k),p(j+1,k),p(j+1,k+1),col)
   if(k<3)b.tri(p(j,k),p(j+1,k+1),p(j,k+1),col)
  }
 }
}
