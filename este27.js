import {QUITAR44} from './cero/quitar44'
import {arbol44} from './cero/verde44.js'
import {superficie} from './superficies29'
import {rigido} from './altimetria'
import {asentar,frente,umbral} from './asiento'
import {documentada,muroPropio,describe,muro} from './fachadas_doc'
import {cubierta,remates,vuelos,PIZARRAS} from './constructivo'
import D from './este27.json'
import {ShapeUtils,Vector2} from 'three'
const glass=0x456175,white=0xf2eee3,iron=0x454947,stone=0xb3a99a
function roof(b,row,i,fine){
 const {r,y}=row
 for(const [j,F] of r.entries()){
  const p=F.map(([x,z,d])=>[x,y+d,z])
  const color=PIZARRAS[i%4]
  for(const tri of ShapeUtils.triangulateShape(F.map(([x,z])=>new Vector2(x,z)),[]))b.tri(...tri.map(k=>p[k]),color)
  if(fine&&b.nivel!==2)F.forEach(([x,z,d],k)=>{
   const [u,v,h]=F[(k+1)%F.length]
   if(d<.05||h<.05||x>u||Math.abs(d-h)>.04||Math.hypot(u-x,v-z)<.6)return
   b.block((x+u)/2,y+d-.045,(z+v)/2,Math.hypot(u-x,v-z),.115,.17,0x4b525b,Math.atan2(v-z,u-x))
  })
 }
 for(const [x,z,w,l,alt,a] of row.equip){
  const light=false,vent=true,Y=y+alt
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
const planta=f=>f.y-(f.h===1?3.1:3.02*f.h)
export function este(b,id,H,fine,part='todo'){
 const m=D.models[id];if(!m)return false
 const {i,style}=m,previa=b.cota,filas=m.b.map(plano)
 for(const [orden,row] of m.b.entries()){
  asentar(b,id,filas[orden],filas,planta,3.02)
  if(part!=='fachada')roof(b,row,i,fine)
  const G=j=>describe(id,orden,j,null)
  if(fine&&b.nivel===2&&part!=='fachada')cubierta(b,{p:row.s.map(([x,z])=>[x,z]),s:row.s.map((e,j)=>G(j)||e[4]===2?1:0),r:row.r,top:row.y,id,vuelo:vuelos(row.s.length,G)})
  if(part==='cubierta')continue
  const {s,h,y}=row
  // Remate bajo la huella ya existente en el corte norte, sin extender el terreno.
  if(i===21||i===35)b.flat(row.p,z=>H(z)-.22,0x948b7d)
  const len=([x,z,u,v])=>Math.hypot(u-x,v-z)
  const entry=s.reduce((best,e,j)=>e[4]===2&&(best<0||len(e)>len(s[best]))?j:best,-1)
  for(const [j,[x,z,u,v,side]] of s.entries()){
   const L=len(s[j]),a=Math.atan2(v-z,u-x),C=Math.cos(a),S=Math.sin(a)
   const P=(l,Y,d)=>[x+C*l+S*d,Y,z+S*l-C*d]
   const B=(l,Y,d,w,H,t,k)=>b.block(...P(l,Y,d),w,H,t,k,a)
   const R=(l,Y,d,w,H,k)=>b.quad(P(l-w/2,Y,d),P(l+w/2,Y,d),P(l+w/2,Y+H,d),P(l-w/2,Y+H,d),k)
   const y0=planta(row),F=frente(b,x,z,u,v,y0,3.02,h),ground=F.g
   const front=side===2, old=[26,27,29,30,31,37,38,42,43].includes(i),trim=old?0x80533b:i===35?0x982e28:white
   if(!muroPropio(b,id,orden,j,null,fine))b.quad([x,H(z)-.23,z],[u,H(v)-.23,v],[u,y,v],[x,y,z],muro(id,orden,j,m.color,side))
   if(documentada(b,id,orden,j,{pt:P,F,L,h,step:h===1?3.1:3.02,top:y,a},fine)){if(fine)remates(b,P,F,L,y,G(j),true);continue}
   if(!side||L<.58)continue
   B(L/2,y-.13,.035,L,.14,.21,old?0x756658:0x888684)
   if(L<1.6)continue
   if(fine&&front&&L>4){
    const t=.14
    b.exacto(true);B(t,ground(t),.077,.104,y-ground(t),.106,old?0x675342:0x777777);b.exacto(false)
    if(i===32||i===33)for(let f=1;f<h-Math.max(0,F.max);f++)B(L/2,y-f*3.02-.06,.09,L,.18,.24,0xf2e5d1)
   }
   const bays=Math.max(1,Math.round(L/(old?2.45:[19,25,11,12].includes(i)?3.25:2.94))),w=L/bays
   b.exacto(true)
   for(let c=0;c<bays;c++){
    const l=w*(c+.5),cal=F.calle(l),bot=F.alta(l,w*.88)+.04,base=cal>=h-1?y:y0+(h===1?.08:0)+3.02*(cal+1),door=j===entry&&c===Math.floor((bays-1)/2)
    const col=i===21&&front?[0xd69d91,0x75837a,0xd5a38b,0x90b0ba][Math.min(3,Math.floor(c*4/bays))]:i===33&&c>bays*.58?0xaa4737:i===24&&c<bays/2?0x858d92:m.color
    if(col!==m.color)R(l,base,.018,w,y-base,col)
    const low=Math.min(ground(l-w*.5),ground(l+w*.5))-.3
    if(base-low-.1>.2)R(l,low,.026,w,base-low-.1,old?0xd4c6ad:i===35?0xb33f39:style==='arco'?0xe0b669:0xaba69e)
    if(i===40||i===45||i===44){
     if(door){R(l,bot,.052,w*.85,Math.min(2.35,base-bot-.1),i===40?0x345f51:0x6a7075);if(fine)umbral(b,B,P,F,l,w*.85,bot,id,stone)}
     continue
    }
    if(fine&&front&&i!==40){
     {const a=l-w/2,d=l+w/2;b.quad(P(a,F.g(a)-.3,.039),P(d,F.g(d)-.3,.039),P(d,F.g(d)+.3,.039),P(a,F.g(a)+.3,.039),i===3?0x696b72:0x837f76)}
     if(old||i===16)R(l-w/2+.065,low,.038,.12,base-low,0xcac0ad)
     if([2,3,10,11,12,14,20].includes(i))B(l,base-.25,.105,w,.22,.38,0xe1d9cc)
    }
    const shutter=front&&!old&&[1,2,4,10,14,18,19,20,22,25,32,34,41].includes(i)&&!door
    const width=door?Math.min(1.48,w*.68):shutter?w*.87:old?.91:w*.59
    const Y=door||shutter?bot:bot+.83,ht=Math.min(base-Y-.24,door||shutter?2.45:1.36)
    if(ht>.45){
     R(l,Y-.04,.041,width+.1,ht+.08,trim)
     R(l,Y,.063,width,ht,shutter?0x777b79:door&&old?0x70472e:0x344953)
     if(fine&&shutter)for(let r=.19;r<ht;r+=.21)R(l,Y+r,.07,width,.022,0x555751)
     if(fine&&!shutter)R(l,Y,.08,.05,ht,trim)
     if(fine&&door){
      R(l,bot+ht*.77,.099,width,.054,trim)
      R(l+width*.29,bot+.84,.112,.037,.31,0xc8bc97)
      umbral(b,B,P,F,l,width,bot,id,stone)
    }
    if(front&&[21,23,24].includes(i)){
      B(l-w/2+.17,low,.15,.29,base-low,.44,col)
      for(let k=0;k<8;k++){const f=t=>P(l+Math.cos(t)*width*.5,Y+ht-.39+.38*Math.sin(t),.1)
       b.quad(f(k*Math.PI/8),f((k+1)*Math.PI/8),P(l+Math.cos((k+1)*Math.PI/8)*width*.5,Y+ht+.04,.1),P(l+Math.cos(k*Math.PI/8)*width*.5,Y+ht+.04,.1),col)}
     }
    }
    for(let f=cal+1;f<h;f++){
     const y0=base+(f-cal-1)*3.02,gal=front&&([2,3,35].includes(i)||[10,11,12,22,23,24,37,42].includes(i)&&(c===0||c===bays-1||c%4===2))
     const balcony=front&&!gal&&([26,27,30,31,34,37,38].includes(i)||[12,21,23,24,32].includes(i)&&c%3===0)
     const W=gal?w*.96:old?.94:style==='banda'?w*.83:w*.59,hh=gal?2.35:balcony?2.13:i===25?1.12:1.47
     const yy=y0+(gal?.34:balcony?.14:.86),dep=gal?.35:.07
     if(gal)B(l,yy-.12,.15,W+.08,hh+.23,.36,white)
     if(i===32||i===33||style==='banda')R(l,y0,.042,w,.14,white)
     R(l,yy-.065,dep,W+.14,hh+.13,gal?white:trim)
     R(l,yy,dep+.016,W,hh,gal?0x77919a:glass)
     if(fine||gal){
      const N=gal?4:2
      for(let k=1;k<N;k++)R(l+W*(k/N-.5),yy,dep+.04,.052,hh,gal?white:trim)
      if(gal){
       R(l,yy+.29,dep+.05,W,.057,white)
       R(l,yy+1.14,dep+.048,W,.062,white)
       if(i===3||i===2||i===35)R(l,yy+1.87,dep+.047,W,.31,0xc1bfb5)
      }
      if(gal||old)R(l,yy+hh*.72,dep+.042,W,.055,gal?white:trim)
      if(!old&&!gal)R(l,yy+hh*.79,dep+.048,W,hh*.21,0xdcdad0)
      if(old){
       R(l,yy+hh-.25,dep+.044,W,.22,0x9b8166)
       R(l,yy-.17,dep+.052,W+.36,.15,0xc4b698)
      }
      if(!balcony)R(l,yy-.13,dep+.039,W+.2,.08,stone)
     }
     if(balcony){
      B(l,y0+.02,.32,w*.83,.14,.73,0xccc6b6)
      B(l,y0+1.05,.661,w*.81,.055,.06,iron)
      if(fine)for(let k=-4;k<=4;k++)R(l+k*w*.098,y0+.14,.667,.038,.91,iron)
      if(i===34)R(l,y0+.14,.65,w*.81,.74,0x818385)
     }
    }
   }
   b.exacto(false)
  }
 }
 if(Number.isFinite(previa))b.anchor(previa)
 return true
}
export function espacios27(b,H,objetos=b,suelo){
 for(const [i44,[color,h,vs]] of D.green.entries())if(!QUITAR44.este27.has(i44))superficie(b,H,vs,h,color)
 for(const [x,z] of D.lights){
  objetos.block(x,H(z),z,.105,5.1,.105,iron);objetos.block(x,H(z)+5,z,.62,.17,.27,0xd1d2c8)
 }
 for(const [n44,[g,h,k]] of D.lines.entries())if(!(suelo&&n44===11))g.slice(1).forEach(([u,v],j)=>{   // 0.44: el muro 11 cruzaba las plazas de Nicolás Cora; no existe (ortofoto y Street View, ago 2026)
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
  if(suelo&&x===439.014)continue   // 0.44: talado; la finca es hoy un prado (Street View, agosto de 2026)
  if(suelo&&r>3){arbol44(x,z,r,suelo(x,z));continue}   // 0.44: copa con lóbulos; una sola masa quedaba rala
  const y=H(z)
  objetos.anchor(rigido(x,z))
  objetos.block(x,y-.15,z,.2,1.24*r,.2,0x765844)
  function crown(k,m){
   const t=k*Math.PI/4+m*.19,q=Math.PI*m/5,R=r*Math.sin(q)*(.91+.08*Math.sin(3*t+x))
   return [x+R*Math.cos(t),y+r*(1.73-Math.cos(q)),z+R*Math.sin(t)]
  }
  for(let k=0;k<8;k++)for(let m=0;m<5;m++){
   const a=crown(k,m),c=crown(k+1,m),d=crown(k+1,m+1),e=crown(k,m+1),color=[0x3d5a39,0x4b6945,0x527949,0x69884b,0x849e60][m]
   if(m)objetos.tri(a,c,d,color)
   if(m<4)objetos.tri(a,d,e,color)
  }
 }
 objetos.anchor()
}
export function export27(scene,batch,H){
 for(const [id,m] of Object.entries(D.models)){
  for(const name of ['fachada','cubierta']){
   if(name==='cubierta'&&!m.b.some(v=>v.r.length))continue
   const b=batch();este(b,id,H,true,name)
   const obj=b.mesh();obj.name='Este27_'+m.cell+'_'+id+'_'+name;scene.add(obj)
  }
 }
 const b=batch();espacios27(b,H);const o=b.mesh();o.name='Este27_Viario';scene.add(o)
}
