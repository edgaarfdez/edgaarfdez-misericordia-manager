import {enPlataforma44} from './cero/plataforma44.mjs'
import lotes from './siete.json'
import {asentar,frente,zocaloCalle,umbral,cuerpos} from './asiento'
import {documentada,muro,muroPropio,describe} from './fachadas_doc'
import {cubierta,bajante,buhardillas,PIZARRAS} from './constructivo'
import * as T from 'three'
import {dress} from './canteria'
const blanco=0xf9f6ec, granito=0xb9a999, hierro=0x32353a, pizarra=0x505560
export function parcela(b,id,H,fine){
 if(!lotes[id])return false
 const previa=b.cota,filas=cuerpos(id,lotes[id])
 for(const [orden,fila] of filas.entries()){
  const {p,h,s,r,c,t,i}=fila
  const torre=t==='torre',villa=t==='palacio', teatro=t==='teatro', arco=t==='canteria'
  const step=villa?4.2:torre?2.85:teatro?3.65:3.04
  const base=H(p.reduce((a,v)=>a+v[1],0)/p.length),top=base+h*step+.48
  asentar(b,id,fila,filas,f=>H(f.p.reduce((a,v)=>a+v[1],0)/f.p.length),step)
  const generica=!villa&&!teatro
  let peak=[0,0,-1]
  for(const [j,face] of r.entries()){
   for(const v of face)if(v[2]>peak[2])peak=v
   const tris=T.ShapeUtils.triangulateShape(face.map(([x,z])=>new T.Vector2(x,z)),[])
   for(const tri of tris)b.tri(...tri.map(k=>[face[k][0],top+face[k][2],face[k][1]]),PIZARRAS[+String(id).slice(-3)%4])
  }
  if(fine&&b.nivel===2){
   const G=(j)=>describe(id,orden,j,generica&&s[j]?{t,h,L:1.4,previa:true,s:s[j],c,step}:null)
   cubierta(b,{p,s:s.map((v,j)=>v&&(v===2||G(j))?v:0),r,top,id,vuelo:p.map((_,j)=>/^G+[=~#]?$|\^/.test(G(j)?.f.at(-1)??'')?.82:.38),madera:G(s.indexOf(2))?.alero})
  }
  if(peak[2]>.85&&h>1&&!villa){
   let [x,z,l]=peak
   b.block(x,top+l-.7,z,.64,1.58,.46,granito)
   b.block(x,top+l+.81,z,.78,.12,.58,pizarra)
   if(fine)b.block(x,top+l+.93,z,.43,.22,.29,0x915e48)
  }
  p.forEach(([x,z],j)=>{
   const [u,v]=p[(j+1)%p.length],L=Math.hypot(u-x,v-z),a=Math.atan2(v-z,u-x),C=Math.cos(a),S=Math.sin(a)
   const pos=(l,y,d)=>[x+C*l+S*d,y,z+S*l-C*d]
   const box=(l,y,d,w,hh,depth,col)=>b.block(...pos(l,y,d),w,hh,depth,col,a)
   const panel=(l,y,d,w,hh,col)=>b.quad(pos(l-w/2,y,d),pos(l+w/2,y,d),pos(l+w/2,y+hh,d),pos(l-w/2,y+hh,d),col)
   const g0=generica?{t:t==='torre'?'torre':t,h,L,s:s[j],c,step}:null
   if(!(s[j]&&L>=1.18&&muroPropio(b,id,orden,j,g0,fine)))b.quad([x,H(z)-.65,z],[u,H(v)-.65,v],[u,top,v],[x,top,z],muro(id,orden,j,c,villa||teatro?1:s[j]))
   if(!s[j]||L<1.18)return
   const front=s[j]===2,wood=[47,48,53,60,61,72].includes(i)?0x71433a:[52,80,81].includes(i)?0x426658:blanco
   const n=Math.max(1,Math.round(L/(villa?3.65:torre?3.24:t==='franja'?3.8:2.56))),w=L/n
   const g=t==='galeria'&&front
   const F=frente(b,x,z,u,v,base,step,h),calleB=t==='torre'?.8:.72
   if(documentada(b,id,orden,j,{...g0,pt:pos,F,L,h,step,top,a},fine)){
    if(fine&&b.nivel===2&&front&&L>2.2){bajante(b,pos,F,.14,top);const m=describe(id,orden,j,null)?.mans;if(m)buhardillas(b,pos,F,L,top,m,describe(id,orden,j,null))}
    return
   }
   zocaloCalle(b,pos,F,.014,granito,.45,calleB)
   if(fine){
    box(L/2,top-.24,.095,L,.21,.26,torre?granito:blanco)
    box(L/2,top-.07,.155,L,.115,.39,pizarra)
    box(.11,base-.5,.07,.08,top-base+.47,.08,0x676863)
    if(villa||arco||torre)for(let l of [.19,L-.19])box(l,base-.4,.04,.32,top-base+.2,.13,granito)
   }
   b.exacto(true)
   for(let f=Math.min(0,F.min);f<h;f++){
    const y=base+step*f, gal=g&&(f===h-1||([128,129,130,131,133].includes(i)&&f>=2))&&f>0&&f>F.max
    if(gal)box(L/2,y+.05,.33,L-.12,step-.18,.7,wood)
    if((villa||torre||gal)&&f>F.max)box(L/2,y,.1,L,.13,gal?1.38:.32,granito)
    if(torre&&f===F.max){                       // zócalo de la torre: hasta el forjado sobre la calle alta
     const m=Math.max(1,Math.ceil(L/2))
     for(let q=0;q<m;q++){const a=L*q/m,d=L*(q+1)/m;b.quad(pos(a,F.g(a)-.5,.03),pos(d,F.g(d)-.5,.03),pos(d,y+step,.03),pos(a,y+step,.03),0xb6a18b)}
    }
    for(let k=0;k<n;k++){
     const l=(k+.5)*w,cal=F.calle(l),bajo=f===cal,door=bajo&&front&&k===0,shop=bajo&&front&&(torre||t==='franja'||t==='oficina'||teatro)&&!door
     if(f<cal||F.tapado(l,y))continue
     const balcony=f>cal&&front&&(t==='forja'||(torre&&k%4===1)||(arco&&i!==103&&f===cal+1))
     const wide=gal||shop||t==='franja',W=Math.min(w-.22,wide?w*(gal?.97:.81):villa?1.53:torre?1.48:1.04)
     const G=F.alta(l,W),alf=balcony?.14:gal?.32:.82
     const hueco=door||shop?[G+.05,Math.min(2.95,y+step-.4-G-.05)]:F.vano(l,W,y+alf,step-.46-alf)
     if(!hueco||hueco[1]<.5)continue
     const [Y,height]=hueco,D=gal?.702:.09
     if(door&&fine)umbral(b,box,pos,F,l,W,Y,id,granito)
     const glass=[0x33404a,0x53636b,0x435969,0x6a7981][(j+f+k+i+4)%4]
     panel(l,Y,D,W,height,door?0x503b31:glass)
     if(!fine)continue
     if(door&&L>3.1&&h>1){
      box(l+W*.5+.26,Y+2.05,.18,.18,.32,.18,hierro)
      box(l+W*.5+.26,Y+2.11,.25,.13,.2,.11,0xf5ddb1)
     }
     if(!gal){
      panel(l,Y-.1,.055,W+.26,height+.28,villa||arco?0x968675:0xb5aea0)
      if(!door&&!shop)box(l,Y-.09,.12,W+.22,.105,.27,blanco)
      if(villa||arco||door)box(l,Y+height,.115,W+.35,.2,.26,granito)
     }
     const frame=door?0x74503a:wood
     for(const m of [-.5,.5,0])panel(l+m*W,Y,D+.015,.061,height,frame)
     panel(l,Y+height*.68,D+.021,W,.053,frame)
     if(gal||shop)for(let m of [-.25,.25])panel(l+m*W,Y,D+.023,.04,height,frame)
     if(door){
      panel(l,Y+height-.51,D+.03,W-.12,.41,glass)
      panel(l,Y+.62,D+.033,W-.16,.86,0x634839)
     }
     if(balcony){
      let bw=Math.min(W+.52,w-.09)
      box(l,y,.3,bw,.15,.78,granito)
      box(l,y+1.01,.66,bw,.06,.055,hierro)
      for(let m=0;m<=9;m++)panel(l+bw*(m/9-.5),y+.15,.66,.032,.88,hierro)
      for(let m of [-1,1])box(l+m*bw/2,y+1,.35,.052,.065,.66,hierro)
     }
     if(villa){box(l,Y+height+.2,.15,W+.55,.16,.42,blanco);if(!door&&Y-.32>G)box(l,Y-.32,.11,W+.26,.21,.28,blanco)}
    }
   }
   b.exacto(false)
  })
 }
 b.anchor(previa)
 return true
}
// Los dos ramales de Canosa se solapan cerca del enlace. No dibujar los
// bordillos longitudinales que atraviesan la otra calzada o la glorieta.
function invadeEnlace(x,z,id,ramales){
 return ramales.some(([otro,,w,p])=>id!==otro&&p.some(([u,v],k)=>{
  if(!k)return false
  const [a,c]=p[k-1],dx=u-a,dz=v-c
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz)))
  return Math.hypot(x-a-dx*t,z-c-dz*t)<w*.5+.35
 }))
}
export function paseo(b,H,data,arb=b){
 const ramales=data.roads.filter(([id])=>['129208825','129208826','1545396436','192004810','91248178','219033930','219033924'].includes(id))
 for(const [id,type,w,p,name] of data.roads){
  // Los tramos OSM pertenecen al acceso ya construido por atrio(F).
  // Mantener sus ejes de referencia y el enlace peatonal 860663487.
  if(type==='steps' && (id==='183122002'||id==='183975371'))continue
  if(!/Escalinata|Alfolies|Cervantes|Fonte de Area|Galcerán|Canosa|Díaz Freijo|Constanza|Calexón|Pedro Farto/.test(name))continue
  for(let i=1;i<p.length;i++){
   const [x,z]=p[i-1],[u,v]=p[i],L=Math.hypot(u-x,v-z),a=Math.atan2(v-z,u-x),C=Math.cos(a),S=Math.sin(a)
   const stairs=type==='steps',N=Math.ceil(L/(stairs?.46:1.45))
   for(let m=0;m<N;m++){
    const l=L*(m+.5)/N,X=x+C*l,Z=z+S*l
    const E=.362*X+.93218*Z,F=.93218*X-.362*Z
    if((E<553||E>674||F>75||F< -228)&&!(name.includes("Cervantes")&&Z>=579&&Z<646))continue
    if(!stairs&&enPlataforma44(X,Z))continue   // 0.44: calle enrasada (cero/pavimentos44.js)
    if(!stairs&&w<4){
     const width=name.includes("Cervantes")?7.3:w+.84
     const point=(a,d)=>[X+C*a-S*d,H(Z+S*a+C*d)+.064,Z+S*a+C*d]
     for(let j=0;j<6;j++){
      const left=(j/6-.5)*width+.008,right=left+width/6-.017
      for(let k=0;k<2;k++){
       let lo=(k-1)*L/N/2+.009,hi=lo+L/N/2-.017
       b.quad(point(lo,left),point(lo,right),point(hi,right),point(hi,left),[0xc6beb1,0xbeb6ac,0xccc6be,0xc3bbaf][(j*7+k+m*3)%4])
      }
     }
    }
    if(!stairs)continue   // 0.44: los bordillos y el eje de estas calles vienen de real/aceras40.js y cero/marcas44.js
    for(const side of [-1,1]){
     const d=side*(stairs?1.52:name.includes("Cervantes")?3.7:w/2+.24)
     if(stairs){
      if(side===1)b.block(X,H(Z)-.13,Z,L/N+.005,.29+.044*(m%3),3,m%2?0xb7afa4:0xcec4af,a)
      b.block(X-S*d,H(Z)-.1,Z+C*d,L/N+.03,.61,.23,granito,a)
      if(m%3===0)b.block(X-S*d,H(Z)+.49,Z+C*d,.06,.54,.06,hierro,a)
      b.block(X-S*d,H(Z)+1,Z+C*d,L/N+.04,.063,.07,hierro,a)
     }else{
      if(enPlataforma44(X-S*d,Z+C*d))continue
      if(/Galcerán|Canosa/.test(name)&&X<235&&invadeEnlace(X-S*d,Z+C*d,id,ramales))continue
      b.block(X-S*d,H(Z)-.12,Z+C*d,L/N-.016,.22,.53,m%2?0xbcb2a3:0xccc1b2,a)
      if(w>5&&side===1&&m%3===0)b.block(X,H(Z)+.05,Z,1.05,.014,.1,blanco,a)
     }
    }
   }
  }
 }
 // Copas situadas en coordenadas de la ortofoto de control de 550 px.
 for(const [px,py,R] of [[198,357,4],[218,378,3],[245,346,5],[277,159,4],[257,231,3],[296,239,4],[330,228,3],[231,211,2.6],[307,379,2]]){
  const e=613220+px*230/550-612721.259,n=4835600-py*230/550-4835578.943,x=.362*e+.93218*n,z=.93218*e-.362*n,y=H(z)
  arb.block(x,y-.3,z,.43,4.6,.43,0x654e3a)
  for(let j=0;j<5;j++){
   const geo=new T.IcosahedronGeometry(R*(j?.57:.83),1),P=geo.attributes.position
   for(let i=0;i<P.count;i+=3)arb.tri(...[0,1,2].map(k=>[x+P.getX(i+k)+Math.sin(j*2.7)*R*.5,y+4.4+P.getY(i+k)+(j?0:1.3),z+P.getZ(i+k)+(j?Math.cos(j*2.7)*R*.5:0)]),[0x647b41,0x415b37,0x597745,0x466737,0x728a47][j])
   geo.dispose()
  }
 }
}
export function exportSeven(scene,batch,H,data){
 for(let id in lotes){let b=batch();parcela(b,id,H,true);let m=dress(b.mesh());m.name='Viveiro_'+id;scene.add(m)}
 let b=batch();paseo(b,H,data);let m=b.mesh();m.name='Escalinata y viario';scene.add(m)
}
