import {QUITAR44} from './cero/quitar44'
import {arbol44} from './cero/verde44.js'
import { rigido } from './altimetria'
import {asentar,frente,zocaloCalle,umbral} from './asiento'
import {documentada,muroPropio,describe,muro} from './fachadas_doc'
import {cubierta,remates,vuelos,PIZARRAS} from './constructivo'
import D from './norte22.json'
import {ShapeUtils,Vector2} from 'three'
const glass=0x456175,white=0xf2eee3,iron=0x454947,stone=0xb3a99a
const colors=[0xe0c7ae,0xcacdd0,0xeee7d6,0xcabfaa,0xe7ded2,0xe0d4c7,0xeaebe5,0xc7b49b,0xe4edf0,0xf6e6db,0xe4d9bd,0x94897c,0xccc8ba,0x958876,0xd7b4a3,0xe1a88b,0xe4e1d4,0x9d947d,0xcab699]
function roof(b,row,i,fine){
 const {r,y}=row
 for(const [j,F] of r.entries()){
  const p=F.map(([x,z,d])=>[x,y+d,z])
  const color=i===8?0xb9bdb6:i===5?[0x82858a,0x999994,0x73767a][j%3]:i===18?0x72787e:PIZARRAS[i%4]
  for(const tri of ShapeUtils.triangulateShape(F.map(([x,z])=>new Vector2(x,z)),[]))b.tri(...tri.map(k=>p[k]),color)
  if(fine&&b.nivel!==2)F.forEach(([x,z,d],k)=>{
   const [u,v,h]=F[(k+1)%F.length]
   if(d<.05||h<.05||x>u||Math.abs(d-h)>.04||Math.hypot(u-x,v-z)<.6)return
   b.block((x+u)/2,y+d-.045,(z+v)/2,Math.hypot(u-x,v-z),.115,.17,0x4b525b,Math.atan2(v-z,u-x))
  })
 }
 for(const [x,z,w,l,alt,a] of row.equip){
  const light=i===8||w>3.9,vent=w<1.6,Y=y+alt
  if(light){
   b.block(x,Y-.05,z,w+.14,.26,l+.14,0xc0c1ba,a)
   b.block(x,Y+.21,z,w,.09,l,0x93aaad,a)
   if(w>3)for(let k=-1;k<=1;k++)b.block(x+Math.cos(a)*k,Y+.3,z+Math.sin(a)*k,.065,.055,l,white,a)
  }else{
   const h=vent?1.18:.97
   b.block(x,Y-.54,z,w,h+.54,l,vent?0xb4ada4:0x848582,a)
   b.block(x,Y+h,z,w+.17,.115,l+.17,vent?iron:0x707479,a)
  }
 }
}
const plano=r=>({p:r.s.map(([x,z])=>[x,z]),s:r.s.map(e=>e[4]),h:r.h,y:r.y})
export function norte(b,id,H,fine,part='todo'){
 const model=D.models[id];if(!model)return false
 const {i}=model,previa=b.cota,filas=model.b.map(plano)
 for(const [orden,row] of model.b.entries()){
  const paso=i===5?3.12:i===18?2.9:i===7?3.3:3
  if(i!==17&&i!==11&&i!==13)asentar(b,id,filas[orden],filas,f=>f.y-paso*f.h,paso)
  if(part!=='fachada')roof(b,row,i,fine)
  const G=j=>describe(id,orden,j,null)
  if(fine&&b.nivel===2&&part!=='fachada')cubierta(b,{p:row.s.map(([x,z])=>[x,z]),s:row.s.map((e,j)=>G(j)||e[4]===2?1:0),r:row.r,top:row.y,id,vuelo:vuelos(row.s.length,G)})
  if(part==='cubierta')continue
  const {s,h,y}=row
  let entry=s.reduce((best,e,j)=>e[4]===2&&(best<0||length(e)>length(s[best]))?j:best,-1)
  if(entry<0)entry=i===7?2:i===8?0:-1
  function length([x,z,u,v]){return Math.hypot(x-u,z-v)}
  const step=i===5?3.12:i===18?2.9:i===7?3.3:3
  for(const [j,[x,z,u,v,side]] of s.entries()){
   const L=Math.hypot(u-x,v-z),a=Math.atan2(v-z,u-x),C=Math.cos(a),S=Math.sin(a)
   const P=(l,Y,d)=>[x+C*l+S*d,Y,z+S*l-C*d]
   const B=(l,Y,d,w,H,t,k)=>b.block(...P(l,Y,d),w,H,t,k,a)
   const R=(l,Y,d,w,H,k)=>b.quad(P(l-w/2,Y,d),P(l+w/2,Y,d),P(l+w/2,Y+H,d),P(l-w/2,Y+H,d),k)
   const F=frente(b,x,z,u,v,y-step*h,step,h),floor=F.g
   const wall=colors[i],trim=i===0?0x965341:i===1?0x344c79:i===5?0x914f45:i===15?0xf0d2b6:0xe9e5d9
   const top=i===17?floor(L/2)+2.25:y
   if(!muroPropio(b,id,orden,j,null,fine))b.quad([x,H(z)-.23,z],[u,H(v)-.23,v],[u,top,v],[x,top,z],muro(id,orden,j,wall,i===17||i===5?1:side))
   if(documentada(b,id,orden,j,{pt:P,F,L,h,step,top,a},fine)){if(fine)remates(b,P,F,L,top,G(j),true);continue}
   if(!side||L<.45)continue
   if(i===17||i===11||i===13){
    B(L/2,top-.12,0,L,.14,.29,0x7d786b)
    if(i===13&&L>4){
     for(let l of [L*.26,L*.74]){
      const g=F.alta(l,L*.35)+.03;b.exacto(true);R(l,g,.04,L*.35,Math.min(2.1,top-2.2-g),0x766c62);b.exacto(false)
      R(l,top-2.1,.04,L*.32,1.77,0x71665d)
      B(l,top-2.24,.15,L*.37,.16,.34,stone)
     }
    }
    if(fine)for(let k=0;k<L-.5;k+=.64)B(k+.27,floor(k)+.09,.042,.53,.26,.09,0x857a66)
    continue
   }
   B(L/2,top-.17,.04,L,.18,.27,iron)
   if(L<1.46)continue
   if(fine&&L>3){b.exacto(true);B(.18,floor(.18)-.04,.11,.08,top-floor(.18),.08,0x777571);b.exacto(false)}
   if(i===8){
    b.exacto(true)
    R(L/2,top-3.54,.02,L,2.86,0x2d5876)
    B(L/2,top-.89,.17,L,.84,.38,0xc3d3de)
    const n=Math.ceil(L/1.82)
    for(let k=0;k<n;k++)B((k+.5)*L/n,top-3.64,.11,.094,2.8,.14,white)
    if(j===entry)B(L/2,top-4.23,.54,L*.36,1.13,.22,white)
    b.exacto(false)
    continue
   }
   if(i===7&&j===entry){
    b.exacto(true)
    const alero=Math.max(top-3.43,F.alta(L/2,4.6)+2.5)
    if(alero<top-.5){
     B(L/2,alero,.88,4.65,.21,1.86,stone)
     for(const l of [L/2-2,L/2+2])B(l,floor(l)-.1,1.54,.18,alero+.17-floor(l),.18,iron)
    }
    b.exacto(false)
   }
   if(i===5||i===7||i===18||i===0)B(L/2,top-.34,.17,L,.13,.46,trim)
   const n=Math.max(1,Math.round(L/(i===5?2.48:i===18?3.5:i===7?2.15:i===12?3.7:3.04))),w=L/n
   b.exacto(true)
   for(let f=Math.min(0,F.min);f<h;f++){
    const Y=top-step*(h-f)
    if(f>F.max&&(i===5||i===18||i===7||i===0)){
     B(L/2,Y-.17,.12,L,.23,.38,i===5?trim:white)
     if(i===5)R(L/2,Y+.06,.035,L,.48,trim)
    }
    for(let k=0;k<n;k++){
     const l=(k+.5)*w,cal=F.calle(l),bajo=f===cal,ground=F.alta(l,w*.7)+.04
     if(f<cal)continue
     const door=bajo&&j===entry&&k===Math.floor(n/2)
     if(bajo&&i===0&&side===2&&!door){
      B(l-w*.44,F.g(l-w*.44)-.3,.18,.32,Math.max(.5,Y+step-F.g(l-w*.44)+.3),.34,stone)
      R(l,ground+.45,.043,w*.64,1.62,glass)
      R(l,ground+.45,.052,.084,1.62,white)
      continue
     }
     if(bajo&&(door||i===16||i===12||((i===0||i===1||i===15)&&side===2))){
      const W=w*(i===16||i===12?.88:.72),T=Math.max(.82,Math.min(2.94,(h>1?Y+step:top)-ground-.18))
      R(l,ground,.048,W,T,door?0x49443e:i===1?glass:0x958f83)
      if(door&&fine)umbral(b,B,P,F,l,W,ground,id,stone)
      if(door){
       R(l,ground+.22,.062,W*.77,T*.71,i===12?0x57695a:glass)
       B(l,ground+T,.23,W+.27,.14,.52,stone)
       if(i===9)for(let m=0;m<10;m++){
        const a=m*Math.PI/10
        b.quad(P(l+W*.45*Math.cos(a),ground+T-.38+W*.23*Math.sin(a),.08),P(l+W*.45*Math.cos(a+.315),ground+T-.38+W*.23*Math.sin(a+.315),.08),P(l+W*.45*Math.cos(a+.315),ground+T+.16,.08),P(l+W*.45*Math.cos(a),ground+T+.16,.08),wall)
       }
      }else if(fine)for(let m=1;m<9;m++)R(l,ground+T*m/9,.06,W,.021,iron)
      continue
     }
     if(i===1&&k===1&&f>F.max)R(l,Y,.025,w*.8,step,trim)
     if(i===0&&f>F.max&&k%4===0)R(l,Y,.025,w*.92,step,trim)
     if(i===5&&f>cal&&fine){
      R(l,Y+2.03,.057,w*.94,.22,0xcac0ad)
      R(l,Y+2.3,.048,w*.96,.17,0xe7ded0)
     }
     if(i===15&&f>=h-2&&f>F.max)R(l,Y,.031,w,step,0xcdcbc6)
     const alto=f>cal,gallery=(i===7&&alto)||(i===5&&alto&&L<18&&j<19&&j%3===0)||(i===1&&k%3===0&&alto)
     const balcony=i===18&&alto&&(side===2||L>20)||i===10&&alto&&j===entry||i===0&&alto&&k%4===2
     let bottom=alto?Y+(gallery?.28:balcony?.21:.73):Math.max(ground+.5,Y+.6)
     const W=w*(gallery?.97:i===5?.73:i===4?.36:i===9?.41:balcony?.71:.55)
     const height=Math.min(gallery?2.35:balcony?2.2:i===5?1.32:1.55,(f<h-1?Y+step:top)-bottom-.19)
     if(height<.5)continue
     const dep=gallery?.31:.1
     if(gallery)B(l,bottom-.08,.13,W,height+.16,.32,white)
     R(l,bottom-.05,dep,W+.12,height+.12,i===9?0x795742:white)
     R(l,bottom,dep+.016,W,height,i===14?0xc1bba8:glass)
     if(fine||gallery){
      const count=gallery?4:2
      for(let m=1;m<count;m++)R(l+W*(m/count-.5),bottom,dep+.034,.055,height,white)
      if(gallery)for(let d of [.28,.75])R(l,bottom+height*d,dep+.04,W,.055,white)
      if(i===4)for(let m=-2;m<=2;m++)R(l+m*W*.17,bottom,dep+.05,.024,height,iron)
      if(!balcony)R(l,bottom-.12,dep+.025,W+.22,.09,stone)
     }
     if(balcony){
      B(l,Y+.02,.39,w*.92,.17,.85,0xd9d3c7)
      B(l,Y+.98,.8,w*.89,.065,.067,iron)
      R(l,Y+.12,.78,w*.9,.52,i===18?0xd4c0a3:0x787777)
      for(let m=-3;m<=3;m++)R(l+w*m*.14,Y+.12,.814,.037,.86,iron)
     }
    }
   }
   b.exacto(false)
  }
 }
 if(Number.isFinite(previa))b.anchor(previa)
 return true
}
export function espacios(b,H,arb=b,suelo){
 for(const [i44,[color,h,vs]] of D.green.entries())if(!QUITAR44.norte22.has(i44))b.tri(...vs.map(([x,z])=>[x,H(z)+h,z]),color)
 for(const [x,z] of D.lights){
  arb.block(x,H(z),z,.105,5.1,.105,iron);arb.block(x,H(z)+5,z,.62,.17,.27,0xd1d2c8)
 }
 for(const [g,h,k] of D.lines)g.slice(1).forEach(([u,v],j)=>{
  const [x,z]=g[j],n=Math.ceil(Math.hypot(u-x,v-z)/2.65)
  const point=(t,e)=>[x+t*(u-x),H(z+t*(v-z))+e,z+t*(v-z)]
  function rail(a,c,color){b.quad(point(0,a),point(1,a),point(1,c),point(0,c),color)}
  if(k!=='red')rail(-.16,k==='granito'?h:.41,0xa99f8c)
  rail(h-.08,h,k==='granito'?0x756f63:iron)
  if(k==='red')for(let e=.3;e<h;e+=.35)rail(e,e+.019,iron)
  for(let m=0;m<=n;m++){
   if(j&&!m)continue
   b.block(...point(m/n,-.09),.126,h+.12,.126,k==='granito'?stone:iron)
  }
 })
 for(const [x,z,r] of D.trees){
  if(suelo&&r>3){arbol44(x,z,r,suelo(x,z));continue}   // 0.44: copa con lóbulos; una sola masa quedaba rala
  const y=H(z)
  arb.anchor?.(rigido(x,z))   // 0.28.0: copa y tronco como un cuerpo rígido (árbol vertical)
  arb.block(x,y-.15,z,.2,1.24*r,.2,0x765844)
  function crown(k,m){
   const t=k*Math.PI/4+m*.19,q=Math.PI*m/5,R=r*Math.sin(q)*(.91+.08*Math.sin(3*t+x))
   return [x+R*Math.cos(t),y+r*(1.73-Math.cos(q)),z+R*Math.sin(t)]
  }
  for(let k=0;k<8;k++)for(let m=0;m<5;m++){
   const a=crown(k,m),c=crown(k+1,m),d=crown(k+1,m+1),e=crown(k,m+1),color=[0x3d5a39,0x4b6945,0x527949,0x69884b,0x849e60][m]
   if(m)arb.tri(a,c,d,color)
   if(m<4)arb.tri(a,d,e,color)
  }
 }
 arb.anchor?.()
}
export function export22(scene,batch,H){
 for(const [id,m] of Object.entries(D.models)){
  for(const name of ['fachada','cubierta']){
   if(name==='cubierta'&&!m.b.some(v=>v.r.length))continue
   const b=batch();norte(b,id,H,true,name)
   const obj=b.mesh();obj.name='Astra22_'+m.cell+'_'+id+'_'+name;scene.add(obj)
  }
 }
 const b=batch();espacios(b,H);const o=b.mesh();o.name='Astra22_Viario';scene.add(o)
}
