import {viejo41} from './mise41/ambito41'
import {enFase2} from './fase2/ambito42'
import {anotarCopa,anotarTronco} from './grafico/copas.mjs'
import {suelo} from './altimetria'
import {calle,grove} from './exterior'
import * as T from 'three'
import lots from './tramos.json'
import strip from './paseo12.json'
import {dress} from './canteria'
import {asentar,frente} from './asiento'
import {documentada,muroPropio,describe,muro} from './fachadas_doc'
import {cubierta,remates,vuelos,PIZARRAS} from './constructivo'
const chalk=0xf6f2e7,slate=0x505664,metal=0x343e45,concrete=0xb6b0a7,red=0x973432
const glass=[0x426073,0x829398,0x384551,0x5d727e,0x657785]
export function manzana(b,id,fine){
 if(!lots[id])return false
 // 0.39: los inmuebles se asientan en su calle como el resto de la villa. El pabellón deportivo no cambia.
 const doc=describe.datos[id],conFoto=!lots[id].some(q=>q.i===15),cota=b.cota
 for(const [orden,fila] of lots[id].entries()){
  const {p,s,r,h,c,i,t}=fila
  if(conFoto)asentar(b,id,fila,lots[id],()=>0,3.01)
  const G=j=>describe(id,orden,j,null)
  const hall=i===15,school=i===16,tall=h>=5
  const top=hall?8.2:school?h*3.42+.44:3.01*h+.34
  // Only register each shared sloping ridge once per body.
  if(fine&&!hall&&!school){
   const seen=new Set()
   for(const face of r)face.forEach(([x,z,y],k)=>{
    const [u,v,w]=face[(k+1)%face.length],length=Math.hypot(u-x,v-z)
    const key=[x+','+z,u+','+v].sort().join('|')
    if(length<.7||Math.max(y,w)<.12||seen.has(key))return
    seen.add(key)
    const dx=.085*(v-z)/length,dz=.085*(x-u)/length
    b.quad([x+dx,top+y+.055,z+dz],[u+dx,top+w+.055,v+dz],[u-dx,top+w+.055,v-dz],[x-dx,top+y+.055,z-dz],0x777b80)
   })
  }
  const light=hall||school,roof=light?0xd4d3cb:slate
  for(const [j,face] of r.entries()){
   const tri=T.ShapeUtils.triangulateShape(face.map(([x,z])=>new T.Vector2(x,z)),[])
   for(const f of tri)b.tri(...f.map(k=>[face[k][0],top+face[k][2],face[k][1]]),light?roof+(j%3)*0x050505:conFoto?PIZARRAS[+String(id).slice(-3)%4]:roof+(j%3)*0x050505)
  }
  if(conFoto&&fine&&b.nivel===2&&!hall)cubierta(b,{p,s:s.map((v,j)=>G(j)||v===2?1:0),r,top,id,vuelo:vuelos(p.length,G)})
  p.forEach(([x,z],j)=>{
   const [u,v]=p[(j+1)%p.length],L=Math.hypot(u-x,v-z),a=Math.atan2(v-z,u-x)
   if(L<.01)return
   const C=Math.cos(a),S=Math.sin(a)
   const pos=(l,y,d)=>[x+C*l+S*d,y,z+S*l-C*d]
   const box=(l,y,d,w,H,D,col)=>b.block(...pos(l,y,d),w,H,D,col,a)
   const panel=(l,y,d,w,H,col)=>b.quad(pos(l-w/2,y,d),pos(l+w/2,y,d),pos(l+w/2,y+H,d),pos(l-w/2,y+H,d),col)
   const front=s[j]===2,corner=t==='curva'&&x>112&&x<114&&z> -31&&L>5&&L<7
   const F=conFoto&&L>1.2?frente(b,x,z,u,v,0,3.01,h):null
   const g0=F?{t:h>4?'franja':'',h,L,s:s[j],c:doc?.c??c,step:3.01}:null
   if(!(F&&muroPropio(b,id,orden,j,g0,fine)))panel(L/2,-.55,0,L,top+.55,conFoto?muro(id,orden,j,doc?.c??c,school?1:s[j]):corner?red:c)
   if(F&&documentada(b,id,orden,j,{...g0,pt:pos,F,L,h,step:3.01,top,a},fine)){if(fine)remates(b,pos,F,L,top,G(j),true);return}
   if(!s[j]||L<1.32)return
   const base=tall?3.4:3.06,black=i===10||i===25
   const frame=black?0x303638:i===11?0x674139:chalk
   const n=Math.max(1,Math.round(L/(hall?4.1:school?3.22:tall?2.89:3.36))),w=L/n
   if(fine){
    box(L/2,top-.15,.09,L,.145,.32,roof)
    box(L/2,top-.32,.055,L,.17,.22,chalk)
    if(L>5)box(.1,0,.12,.086,top-.18,.09,0x727975)
   }
   if(!hall&&L>2){
    box(L/2,-.12,.045,L,.55,.13,school?0x6a4940:0xa69b88)
    if(school)for(let f=1;f<h;f++)box(L/2,f*3.42-.27,.14,L,.29,.34,0xdedbcf)
   }
   if(hall){
    panel(L/2,0,.02,L,1.08,concrete)
    for(let k=0;k<n;k++){
     const l=(k+.5)*w
     box(l-w/2+.1,0,.07,.19,top,.24,0xbec5c8)
     if(j===0||j===1||j===6){
      panel(l,4.7,.06,w-.23,2.25,glass[k%5])
      if(fine)for(const d of [-.25,0,.25])panel(l+d*w,4.7,.09,.08,2.25,chalk)
     }
    }
    if(j===0||j===6){
     panel(L/2,0,.1,3.8,4,metal)
     box(L/2,4,.65,5.6,.18,1.5,concrete)
     for(const m of [-1,1])box(L/2+m*2.52,0,1.2,.15,4,.15,metal)
    }
    return
   }
   if(tall){
    panel(L/2,0,.018,L,base,i===23?0xa35d49:i===2?0xc88931:i===25?0x777e61:concrete)
    box(L/2,base-.17,.13,L,.18,.46,corner?red:chalk)
   }
   if(corner){
    for(let f=1;f<h;f++){
     const y=base+(f-1)*3
     panel(L/2,y,.03,L,2.66,metal)
     for(let m=0;m<=6;m++)panel(L*m/6,y+.02,.068,.095,2.69,red)
     panel(L/2,y+2.55,.088,L,.42,red)
     for(let k=0;k<12;k++){
      const q=m=>pos(L*m/12,y,1.04*Math.sin(Math.PI*m/12)+.15)
      const A=q(k),B=q(k+1),up=(P,H)=>[P[0],P[1]+H,P[2]]
      b.quad(A,B,up(B,1.08),up(A,1.08),red)
      b.quad(A,B,pos(L*(k+1)/12,y,0),pos(L*k/12,y,0),concrete)
      if(fine)b.quad(up(A,1.08),up(B,1.08),up(B,1.16),up(A,1.16),chalk)
     }
    }
    // Chaflán de 2736716PJ1323N. Zócalo comercial retranqueado entre los pilares.
    panel(L/2,.15,.07,L-.45,2.62,glass[2])
    if(fine){
     for(let k=0;k<=4;k++)box(.22+(L-.44)*k/4,.08,.105,.094,2.67,.17,metal)
     box(L/2,2.72,.24,L-.07,.52,.56,red)
     box(L/2,3.24,.29,L,.082,.66,chalk)
     box(L/2,2.18,.16,L-.4,.07,.07,metal)
    }
    return
   }
   for(let f=0;f<h;f++){
    const y=school?f*3.42:tall&&f?base+(f-1)*3:f*3
    for(let k=0;k<n;k++){
     const l=(k+.5)*w,ground=!f&&front,entry=ground&&k===Math.floor(n/2)
     const bay=f>0&&((i===8||i===13)&&L>4||front&&((i===23||i===24||i===27)&&k%3!==1||i===10||i===13||i===8&&k===0||i===0&&k%3===0))
     const shop=ground&&tall&&!entry
     const band=school&&L>6,wide=bay||band||shop
     const W=Math.min(w-.17,wide?w*.91:entry?1.46:i===2?1.84:1.39)
     const Y=y+(entry||shop?.03:bay?.38:band?1.12:.9),H=entry||shop?2.6:bay?2.16:band?1.29:1.48
     const D=bay&&fine?.57:.077
     if(bay&&fine)box(l,y+.03,.267,w-.05,2.88,.55,black?metal:i===0?0xc7bfaa:chalk)
     if(i===25&&front&&f>0&&k%2===0)box(l-w/2+.08,y,.14,.29,3,.32,0x384436)
     if(i===28&&front&&k===0)panel(l,y,.035,w,3,chalk)
     panel(l,Y,D,W,H,entry?0x4c4039:glass[(i+j+f*7+k)%5])
     if(!fine)continue
     // Galerías y persianas. La apertura concreta es una estimación estable.
     if(front&&f>0&&tall&&!bay&&W>.8){
      const trim=i===25?0x344c44:i===4?0x883430:i===2?0x624938:0xe5dccb
      for(const m of [-1,1])box(l+m*(W*.5+.043),Y-.04,.068,.084,H+.11,.17,trim)
      box(l,Y+H,.077,W+.17,.145,.2,trim)
      const lowered=(i*17+k*13+f*7+j)%8
      if(lowered<4&&(i+j+f*7+k*3)%9!==0){
       const drop=.18+.23*lowered
       panel(l,Y+H-drop,D+.041,W,drop,0xd7d3c8)
       panel(l,Y+H-drop,D+.044,W,.038,0x948e84)
      }
     }
     if(bay){
      box(l,y,.304,w-.04,.155,.65,black?metal:chalk)
      for(const m of [-1,1]){
       const q=l+m*(w*.5-.022)
       b.quad(pos(q,Y,.115),pos(q,Y,.52),pos(q,Y+H,.52),pos(q,Y+H,.115),glass[(i+f)%5])
      }
      if(i===13||i===8||i===10)for(let j=1;j<=3;j++)panel(l,Y+H*j/5,D+.023,W,.044,frame)
     }
     if(shop&&W>1.3){
      // Alternar cristal y cierres con lamas en los bajos, sin rotular negocios.
      if((j+k+i)%4===1){
       panel(l,.14,.123,W-.09,2.43,0x888987)
       for(let r=1;r<13;r++)panel(l,.14+.18*r,.132,W-.09,.019,0x626569)
      }else{
       panel(l,.17,.117,W-.12,1.67,0x40525b)
       panel(l,.17,.124,W-.11,.28,0x656462)
       for(let m of [-1,0,1])box(l+m*(W-.15)/2,.14,.139,.058,2.4,.069,metal)
       box(l,1.84,.147,W-.08,.09,.09,metal)
      }
     }
     if(shop||entry){
      for(const m of [-1,1])box(l+m*(W/2+.015),.08,.136,.11,H,.31,black?metal:0xbdb6a9)
      box(l,2.68,.22,w-.04,.32,.49,i===25?0x3b5147:i===4?red:i===24?0x817361:0x55585a)
      if(entry)box(l,.078,.31,W+.18,.063,.63,0x928879)
     }
     const shutter=!ground&&!band&&!bay&&(i+j+f*7+k*3)%9===0
     if(shutter)panel(l,Y+.4,D+.009,W,H-.4,0xe6e1d4)
     for(let m of [-.5,0,.5])panel(l+m*W,Y,D+.019,.075,H,frame)
     if(wide)for(let m of [-.25,.25])panel(l+m*W,Y,D+.018,.046,H,frame)
     panel(l,Y+H*.75,D+.02,W,.064,frame)
     box(l,Y-.078,D,W+.11,.084,.19,frame)
     if(entry){
      panel(l,Y+.38,D+.028,W*.72,1.9,glass[2])
      box(l+W*.43,Y+.82,D+.062,.04,.48,.06,0xc3b794)
     }
     if(front&&f>0&&(i===11||i===4&&k%4===0||i===0&&k%3===1)){
      box(l,y,.37,w-.12,.135,.8,i===4?red:concrete)
      for(const m of [-1,1])box(l+m*(w/2-.086),y+1,.425,.052,.07,.65,metal)
      box(l,y+1,.75,w-.1,.07,.06,metal)
      for(let m=0;m<9;m++)panel(l+(m/8-.5)*(w-.15),y+.12,.75,.034,.91,metal)
     }
    }
   }
  })
 if(conFoto)b.anchor(cota)
 }
 return true
}
export const treeSites=new Set(strip.trees.map(([x,z])=>x+','+z))
treeSites.add('61.3,-14.22') // B1 ya dispone de copa y tronco en jardin.js
export const furniture=new Set(strip.items)
function segments(paths,fn){
 for(const path of paths)for(let j=1;j<path.length;j++){
  const [x,z]=path[j-1],[u,v]=path[j],L=Math.hypot(u-x,v-z)
  if(L<.01)continue
  const a=Math.atan2(v-z,u-x),C=Math.cos(a),S=Math.sin(a)
  fn(L,a,(l,y,r=0)=>[x+C*l-S*r,y,z+S*l+C*r])
 }
}
export function paseo12(b,data,fine=true,foliage=false){
 const B=b.block
 calle(b,fine,segments,strip)
 for(const [x,z,r] of [...strip.trees,...grove]){
  const seed=Math.sin(x*.88+z*.074),R=r||(x>174&&z<66&&z>0?3.16:2.08)+seed*.32
  B(x,-.16,z,.22,3.8,.22,0x645040)
  for(const d of [-1,1])B(x+d*.25,1.98,z,.48,.16,.17,0x745642)
  for(let j=0;j<(foliage?0:fine?4:1);j++){
   const geo=new T.IcosahedronGeometry(R*(j?.62:.87),0),P=geo.attributes.position
   for(let i=0;i<P.count;i+=3)b.tri(...[0,1,2].map(k=>[x+P.getX(i+k)+(j?Math.sin(j*2.1+seed)*R*.59:0),2.1+R*.87+P.getY(i+k)*1.06+(j?seed*.36:.63),z+P.getZ(i+k)+(j?Math.cos(j*2.1+seed)*R*.58:0)]),[0x475f3d,0x697f4b,0x516f45,0x809455][(j+i)%4])
   geo.dispose()
  }
  if(fine)for(let k=0;k<10;k++){
   const pt=a=>[x+R*Math.cos(a),.089,z+R*.68*Math.sin(a)]
   b.tri([x,.089,z],pt(.2*Math.PI*k),pt(.2*Math.PI*(k+1)),0x817e61)
  }
 }
 // Rock revetment follows the original shoreline. Positive offsets face water.
 segments(strip.bank,(L,a,p)=>{
  B(...p(L/2,-.27,-.23),L+.04,.39,.62,0xafa998,a)
  const n=Math.ceil(L/(fine?1.34:3.1))
  for(let k=0;k<n;k++){
   let l=k*L/n,r=(k+1)*L/n
   const pt=(s,j)=>p(s,-.11-j*1.12+.14*Math.sin(s*3+j),j*.56+.2*Math.cos(s*5+j))
   for(let j=0;j<4;j++){
    const A=pt(l,j),C=pt(r,j+1),D=pt(l,j+1),E=pt(r,j)
    b.tri(A,C,D,[0x777570,0x918c84,0x635f59][(j+k)%3])
    b.tri(A,E,C,[0x989289,0x686966,0x757576][(2*j+k)%3])
   }
  }
 })
 // Fence along the schoolyard edge visible from the avenue.
 segments([[[82.43,135.33],[108.11,121.92],[146.2,104.65],[162.82,96.57]],[[165,95.7],[193,84.3]]],(L,a,p)=>{
  const count=Math.ceil(L/2.5)
  B(...p(L/2,-.12),L,.55,.26,0x935746,a)
  for(let i=0;i<count;i++)B(...p(i*L/count,.43),.064,1.62,.064,metal,a)
  for(let j=0;j<6;j++)B(...p(L/2,.49+.3*j),L,.024,.024,metal,a)
 })
 for(const [id,type,X,Z] of data.items){
  const [x,z]=id==="3364327871"?[X,Z+1.05]:[X,Z]
  if(!furniture.has(id))continue
  let nearest=Infinity,a=0
  segments(strip.walk,(L,t,p)=>{
   const [u,,v]=p(0,0),l=Math.max(0,Math.min(L,(x-u)*Math.cos(t)+(z-v)*Math.sin(t)))
   const [X,,Z]=p(l,0),d=Math.hypot(x-X,z-Z)
   if(d<nearest){nearest=d;a=t+Math.PI}
  })
  const box=(l,y,d,w,h,r,c)=>B(x+l*Math.cos(a)-d*Math.sin(a),y,z+l*Math.sin(a)+d*Math.cos(a),w,h,r,c,a)
  if(type==='bench'&&!fine){box(0,.44,0,1.85,.13,.48,0x96643e);continue}
  if(type==='bench'){
   for(let m of [-.65,.65])box(m,-.16,0,.085,.64,.45,metal)
   for(let j=0;j<4;j++)box(0,.46,j*.128-.19,1.85,.064,.115,0x96643e)
   for(let j=0;j<3;j++)box(0,.56+j*.135,-.21,1.85,.112,.064,0x855634)
  }else if(type==='street_lamp'){
   box(0,-.18,0,.135,4.55,.135,metal)
   box(0,-.16,0,.27,.68,.27,metal)
   box(0,4.28,0,.42,.33,.42,0xffedc4)
   box(0,4.61,0,.56,.07,.56,metal)
  }else box(0,-.15,0,.49,1.2,.49,concrete)
 }
 for(const [id,type,p] of strip.zones){
  if(p.length!==4)continue
  if(type==='parking')continue
  b.flat(p,()=>.079,id==='1030529868'?0xb27b6c:0x998e88)
  segments([[...p,p[0]]],(L,a,P)=>B(...P(L/2,.081),L,.013,.105,chalk,a))
  if(id==='413171949'){
   const [x,z]=p.reduce(([a,b],[u,v])=>[a+u/4,b+v/4],[0,0])
   const ring=Array.from({length:33},(_,j)=>[x+3.1*Math.cos(j*Math.PI/16),z+3.1*Math.sin(j*Math.PI/16)])
   segments([ring],(L,a,P)=>B(...P(L/2,.081),L,.012,.09,chalk,a))
  }
  const mid=(j,k)=>p[j].map((x,i)=>(x+p[k][i])/2)
  const [u,v]=id==='187918554'?[mid(0,3),mid(1,2)]:[mid(0,1),mid(2,3)]
  segments([[u,v]],(L,a,P)=>B(...P(L/2,.081),L,.013,.095,chalk,a))
 }
}
export function export12(scene,batch,data){
 for(const id in lots){
  const b=batch();manzana(b,id,true)
  const m=dress(b.mesh());m.name='Tramo_'+id;scene.add(m)
 }
 const b=batch();paseo12(b,data);const m=b.mesh();m.name='Ledesma_Misericordia';scene.add(m)
}

// Near-camera crowns. One shared cutout material, deterministic clusters.
export function copas(){
 // 0.38: mismos pies y radios; el follaje lo dibuja grafico/arboles.js
 [...strip.trees,...grove].filter(([x,z])=>!viejo41(x,z)&&!enFase2(x,z)).forEach(([x,z,r])=>{const s=Math.sin(x*.88+z*.074),R=(r||(x>174&&z<66&&z>0?3.16:2.08)+s*.32),y=suelo(x,z);anotarCopa(x,y+2.4+R*.87,z,R,R*.86,R,s>.4?0x5f7c40:0x55733c);anotarTronco(x,y-.1,z,y+2.4+R*.7,.13+R*.035,R)})
 return new T.Group()
}
function copasPrevias(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=128
 const ctx=canvas.getContext('2d')
 for(let i=0;i<420;i++){
  const t=i*2.39996,r=58*Math.sqrt((i+.5)/420)
  ctx.fillStyle='hsl(72,12%,'+(68+26*Math.sin(i*54))+ '%)'
  ctx.beginPath();ctx.ellipse(64+r*Math.cos(t),64+r*Math.sin(t),2.6,4.7,t*13,0,Math.PI*2);ctx.fill()
 }
 const sites=[...strip.trees,...grove],N=36
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshLambertMaterial({map:new T.CanvasTexture(canvas),side:T.DoubleSide,alphaTest:.42}),sites.length*N)
 const o=new T.Object3D()
 sites.forEach(([x,z,r],i)=>{
  const seed=Math.sin(x*.88+z*.074),R=r||(x>174&&z<66&&z>0?3.16:2.08)+seed*.32
  for(let k=0;k<N;k++){
   const h=2*k/N-1,a=k*2.4+seed,d=R*Math.sqrt(1-h*h)*(.64+.17*Math.sin(k*17))
   o.position.set(x+d*Math.cos(a),2.4+R*(.87+h*.84),z+d*Math.sin(a))
   o.scale.setScalar(R*(1.06+.24*Math.cos(k*11)))
   o.rotation.set(k*.89,a,k*3.1);o.updateMatrix()
   mesh.setMatrixAt(i*N+k,o.matrix)
   mesh.setColorAt(i*N+k,new T.Color().setHSL(.23+.03*seed,.35,.17+h*.075+.038*Math.cos(k*31)))
  }
 })
 mesh.receiveShadow=true
 return mesh
}
