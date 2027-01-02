// Sistema constructivo de fachadas y cubiertas (0.39 · Viveiro arquitectura).
// Dibuja con volumen real lo que fachadas_doc.js describe: huecos rehundidos con jambas, carpintería, galerías,
// balcones de forja, portales, escaparates, cornisas, aleros y canalones. No decide composición: la recibe.
// Coordenadas de fachada: l a lo largo del lado, y en vertical, d hacia la calle (negativo = hacia dentro).
import {umbral} from './asiento'
import catastro from './catastro39.json'
const claro=0xe6e3da,forja=0x32363c,zinc=0x8b9194,granito=0xb3a38b,peldano=0xa9a59c,pizarra=0x5b5f62,aluminio=0x9aa0a2
// Pizarra gris neutra contrastada con la ortofoto PNOA: la villa no tiene cubiertas azuladas.
export const PIZARRAS=[0x64686b,0x6b6f72,0x5e6265,0x707476]
const PERFIL_V=[0x5a3d28,0x2f4a3a,0x5d2326,0x23282c,0xd5d1c4,0x6e4a2c],PERFIL_N=[0x23282c,0xb9bdbf,0xe0ded6,0x4a4d50,0x5a3d28,0x8f9496]
const BANDA=[0x36485a,0x5d2326,0x2e4b3c,0x7a6a4a,0xd9d3c3,0x3d3a36,0x8a8272],TOLDO=[[0xe9e4d6,0xe9e4d6],[0x2f4f3f,0xe9e4d6],[0x7a2f2b,0xe6dfcf],[0x7a2f2b,0x7a2f2b],[0x34465a,0x34465a],[0xc9b78f,0xe9e4d6]]
const VIDRIO=[0x344651,0x556b77,0x45535d,0x40515f],GALERIA=0x526879,TIENDA=0x344954
export const ano=id=>catastro[id]?.[1]??1930
export const tradicional=id=>ano(id)<1950
const tono=(c,f)=>{const g=v=>Math.max(0,Math.min(255,Math.round(v*f)));return g(c>>16)<<16|g(c>>8&255)<<8|g(c&255)}
const azar=(...v)=>{let h=2166136261;for(const x of v)h=Math.imul(h^(Math.round(x*97)|0),16777619);h^=h>>>13;return ((h>>>0)%1000)/1000}
export const escaparates=new Map()   // id -> locales dibujados, para situar los rótulos

// Utilidades de dibujo sobre un lado de fachada.
function util(b,pt){
 const R=(l0,l1,y0,y1,d,k)=>{if(l1-l0>.004&&y1-y0>.004)b.quad(pt(l0,y0,d),pt(l1,y0,d),pt(l1,y1,d),pt(l0,y1,d),k)}
 // Prisma apoyado en el plano d0 y con frente en d1. caras: i izquierda, d derecha, a arriba, b abajo.
 const C=(l0,l1,y0,y1,d0,d1,k,caras='idab')=>{
  if(l1-l0<.004||y1-y0<.004)return
  R(l0,l1,y0,y1,d1,k)
  if(caras.includes('i'))b.quad(pt(l0,y0,d0),pt(l0,y0,d1),pt(l0,y1,d1),pt(l0,y1,d0),k)
  if(caras.includes('d'))b.quad(pt(l1,y0,d1),pt(l1,y0,d0),pt(l1,y1,d0),pt(l1,y1,d1),k)
  if(caras.includes('a'))b.quad(pt(l0,y1,d1),pt(l1,y1,d1),pt(l1,y1,d0),pt(l0,y1,d0),k)
  if(caras.includes('b'))b.quad(pt(l0,y0,d0),pt(l1,y0,d0),pt(l1,y0,d1),pt(l0,y0,d1),k)
 }
 // Caras interiores de un rehundido entre el plano d0 (fuera) y d1 (dentro).
 const J=(l0,l1,y0,y1,d0,d1,k,suelo=k)=>{
  b.quad(pt(l0,y0,d0),pt(l0,y0,d1),pt(l0,y1,d1),pt(l0,y1,d0),k)
  b.quad(pt(l1,y0,d1),pt(l1,y0,d0),pt(l1,y1,d0),pt(l1,y1,d1),k)
  b.quad(pt(l0,y1,d1),pt(l1,y1,d1),pt(l1,y1,d0),pt(l0,y1,d0),tono(k,.9))
  b.quad(pt(l0,y0,d0),pt(l1,y0,d0),pt(l1,y0,d1),pt(l0,y0,d1),suelo)
 }
 // Enjutas de un medio punto dentro del rectángulo y su intradós.
 const arco=(l,y,w,hh,d0,d1,col)=>{
  const t=8,P=i=>{const a=Math.PI*i/t;return [l-w/2*Math.cos(a),y+hh*Math.sin(a)]}
  for(let i=0;i<t;i++){
   const p=P(i),q=P(i+1)
   b.quad(pt(p[0],p[1],d0),pt(q[0],q[1],d0),pt(q[0],y+hh+.002,d0),pt(p[0],y+hh+.002,d0),col)
   b.quad(pt(p[0],p[1],d0),pt(q[0],q[1],d0),pt(q[0],q[1],d1),pt(p[0],p[1],d1),tono(col,.92))
  }
 }
 return {R,C,J,arco}
}
export function detallada(b,id,n,j,g,q,filas,base){
 const {pt,F,L,h,step,top}=g,{R,C,J,arco}=util(b,pt),y0=F.y(0),edad=ano(id),viejo=edad<1950
 const piedra=q.a==='P'||q.a==='S'||q.a==='R',muro=q.c
 const marco=q.marco??(q.a==='S'?0xb0a18a:q.a==='P'||q.a==='R'?0xa8967c:viejo?0xd9d3c6:0)
 const cerco=!!marco,ref=cerco?marco:muro,madera=q.k,gal=q.gal??(q.k===0x6e4530||q.k===0x33343a?0xe9e6de:q.k)
 const reja=q.reja??forja,hoja=q.puerta??(viejo?0x553928:0x6b6f70),fondo=viejo||piedra?.2:.13
 const huecos=[],vanoLibre=(l,w,y,hh)=>huecos.push([l-w/2,l+w/2,y,y+hh])
 const yb=q.pb!=null?y0+step*(base+(q.pbn||1))-.18:null,yu=q.ult!=null?y0+step*(h-1)-.1:null
 const color=y=>yb!=null&&y<yb?q.pb:yu!=null&&y>yu?q.ult:muro
 b.exacto(true)
 const ult=filas.at(-1).replace(/[=~#^]/g,''),remataGaleria=/^G+$/.test(ult)||filas.at(-1).includes('^')
 let entrada=0
 filas.forEach((texto,r)=>{
  const f=base+r,volada=texto.includes('^')&&f>F.max,cierre=(texto.match(/[=~#]/)||[''])[0],letras=[...texto.replace(/[=~#^]/g,'')]
  const y=y0+step*f,techo=f===h-1?top-.32:y+step
  const pesos=letras.map(c=>PESO[c]||1),W=pesos.reduce((a,c)=>a+c,0)
  if(f<=F.max&&r&&letras.every(c=>'Gg'.includes(c))&&f<=F.min)return
  const D0=volada?.72:0
  if(volada){                                            // cuerpo volado: losa, frente propio y costados
   const bajo=!filas[r-1]?.includes('^')
   for(const [x,s] of [[.08,'i'],[L-.08,'d']])b.quad(pt(x,y-.02,0),pt(x,y-.02,D0),pt(x,techo,D0),pt(x,techo,0),color(y+1))
   if(bajo)C(.05,L-.05,y-.2,y,0,D0+.03,marco||tono(muro,.92))
   if(f===h-1)R(.08,L-.08,techo-.01,top-.06,D0,color(y+1))
  }
  const local=[]                                         // huecos del cuerpo volado
  const abrir=(l,w,yy,hh)=>volada?local.push([l-w/2,l+w/2,yy,yy+hh]):vanoLibre(l,w,yy,hh)
  if(/^G+$/.test(letras.join(''))&&f>F.max&&!F.tapado(L/2,y)){galeria(L/2,L-.12,y,f===h-1?top-.16:techo,Math.max(2,Math.round(L/.74)),r);return}
  if(/^X+$/.test(letras.join(''))){
   const lo=f<=F.max?Math.max(y,F.alta(L/2,L*.8)+.05):y,m=Math.max(1,Math.round(L/1.5))
   for(let i=0;i<m;i++)R(.05+(L-.1)*i/m,.05+(L-.1)*(i+1)/m,lo,techo-.06,.05,VIDRIO[(f+i)%4])
   for(let i=0;i<=m;i++)C(.03+(L-.1)*i/m,.08+(L-.1)*i/m,lo,techo,.05,.11,i%3?0x23282c:0xd5d8da,'id')
   for(const z of [lo,techo-.12])C(.03,L-.03,z,z+.12,.05,.1,0x23282c,'ab')
   return
  }
  let ac=0;const tramo=[]
  const ff=q.principal,tienda=r===0&&ff&&!letras.some(c=>'PDA'.includes(c))?letras.indexOf('E',letras.filter(c=>c==='E').length>2?1:0):-1
  letras.forEach((c,k)=>{
   const w=L*pesos[k]/W,l=L-(ac+w/2);ac+=w
   if(c==='.')return
   const cal=F.calle(l),bajo=r===0
   if(!bajo&&f<cal||F.tapado(l,y+1))return
   const fy=bajo&&(/[PDA]/.test(c)||c==='K'||c==='E'||c==='R')?cal:f
   if(bajo&&fy<cal)return
   const Y=y0+step*fy,tch=fy===h-1?top-.32:Y+step,vd=VIDRIO[(f+k+j)%4],sem=azar(l,Y,L,j)
   if(bajo&&'PDAKER'.includes(c)){
    const aw=Math.min(w-.24,c==='P'?1.12:c==='D'?1.5:c==='A'?1.45:c==='K'?2.7:c==='R'?w-.55:Math.max(2.3,Math.min(w-.5,3.4)))
    const G=F.alta(l,aw),ht=Math.min(c==='E'?2.5:c==='K'?2.6:c==='R'?2.95:2.55,tch-.36-G-.05)
    if(aw<.55||ht<1.7)return
    const e=G+.05
    if(c==='E'){escaparate(l,aw,e,ht,k===tienda,w,r);if(k===tienda)entrada++;return}
    if(c==='R'){soportal(l,aw,e,ht);return}
    abrir(l,aw,e,ht)
    const p=c==='K'?.12:viejo||piedra?.26:.16,medio=c==='A',hr=medio?.44:0
    J(l-aw/2,l+aw/2,e,e+ht,0,-p,ref,granito)
    if(medio)arco(l,e+ht-hr,aw,hr,.001,-p,piedra?ref:color(e+1))
    if(cerco)recerco(l,aw,e,ht,.17,0,false)
    if(c==='K'){porton(l,aw,e,ht,-p);return}
    puerta(l,aw,e,ht-hr,-p,medio,hr)
    umbral(b,(l,y,d,w,hh,D,col)=>C(l-w/2,l+w/2,y,y+hh,d-D/2,d+D/2,col,'ida'),pt,F,l,aw,e,id,peldano);entrada++
    return
   }
   if(c==='g'&&f>F.max){const gw=Math.min(w-.12,3.1);galeria(l,gw,y,techo,Math.max(2,Math.round(gw/.72)),r);return}
   if(c==='T'){terraza(l,w-.16,y,techo,cierre,vd);return}
   const balcon='BbL'.includes(c),aw=Math.min(w-.26,c==='W'?2.3:c==='v'?.68:balcon?1.12:1.1),alf=balcon?.12:c==='v'?1.15:c==='W'?.95:.86
   const alto=Math.min(balcon?2.2:c==='v'?.85:1.5,techo-y-alf-.34),v=F.vano(l,aw,y+alf,alto)
   if(!v||aw<.4)return
   const [e,ht]=v,vuela=e<=y+alf+.25
   abrir(l,aw,e,ht)
   ventana(l,aw,e,ht,D0,c,balcon,vd,sem,q.arcos&&balcon)
   if(!vuela)return
   if(c==='L')baranda(l,aw+.06,y+.1,.1,'=')
   if(c==='B'&&f>F.max){const bw=Math.min(w-.08,aw+.56);losa(l,bw,y+.08,.56);baranda(l,bw-.04,y+.08,.53,cierre||'=')}
   if(c==='b'&&f>F.max)tramo.push([l,w])
  })
  if(tramo.length){
   const a=Math.min(...tramo.map(([l,w])=>l-w/2))+.06,e=Math.max(...tramo.map(([l,w])=>l+w/2))-.06
   losa((a+e)/2,e-a,y+.08,.78);baranda((a+e)/2,e-a-.04,y+.08,.74,cierre||'=')
  }
  if(volada)pared(local,.08,L-.08,()=>y-.02,techo-.01,D0)
 })
 pared(huecos,0,L,l=>F.g(l)-.6,top,0)
 zocalo();remate()
 b.exacto(false)
 return true

 // Muro con los huecos recortados: descomposición en bandas verticales, sin solapes ni parches.
 function pared(H,a,e,pie,alto,d){
  const X=[a,e];for(const [u,v] of H)X.push(Math.max(a,u),Math.min(e,v))
  const P=[...new Set(X.map(x=>+x.toFixed(4)))].sort((u,v)=>u-v),max=2.4
  for(let i=1;i<P.length;i++){
   const u=P[i-1],v=P[i],m=(u+v)/2;if(v-u<.002)continue
   const libres=H.filter(o=>o[0]<m&&o[1]>m).sort((p,r)=>p[2]-r[2])
   const partes=d?1:Math.max(1,Math.ceil((v-u)/max))
   for(let t=0;t<partes;t++){
    const l0=u+(v-u)*t/partes,l1=u+(v-u)*(t+1)/partes
    let lo=null;const y0a=pie(l0),y0b=pie(l1),techoBase=Math.max(y0a,y0b)+.02
    const tramos=[];let c=techoBase
    for(const o of libres){if(o[2]>c)tramos.push([c,o[2]]);c=Math.max(c,o[3])}
    if(alto>c)tramos.push([c,alto])
    b.quad(pt(l0,y0a,d),pt(l1,y0b,d),pt(l1,techoBase,d),pt(l0,techoBase,d),color(techoBase))
    for(const [p,r] of tramos){
     const cortes=[p,...[yb,yu].filter(z=>z!=null&&z>p+.01&&z<r-.01),r]
     for(let z=1;z<cortes.length;z++)R(l0,l1,cortes[z-1],cortes[z],d,color((cortes[z-1]+cortes[z])/2))
    }
   }
  }
 }
 function recerco(l,w,e,ht,a,d,bajo=true){              // jambas y dintel de piedra o de enfoscado resaltado
  const s=.028
  C(l-w/2-a,l-w/2,e-(bajo?.02:0),e+ht,d,d+s,marco,'id');C(l+w/2,l+w/2+a,e-(bajo?.02:0),e+ht,d,d+s,marco,'id')
  C(l-w/2-a-(piedra?.05:0),l+w/2+a+(piedra?.05:0),e+ht,e+ht+a*1.05,d,d+s+.004,marco)
 }
 function ventana(l,w,e,ht,D,c,balcon,vd,sem,enArco){
  const p=D-fondo,x0=l-w/2,x1=l+w/2,m=.055,pr=.045
  J(x0,x1,e,e+ht,D,p-.02,ref,ref)
  if(enArco)arco(l,e+ht-.34,w,.34,D+.001,p,ref)
  if(cerco)recerco(l,w,e,ht,piedra?.17:.11,D)
  if(!balcon)C(x0-.09,x1+.09,e-.085,e,D-.02,D+.075,cerco?marco:claro)          // vierteaguas
  R(x0,x1,e,e+ht,p,vd)
  const f0=p+.004,f1=p+pr
  C(x0,x0+m,e,e+ht,f0,f1,madera,'d');C(x1-m,x1,e,e+ht,f0,f1,madera,'i')
  C(x0,x1,e+ht-m,e+ht,f0,f1,madera,'b');C(x0,x1,e,e+m,f0,f1,madera,'a')
  const hojas=c==='W'?3:w<.75?1:2
  for(let i=1;i<hojas;i++){const x=x0+w*i/hojas;C(x-m*.8,x+m*.8,e+m,e+ht-m,f0,f1,madera,'id')}
  if(viejo||q.a==='S'||q.a==='P'){                       // cuarterones de madera
   const filas=balcon?4:3
   for(let i=1;i<filas;i++)R(x0+m,x1-m,e+ht*i/filas-.014,e+ht*i/filas+.014,p+.03,madera)
   if(balcon)for(let i=0;i<hojas;i++)C(x0+w*i/hojas+m,x0+w*(i+1)/hojas-m,e+m,e+.62,p+.002,p+.03,madera,'a')
  }else if(q.persiana==null&&c!=='v'&&sem<.62){           // persiana enrollable a distinta altura
   const baja=sem<.1?1:.12+(sem*7.3%1)*.62,yy=e+ht-m-(ht-2*m)*baja
   R(x0+m*.6,x1-m*.6,yy,e+ht-m*.5,p+.034,0xd9d4c8)
   R(x0+m*.6,x1-m*.6,yy,yy+.035,p+.038,0xa9a59b)
  }
  if(q.persiana!=null)for(const s of [-1,1]){             // contraventanas abiertas contra el muro
   const c0=l+s*(w/2+.02),c1=c0+s*w*.46;C(Math.min(c0,c1),Math.max(c0,c1),e,e+ht,D+.03,D+.075,q.persiana)
  }
 }
 function puerta(l,w,e,ht,p,medio,hr){
  const x0=l-w/2,x1=l+w/2,m=.07,mont=ht>2.25,alto=mont?ht-.42:ht,doble=w>1.25
  R(x0,x1,e,e+ht+hr,p-.02,mont||medio?VIDRIO[1]:hoja)
  if(mont){C(x0,x1,e+alto-.03,e+alto+.05,p,p+.05,hoja,'ab')}
  C(x0,x0+m,e,e+ht,p-.02,p+.045,hoja,'d');C(x1-m,x1,e,e+ht,p-.02,p+.045,hoja,'i')
  const N=doble?2:1,hw=(w-2*m)/N,osc=tono(hoja,.72)
  for(let i=0;i<N;i++){
   const a=x0+m+hw*i,c=a+hw
   if(viejo||q.puerta!=null){
    R(a,c,e,e+alto-.03,p,hoja)
    for(const [z0,z1] of [[.14,.72],[.84,1.42],[1.54,alto-.16]])if(z1-z0>.2){
     R(a+.09,c-.09,e+z0,e+z1,p+.006,osc);C(a+.13,c-.13,e+z0+.04,e+z1-.04,p+.004,p+.03,hoja)
    }
    if(i)C(a-.02,a+.02,e,e+alto-.03,p,p+.045,hoja,'id')
   }else{                                                // portal de aluminio y vidrio
    R(a,c,e,e+alto-.03,p,TIENDA);C(a,c,e,e+.22,p,p+.03,hoja,'a')
    C(a,a+.06,e,e+alto-.03,p,p+.035,hoja,'d');C(c-.06,c,e,e+alto-.03,p,p+.035,hoja,'i');C(a,c,e+1.02,e+1.1,p,p+.035,hoja,'ab')
   }
  }
  C(l+(doble?.06:hw*.32),l+(doble?.09:hw*.32+.03),e+.98,e+1.14,p+.03,p+.08,0xb9a46a)
 }
 function porton(l,w,e,ht,p){
  const col=q.puerta??(viejo?0x6b5138:0xa9a69c),m=viejo?Math.max(4,Math.round(w/.24)):Math.max(4,Math.round(ht/.42))
  R(l-w/2,l+w/2,e,e+ht,p,col)
  for(let i=1;i<m;i++)viejo?C(l-w/2+w*i/m-.012,l-w/2+w*i/m+.012,e,e+ht,p,p+.014,tono(col,.7),''):C(l-w/2,l+w/2,e+ht*i/m-.012,e+ht*i/m+.012,p,p+.014,tono(col,.72),'')
  if(viejo)for(const z of [.25,ht-.35])C(l-w/2,l+w/2,e+z,e+z+.13,p,p+.03,tono(col,.9),'ab')
 }
 function escaparate(l,w,e,ht,entra,modulo,r){
  // 0.44: cada local lleva su carpintería, dintel, zócalo y, algunos, toldo o persiana bajada. Reparto fijo por local; provisional
  // donde no hay foto (la composición de la fachada no cambia).
  const s0=Number(id)%9973||7,az=n=>azar(s0+n*3.7,l+n,w,n),propio=az(1)<.5
  const base0=viejo&&!q.pb?madera:q.k===0xf1efe8?aluminio:madera,perfil=propio?(viejo?PERFIL_V:PERFIL_N)[az(2)*6|0]:base0
  const p=-.24,x0=l-w/2,x1=l+w/2,z=[.2,.36,.36,.5][az(3)*4|0],zk=[0x55585a,0x8f877a,0x46382c,0x6d6a64,perfil][az(4)*5|0],dintel=az(5)
  vanoLibre(l,w,e,ht);J(x0,x1,e,e+ht,0,p-.02,cerco?marco:tono(color(e+1),.95),granito)
  if(cerco)recerco(l,w,e,ht,.15,0,false)
  const d=entra?Math.min(1.05,w*.45):0,a=x0+d
  C(a,x1,e,e+z,p,p+.09,cerco&&az(6)<.4?marco:zk,'ai')
  const m=Math.max(1,Math.round((x1-a)/1.25)),yt=e+ht-.44
  for(let i=0;i<m;i++)R(a+(x1-a)*i/m,a+(x1-a)*(i+1)/m,e+z,yt,p,TIENDA)
  if(dintel<.36)for(let i=0;i<m;i++)R(a+(x1-a)*i/m,a+(x1-a)*(i+1)/m,yt,e+ht,p,TIENDA)
  if(dintel>=.36||d)R(x0,dintel<.36?a:x1,yt,e+ht,p,dintel<.36||dintel>.8?0x2b3135:BANDA[az(7)*BANDA.length|0])
  for(let i=0;i<=m;i++){const x=a+(x1-a-.05)*i/m;C(x,x+.05,e+z,e+ht,p,p+.06,perfil,'id')}
  C(x0,x1,yt-.03,yt+.03,p,p+.07,perfil,'ab');C(x0,x1,e+ht-.05,e+ht,p,p+.06,perfil,'b')
  if(entra){
   R(x0,a,e,yt,p-.01,0x303a3e);C(x0,x0+.07,e,yt,p,p+.05,perfil,'d');C(a-.07,a,e,yt,p,p+.05,perfil,'i');C(x0,a,e,e+.12,p,p+.04,perfil,'a')
   C(a-.17,a-.14,e+.85,e+1.3,p+.05,p+.09,0xb9bdbf)
   umbral(b,(l,y,d,w,hh,D,col)=>C(l-w/2,l+w/2,y,y+hh,d-D/2,d+D/2,col,'ida'),pt,F,(x0+a)/2,d,e,id,peldano)
  }
  if(!entra&&az(8)<.13){                                   // persiana metálica bajada
   R(x0+.03,x1-.03,e+.02,yt,p+.075,0xa6a9a8);for(let i=1;i<9;i++)C(x0+.03,x1-.03,e+(yt-e)*i/9-.012,e+(yt-e)*i/9+.012,p+.075,p+.095,0x8d9090,'b')
  }else if(az(9)<.2&&ht>2.5&&w>1.7){                       // toldo de lona con faldón; paso libre de 2,14 m
   const [k0,k1]=TOLDO[az(10)*TOLDO.length|0],n=Math.max(3,Math.round((w+.2)/.42)),Y=e+ht-.02,O=.82,c=Math.min(.34,ht-2.3)
   for(let i=0;i<n;i++){const u=x0-.1+(w+.2)*i/n,v=x0-.1+(w+.2)*(i+1)/n,k=i%2?k1:k0;b.quad(pt(u,Y-c,O),pt(v,Y-c,O),pt(v,Y,.02),pt(u,Y,.02),k);b.quad(pt(v,Y-c-.01,O),pt(u,Y-c-.01,O),pt(u,Y-.01,.02),pt(v,Y-.01,.02),tono(k,.75));R(u,v,Y-c-.14,Y-c,O,k)}
   for(const u of [x0-.1,x1+.1])b.tri(pt(u,Y,.02),pt(u,Y-c,O),pt(u,Y-c,.02),k0)
  }
  if(!escaparates.has(id))escaparates.set(id,[])
  const c=pt(l,e+ht+.02,.05),o=pt(l,e+ht+.02,1.05),lista=escaparates.get(id),k=Number.isFinite(b.cota)?b.cota:0
  if(!lista.some(v=>Math.hypot(v.x-c[0],v.z-c[2])<.1))lista.push({x:c[0],y:c[1]+k,z:c[2],nx:o[0]-c[0],nz:o[2]-c[2],w:Math.min(w,modulo-.1),alto:Math.min(.46,y0+step*(base+r+1)-(e+ht)-.05)})
 }
 function soportal(l,w,e,ht){                            // arcada a pie de calle con local al fondo
  const hr=Math.min(w/2,.95),D=-1.9
  vanoLibre(l,w,e,ht);J(l-w/2,l+w/2,e,e+ht,0,D,tono(color(e+1),.93),0xb1aca2)
  arco(l,e+ht-hr,w,hr,.001,-.5,color(e+1))
  R(l-w/2,l+w/2,e,e+ht,D+.01,TIENDA);C(l-w/2,l+w/2,e,e+.3,D+.01,D+.08,0x55585a,'a')
  for(let i=0;i<=3;i++)C(l-w/2+(w-.06)*i/3,l-w/2+(w-.06)*i/3+.06,e,e+ht,D+.01,D+.07,aluminio,'id')
 }
 function terraza(l,w,y,techo,cierre,vd){
  const lo=Math.max(y,F.alta(l,w)+.1),ht=techo-.28-lo,D=-1.25
  if(ht<1.2)return
  vanoLibre(l,w,lo+.02,ht-.02);J(l-w/2,l+w/2,lo+.02,lo+ht,0,D,muro,0xa79f92)
  R(l-w/2,l+w/2,lo+.02,lo+ht,D,tono(muro,.94))
  const pw=Math.min(1.9,w*.7),ph=Math.min(2.1,ht-.2)
  R(l-pw/2,l+pw/2,lo+.06,lo+.06+ph,D+.02,vd);for(let i=0;i<=2;i++)C(l-pw/2+(pw-.05)*i/2,l-pw/2+(pw-.05)*i/2+.05,lo+.06,lo+.06+ph,D+.02,D+.06,madera,'id')
  C(l-pw/2,l+pw/2,lo+.01+ph,lo+.06+ph,D+.02,D+.06,madera,'b')
  if(lo<y+.3){C(l-w/2,l+w/2,y-.1,y+.04,0,.06,marco||claro);baranda(l,w-.04,y+.04,.0,cierre||'=')}
 }
 function losa(l,w,y,D){
  C(l-w/2,l+w/2,y-.1,y,0,D,marco||claro);C(l-w/2+.05,l+w/2-.05,y-.17,y-.1,0,D-.07,tono(marco||claro,.93),'idb')
  if(viejo){const m=Math.max(2,Math.round(w/1.2));for(let i=0;i<m;i++){const x=l-w/2+.18+(w-.36)*(m>1?i/(m-1):.5);C(x-.075,x+.075,y-.42,y-.17,0,D*.42,marco||claro,'idb');C(x-.06,x+.06,y-.3,y-.17,D*.42,D*.72,marco||claro,'idb')}}
 }
 function baranda(l,w,y,D,t){
  if(t==='#'){C(l-w/2,l+w/2,y-.06,y+.96,Math.max(0,D-.1),D+.02,muro);if(D>.3)for(const s of [-1,1]){const x=l+s*(w/2-.05);C(x-.05,x+.05,y-.06,y+.96,0,D,muro,'ida')};return}
  const lados=D>.3?[-1,1]:[]
  if(t==='~'){                                           // balaustrada de piedra o cemento
   C(l-w/2,l+w/2,y+.86,y+.98,D-.13,D+.03,claro);C(l-w/2,l+w/2,y,y+.1,D-.12,D+.02,claro)
   const m=Math.max(2,Math.round(w/.24))
   for(let i=0;i<=m;i++){const x=l-w/2+.07+(w-.14)*i/m,g=i===0||i===m?.075:.042;C(x-g,x+g,y+.1,y+.86,D-.1,D,claro,'id');if(g<.05)C(x-.065,x+.065,y+.28,y+.5,D-.12,D+.018,claro)}
   for(const s of lados){const x=l+s*(w/2-.06);C(x-.06,x+.06,y+.86,y+.98,0,D,claro,'idab');C(x-.05,x+.05,y,y+.86,D*.4,D*.4+.1,claro)}
   return
  }
  const g=.013,m=Math.max(3,Math.round(w/.125)),h2=.95
  C(l-w/2,l+w/2,y+h2-.035,y+h2,D-.022,D+.022,reja);C(l-w/2,l+w/2,y+.07,y+.095,D-.014,D+.014,reja,'ab')
  if(viejo)C(l-w/2,l+w/2,y+h2-.19,y+h2-.17,D-.012,D+.012,reja,'ab')
  for(let i=0;i<=m;i++){const x=l-w/2+g+(w-2*g)*i/m,o=i===0||i===m?.02:g;C(x-o,x+o,y,y+h2-.035,D-o,D+o,reja,'id')}
  for(const s of lados){
   const x=l+s*(w/2-.02),k=Math.max(2,Math.round(D/.13))
   C(x-.02,x+.02,y+h2-.035,y+h2,0,D,reja,'idab');C(x-.012,x+.012,y+.07,y+.095,0,D,reja,'id')
   for(let i=0;i<k;i++){const z=D*(i+.4)/k;b.quad(pt(x,y,z-g),pt(x,y,z+g),pt(x,y+h2,z+g),pt(x,y+h2,z-g),reja)}
  }
 }
 // Galería gallega: antepecho de cuarterones, hojas de guillotina con vidrio pequeño, repisa, ménsulas y cornisa.
 function galeria(l,w,y,techo,m,r){
  const D=.64,a=l-w/2,e=l+w/2,hh=techo-y,ant=viejo?.82:.74,yv=y+ant,yt=techo-.2,mw=(w-.1)/m,bajo=tono(gal,.94)
  const sobre=filas[r-1]&&/G|g/.test(filas[r-1])
  C(a,e,y-.02,yv,0,D,gal,'id');C(a-.04,e+.04,y-.15,y-.02,0,D+.06,marco||gal);C(a,e,yt,techo,0,D,gal,'id')
  C(a-.05,e+.05,techo-.09,techo,0,D+.09,gal)
  C(a-.02,e+.02,yv-.05,yv+.015,D-.01,D+.05,gal)          // repisa del antepecho
  for(let i=0;i<m;i++){
   const x=a+.05+mw*i,z=x+mw
   R(x,z,yv,yt,D-.05,GALERIA)
   C(x+.09,z-.09,y+.12,yv-.14,D,D+.022,bajo)              // cuarterón
   if(viejo){R(x+.06,z-.06,y+.2,y+.22,D+.024,tono(gal,.8));R((x+z)/2-.012,(x+z)/2+.012,yv,yt,D-.03,gal)}
   for(const t of viejo?[.25,.5,.75]:[.3]){const yy=yv+(yt-yv)*t,g=t===.5||!viejo?.028:.013;R(x,z,yy-g,yy+g,D-(t===.5?.018:.03),gal)}
   if(q.arcos)arco((x+z)/2,yt-.3,mw-.07,.3,D-.012,D-.04,gal)
  }
  for(let i=0;i<=m;i++){const x=a+.05+mw*i,g=.04;C(Math.max(a,x-g),Math.min(e,x+g),yv,yt,D-.06,D+.012,gal,'id')}
  for(const [x,s] of [[a,-1],[e,1]]){                    // costados acristalados
   const o=x+s*.002;b.quad(pt(o,yv,.06),pt(o,yv,D-.06),pt(o,yt,D-.06),pt(o,yt,.06),GALERIA)
   for(const z of [.03,D-.03])b.quad(pt(o+s*.004,yv,z-.03),pt(o+s*.004,yv,z+.03),pt(o+s*.004,yt,z+.03),pt(o+s*.004,yt,z-.03),gal)
   b.quad(pt(o+s*.004,(yv+yt)/2-.02,.05),pt(o+s*.004,(yv+yt)/2-.02,D-.05),pt(o+s*.004,(yv+yt)/2+.02,D-.05),pt(o+s*.004,(yv+yt)/2+.02,.05),gal)
  }
  if(!sobre){const t=Math.max(2,Math.round(w/1.4));for(let i=0;i<t;i++){const x=a+.2+(w-.4)*i/(t-1),k=marco||gal;C(x-.07,x+.07,y-.44,y-.15,0,D*.45,k,'idb');C(x-.055,x+.055,y-.3,y-.15,D*.45,D*.8,k,'idb')}}
 }
 function zocalo(){
  const col=q.zoc??(piedra?marco:viejo?granito:null);if(col==null)return
  const alto=q.zoc!=null?.6:.42,s=.03,m=Math.max(1,Math.ceil(L/1.2)),X=[0,L]
  for(let i=1;i<m;i++)X.push(L*i/m)
  const bajos=huecos.filter(o=>o[2]<Math.max(F.g(o[0]),F.g(o[1]))+alto+.25)
  for(const o of bajos)X.push(o[0]-(cerco?.17:0),o[1]+(cerco?.17:0))
  const P=[...new Set(X.map(x=>+Math.max(0,Math.min(L,x)).toFixed(3)))].sort((a,c)=>a-c)
  for(let i=1;i<P.length;i++){
   const u=P[i-1],v=P[i],c=(u+v)/2;if(v-u<.03||bajos.some(o=>c>o[0]-.17&&c<o[1]+.17))continue
   const A=F.g(u),B=F.g(v),t=Math.max(A,B)+alto
   b.quad(pt(u,A-.5,s),pt(v,B-.5,s),pt(v,t,s),pt(u,t,s),col);b.quad(pt(u,t,s),pt(v,t,s),pt(v,t,0),pt(u,t,0),col)
  }
 }
 function remate(){
  const col=q.a==='-'?(viejo?claro:tono(muro,.97)):marco||claro
  if(q.a==='S'||q.a==='P'&&q.marco!=null){               // esquinas de sillería alternada
   const y1=Math.max(F.g(0),F.g(L)),m=Math.ceil((top-.45-y1)/.5)
   for(let i=0;i<m;i++)for(const s of [0,1]){const w=i%2?.54:.31,z=y1+i*.5;C(s?L-w:0,s?L:w,z+.008,Math.min(top-.42,z+.492),0,.022,i%3?marco:tono(marco,1.06),s?'iab':'dab')}
  }
  if(q.pb!=null&&yb<top-.6)C(0,L,yb-.05,yb+.09,0,.07,marco||tono(q.pb,1.1),'ab')
  if(!remataGaleria){                                    // cornisa de tres molduras
   C(0,L,top-.4,top-.29,0,.05,col,'b');C(0,L,top-.29,top-.17,0,.12,col,'b');C(0,L,top-.17,top-.04,0,.2,col,'b')
  }
 }
}
const PESO={E:1.25,K:1.35,W:1.15,T:1.2,D:1.05,R:1.3,'.':.85,v:.85}

// Remates de cubierta sobre los faldones ya calculados: caballetes, limas, alero con canalón y bajantes.
// caras: faldones [[x,z,dy]…]; top: cota de coronación; s: tipo de cada lado (0 medianera).
export function cubierta(b,{p,s,r,top,id,vuelo,madera}){
 if(!r?.length||p.length<3)return
 b.exacto(true)
 // Una lima solo existe donde dos faldones cambian de plano: las aristas de triangulación coplanares no llevan pieza.
 const aristas=new Map(),fino=(x,z)=>x.toFixed(2)+','+z.toFixed(2),cap=0x585c5f
 for(const face of r){
  let nx=0,ny=0,nz=0,cx=0,cz=0
  face.forEach(([x,z,y],k)=>{const [u,v,w]=face[(k+1)%face.length];nx+=(y-w)*(z+v);ny+=(z-v)*(x+u);nz+=(x-u)*(y+w);cx+=x/face.length;cz+=z/face.length})
  const m=(Math.hypot(nx,ny,nz)||1)*(ny<0?-1:1),N=[nx/m,ny/m,nz/m]
  face.forEach(([x,z,y],k)=>{
   const [u,v,w]=face[(k+1)%face.length],L=Math.hypot(u-x,v-z);if(L<.7||Math.max(y,w)<.12)return
   const key=[fino(x,z),fino(u,v)].sort().join('|');if(!aristas.has(key))aristas.set(key,{x,z,y,u,v,w,L,N:[]})
   aristas.get(key).N.push([N,cx-x,cz-z])
  })
 }
 for(const {x,z,y,u,v,w,L,N} of aristas.values()){
  if(N.length===2){
   const [[A,ax,az],[B]]=N
   if(A[0]*B[0]+A[1]*B[1]+A[2]*B[2]>.975)continue
   if((A[0]-B[0])*ax+(A[2]-B[2])*az<0)continue   // limahoya: sin caballete
  }
  const dx=.11*(v-z)/L,dz=.11*(x-u)/L,A=[x,top+y+.075,z],B=[u,top+w+.075,v]
  for(const m of [-1,1])b.quad(A,B,[u+m*dx,top+w+.02,v+m*dz],[x+m*dx,top+y+.02,z+m*dz],cap)
 }
 const n=p.length,area=p.reduce((a,[x,z],i)=>{const [u,v]=p[(i+1)%n];return a+x*v-u*z},0)
 p.forEach(([x,z],j)=>{
  if(!s[j])return
  const [u,v]=p[(j+1)%n],L=Math.hypot(u-x,v-z);if(L<1.2)return
  const C=(u-x)/L,S=(v-z)/L,V=vuelo?.[j]??.38
  // En las esquinas salientes entre dos calles el alero dobla; contra una medianera termina a ras.
  const gira=(a,o,c)=>((o[0]-a[0])*(c[1]-o[1])-(o[1]-a[1])*(c[0]-o[0]))*area>0
  const e0=s[(j+n-1)%n]&&gira(p[(j+n-1)%n],p[j],[u,v])?V:0,e1=s[(j+1)%n]&&gira([x,z],[u,v],p[(j+2)%n])?V:0
  const P=(l,y,d)=>[x+C*l+S*d,y,z+S*l-C*d],a=-e0,c=L+e1,yo=top-.1
  b.quad(P(0,top+.015,0),P(L,top+.015,0),P(c,yo,V),P(a,yo,V),pizarra)
  b.quad(P(a,yo,V),P(c,yo,V),P(c,yo-.09,V),P(a,yo-.09,V),madera??0x8a8a86)
  b.quad(P(0,yo-.09,0),P(L,yo-.09,0),P(c,yo-.09,V),P(a,yo-.09,V),madera??0xcfcac0)
  const g=.1;b.quad(P(a,yo-.13,V),P(c,yo-.13,V),P(c,yo-.13,V+g),P(a,yo-.13,V+g),zinc);b.quad(P(a,yo-.13,V+g),P(c,yo-.13,V+g),P(c,yo-.02,V+g+.02),P(a,yo-.02,V+g+.02),zinc)
 })
 b.exacto(false)
}
// Bajante de zinc desde el canalón hasta la acera.
export function bajante(b,pt,F,l,top,V=.38){
 const q=(a,c,y0,y1,d0,d1)=>{b.quad(pt(a,y0,d1),pt(c,y0,d1),pt(c,y1,d1),pt(a,y1,d1),zinc);b.quad(pt(a,y0,d0),pt(a,y0,d1),pt(a,y1,d1),pt(a,y1,d0),zinc);b.quad(pt(c,y0,d0),pt(c,y0,d1),pt(c,y1,d1),pt(c,y1,d0),zinc)}
 b.exacto(true)
 const o=.045,y1=top-.62
 q(l-o,l+o,F.g(l)+.02,y1,.03,.12)
 for(const z of [-o,o])b.quad(pt(l+z,y1,.03),pt(l+z,y1,.12),pt(l+z,top-.24,V+.05),pt(l+z,top-.24,V-.05),zinc)
 b.quad(pt(l-o,y1,.12),pt(l+o,y1,.12),pt(l+o,top-.24,V+.05),pt(l-o,top-.24,V+.05),zinc)
 b.exacto(false)
}
// Vuelo del alero de cada lado: mayor donde la última planta es galería o cuerpo volado.
export const vuelos=(n,G)=>Array.from({length:n},(_,j)=>/^G+[=~#]?$|\^/.test(G(j)?.f.at(-1)??'')?.82:.38)
// Remates comunes de un frente ya dibujado: bajante y buhardillas documentadas.
export function remates(b,pt,F,L,top,q,frente){
 if(b.nivel!==2)return
 if(frente&&L>2.2)bajante(b,pt,F,.14,top)
 if(q?.mans)buhardillas(b,pt,F,L,top,q.mans,q)
}
// Buhardillas documentadas en foto: caja sobre el faldón, a plomo con el muro o retranqueada.
export function buhardillas(b,pt,F,L,top,n,q){
 const {R,C,J}=util(b,pt),w=1.25,h=1.35,k=q.c
 b.exacto(true)
 for(let i=0;i<n;i++){
  const l=L*(i+.5)/n,a=l-w/2,c=l+w/2,d=-.55,D=-3.2,y=top+.05
  R(a,c,y,y+h,d,k);for(const x of [a,c])b.quad(pt(x,y,d),pt(x,y,D),pt(x,y+h,D),pt(x,y+h,d),k)
  b.tri(pt(a,y+h,d),pt(c,y+h,d),pt(l,y+h+.42,d),k)
  for(const s of [-1,1])b.quad(pt(l+s*(w/2+.14),y+h-.09,d+.16),pt(l,y+h+.46,d+.16),pt(l,y+h+.46,D-.6),pt(l+s*(w/2+.14),y+h-.09,D-.6),pizarra)
  R(l-.4,l+.4,y+.28,y+1.18,d+.02,VIDRIO[i%4]);for(const [u,v] of [[-.44,-.38],[-.03,.03],[.38,.44]])C(l+u,l+v,y+.24,y+1.22,d+.02,d+.06,q.k,'id')
  C(l-.44,l+.44,y+1.18,y+1.24,d+.02,d+.06,q.k,'b');C(l-.48,l+.48,y+.2,y+.28,d,d+.09,claro)
 }
 b.exacto(false)
}
// Composición por tipología para los lados sin foto. Es una inferencia declarada: el inventario la marca como provisional.
export function tipologia(id,{t,h,L,s,c,pr=true}){
 if(L<1.3||!s)return null
 const viejo=tradicional(id),frente=s===2,N=Math.max(1,Math.round(L/(viejo?2.5:3))),V=(k,a='V')=>a.repeat(Math.max(1,k))
 const q={c,a:t==='canteria'?'P':'-',k:0xf1efe8,o:'tipo',tipo:1},f=[]
 if(t==='nave')return {...q,f:[frente?'K':'.']}
 for(let r=0;r<h;r++){
  if(!frente){f.push(V(N));continue}
  if(!r&&!pr){f.push(V(N,viejo?'V':'E'));continue}                // la puerta va en el frente principal
  if(!r){f.push(viejo?(N>1?'P'+V(N-1,t==='canteria'?'V':'E'):'P'):(N>1?'E'.repeat(Math.max(1,N-1)).replace(/^(.{0,1})/,'$1P'):'P'));continue}
  if(t==='galeria'&&r===h-1){f.push('G');continue}
  if(t==='forja'){f.push(V(N,'B'));continue}
  if(['franja','torre','oficina','esquina'].includes(t)){f.push(V(Math.max(1,Math.round(L/3.3)),'W'));continue}
  f.push(r===1&&viejo?V(N,'B'):V(N))
 }
 return {...q,f}
}
