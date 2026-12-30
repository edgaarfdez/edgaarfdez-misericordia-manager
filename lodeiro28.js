import {QUITAR44} from './cero/quitar44'
import {arbol44} from './cero/verde44.js'
import {superficie} from './superficies29'
import {rigido} from './altimetria'
import {asentar,frente,umbral} from './asiento'
import D from './lodeiro28.json'
const white=0xece9df,iron=0x46525b,stone=0xb6aea1,glass=0x50687a
export function lodeiro(b,id,H,fine,part='todo'){
 const m=D.models[id];if(!m)return false
 const i=m.i,row=m.b[0],Y=row.y
 const base=[0x69716c,0xe5e4d9,0xcac1ae,0xe5e1d4,0xe7d2ab,0xe0d9ca,0xe0d9ca][i]
 const previa=b.cota,altura=Y-H(row.s.reduce((a,e)=>a+e[1],0)/row.s.length)
 asentar(b,id,{p:row.s.map(([x,z])=>[x,z]),s:row.s.map(e=>e[4]===1?2:e[4]),h:1},[{p:row.s.map(([x,z])=>[x,z]),s:row.s.map(e=>e[4]===1?2:e[4]),h:1}],()=>Y-altura,altura-.3)
 if(part!=='fachada'){
  for(const f of row.r)b.tri(...f.map(([x,z])=>[x,Y,z]),[0xa6a7a4,0x535f69,0xafa79b,0xb6b8af,0xe3dece,0xb1b5b0,0xb1b5b0][i])
  for(const [x,z,u,v,side] of row.s)if(side)b.block((x+u)/2,Y-.11,(z+v)/2,Math.hypot(u-x,v-z),.34,.19,i===4?0xcdc0a9:0x939a96,Math.atan2(v-z,u-x))
  if(i===1){
   // Nervaduras en la chapa de la nave, medidas desde los extremos de la imagen PNOA.
   for(let j=0;j<=16;j++){
    const x=242.1814+5.1497*j/16,z=468.9285+35.942*j/16,u=208.4144+5.0354*j/16,v=473.5724+35.6476*j/16
    b.block((x+u)/2,Y,(z+v)/2,.093,.092,Math.hypot(u-x,v-z),0x66737b,Math.atan2(v-z,u-x)-Math.PI/2)
   }
  }
 }
 if(part==='cubierta'){if(Number.isFinite(previa))b.anchor(previa);return true}
 if(i===0)b.flat(row.p,z=>H(z)-.2,0x959a98)
 for(const [x,z,u,v,side] of row.s){
  const L=Math.hypot(u-x,v-z),a=Math.atan2(v-z,u-x),C=Math.cos(a),S=Math.sin(a)
  const P=(l,y,d)=>[x+C*l+S*d,y,z+S*l-C*d]
  const B=(l,y,d,w,h,t,k)=>b.block(...P(l,y,d),w,h,t,k,a)
  const R=(l,y,d,w,h,k)=>b.quad(P(l-w/2,y,d),P(l+w/2,y,d),P(l+w/2,y+h,d),P(l-w/2,y+h,d),k)
  const F=frente(b,x,z,u,v,Y-altura,altura,1),ground=Math.max(...[0,.25,.5,.75,1].map(t=>F.g(L*t)))
  b.quad([x,H(z)-.24,z],[u,H(v)-.24,v],[u,Y,v],[x,Y,z],base)
  if(!side||L<.46)continue
  const height=Y-ground
  b.exacto(true)
  const pane=(l,y,d,w,h,n,k=white)=>{
   R(l,y-.07,d,w+.12,h+.14,k);R(l,y,d+.02,w,h,glass)
   for(let c=1;c<n;c++)R(l+w*(c/n-.5),y,d+.04,.05,h,k)
   R(l,y+h*.68,d+.042,w,.05,k)
  }
  if(i===0){
   const n=Math.ceil(L/1.76)
   for(let j=0;j<n;j++){
    const l=(j+.5)*L/n
    R(l,ground+.12,.04,L/n-.045,height-.31,j%3===0?0x455b59:0x607473)
    B(l-L/n/2,ground,.11,.08,height,.11,0x35433e)
   }
   for(let j=0;j<10;j++)B(L/2,Y-.32-j*.36,.25,L,.119,.45,0x4a4b41)
   B(L/2,Y-.055,.2,L,.15,.65,0x535a52)
  }else if(i===1){
   R(L/2,ground-.04,.022,L,1.42,0x375979)
   R(L/2,ground+1.38,.023,L,height-3.86,0xb89c84)
   const n=Math.max(1,Math.round(L/5.45)),w=L/n
   for(let j=0;j<n;j++){
    const l=w*(j+.5)
    B(l-w/2,ground-.1,.155,.31,height+.1,.39,white)
    B(l-w/2,ground,.16,.33,1.43,.41,0x386084)
    if(w>1.3)pane(l,Y-2.14,.056,w-.49,1.19,fine?10:4,0xc3c7c3)
    if(w>2.5&&(S>.6||C<-.6)){
     R(l,ground,.052,w-.34,4.32,j===0?0x363838:0x777e81)
     if(j&&fine)for(let k=1;k<16;k++)R(l,ground+.255*k,.072,w-.38,.035,0x525a60)
    }
   }
   B(L/2,Y-2.49,.18,L,.21,.51,white)
  }else if(i===2){
   const dark=L>23
   R(L/2,ground-.04,.029,L,height,dark?0x675f56:0xe6e1d4)
   const n=Math.max(1,Math.floor(L/4.7))
   if(L>2)for(let j=0;j<n;j++)pane((j+.5)*L/n,Y-3.1,.07,Math.min(3.1,L/n*.74),j?1.32:1.9,3,0x345869)
   B(L/2,Y-.24,.26,L,.23,.64,0x7d807b)
  }else if(i===4){
   const n=Math.max(1,Math.round(L/4.55)),w=L/n
   B(L/2,Y-4.39,.31,L,.29,.88,0xe2c293)
   R(L/2,Y-4.1,.038,L,4.09,0xe4ddca)
   R(L/2,ground-.1,.05,L,.64,0x9a927f)
   for(let j=0;j<n;j++){
    const l=w*(j+.5),entrance=L>18&&j===Math.floor(n/2)
    if(w>1.02){
     pane(l,entrance?ground+.38:Y-7.3,.09,w*.73,entrance?3.46:2.55,4)
     pane(l,Y-3.22,.09,w*.67,2.24,3)
     if(fine){
      R(l,Y-6.64,.148,w*.72,.066,white)
      B(l,Y-7.53,.174,w*.79,.165,.33,0xebdaba)
      if(!entrance)for(let k=-2;k<=2;k++)R(l+k*w*.125,Y-8.05,.171,.09,.46,0xf5ebd7)
     }
     if(entrance)for(let k=0;k<3;k++)B(l,ground+k*.13,.68-k*.17,w*.9,.14,1.36-k*.34,0xa99a88)
    }
    B(l-w/2+.065,ground-.04,.42,.21,height-4.13,.26,0xf0dfbb)
    if(L>12){
     for(let k=0;k<10;k++){
      const pt=(t,d)=>P(l+w*(t-.5),Y-.45+.89*Math.sin(t*Math.PI),d)
      b.quad(pt(k/10,.02),pt((k+1)/10,.02),pt((k+1)/10,1.18),pt(k/10,1.18),0xebe6d7)
     }
     B(l-w/2,Y-4.16,.41,.13,3.8,.22,white)
    }
   }
  }else{
   if(L>2){
    R(L/2,ground+.25,.055,L*.89,height-1.11,i===3?0xcb933a:0x3c4748)
    pane(L*.55,Y-1.33,.096,L*.69,.69,Math.ceil(L/1.3),iron)
    if(i===3&&L>6)R(L*.14,ground,.14,1.42,2.45,0x303d41)
   }
   B(L/2,Y-.28,.21,L,.28,.62,white)
  }
  b.exacto(false)
 }
 if(Number.isFinite(previa))b.anchor(previa)
 return true
}
export function espacios28(b,H,objetos=b,suelo){
 if(D.blocks.length===4){
  // Los cuatro apoyos y las vigas comparten el desplazamiento del pórtico.
  objetos.anchor(Math.min(...D.blocks.map(([x,z])=>rigido(x,z))))
  const top=7.6+Math.max(...D.blocks.map(([x,z])=>H(z)))
  for(const [x,z] of D.blocks){
   objetos.block(x,H(z),z,.73,.71,.9,0x363838);objetos.block(x,H(z)+.6,z,.43,top-H(z)-.6,.41,0x2d669c)
  }
  for(const [j,k] of [[0,1],[2,3],[0,2],[1,3]]){
   const [x,z]=D.blocks[j],[u,v]=D.blocks[k]
   objetos.block((x+u)/2,top-.24,(z+v)/2,Math.hypot(u-x,v-z)+.36,.63,.54,0x326b9c,Math.atan2(v-z,u-x))
  }
 }
 objetos.anchor()
 for(const [i44,[color,h,vs]] of D.green.entries())if(!QUITAR44.lodeiro28.has(i44))superficie(b,H,vs,h,color)
 for(const [x,z] of D.lights){
  objetos.block(x,H(z),z,.105,5.1,.105,iron);objetos.block(x,H(z)+5,z,.62,.17,.27,0xd1d2c8)
 }
 for(const [n44,[g,h,k]] of D.lines.entries())if(!(suelo&&n44>2&&n44<6))g.slice(1).forEach(([u,v],j)=>{   // 0.44: el cierre escolar real está en cero/cierres44.js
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
export function export28(scene,batch,H){
 for(const [id,m] of Object.entries(D.models)){
  for(const name of ['fachada','cubierta']){
   if(name==='cubierta'&&!m.b.some(v=>v.r.length))continue
   const b=batch();lodeiro(b,id,H,true,name)
   const obj=b.mesh();obj.name='Lodeiro28_'+m.cell+'_'+id+'_'+name;scene.add(obj)
  }
 }
 const b=batch();espacios28(b,H);const o=b.mesh();o.name='Lodeiro28_Viario';scene.add(o)
}
