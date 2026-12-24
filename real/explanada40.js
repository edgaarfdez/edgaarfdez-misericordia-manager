// Xardíns de Noriega Varela, tramo del puente: explanada enlosada, terrazas escalonadas, rosa de los vientos, jardineras,
// muro curvo y balaustrada. Sin césped: la ortofoto y Street View (2026) muestran un enlosado continuo.
// Planta y cotas en real/fuente/explanada.py. Sustituye a la plaza sur de pasoInferior(); el túnel y el puente no se tocan.
import D from './explanada40.json'
import {plano,muro,caja,prisma,paralela,albardilla,bancoLosa,mata,balaustrada,barandillaHierro,posteAlto,T2} from './kit40'
import {suelo} from '../altimetria'
const LOSA=0x9a9994,CANTO=0x8f8d88,OSCURO=0x6f7173,CLARO=0xb7b3aa,HORM=0x7b7a74
const ARCO=D.arco.map(([x,z])=>[x,z]),ALTO=D.arco.map(a=>a[2])
const interp=(xs,ys,x)=>{if(x<=xs[0])return ys[0];for(let i=1;i<xs.length;i++)if(x<=xs[i])return ys[i-1]+(ys[i]-ys[i-1])*(x-xs[i-1])/(xs[i]-xs[i-1]);return ys.at(-1)}
export const llano40=z=>interp([478,482,486,490,494,498,502,506],[-1.1,-1.07,-.99,-.93,-.87,-.87,-.91,-.94],z)
const muelle=x=>480.82+(x+72.56)*(4.13/116.22)
export const giroNorte=Math.atan2(-.362,.93218)       // norte geográfico en ejes de juego
export function explanada40(b,detalle=true){
 const s=D.suelo
 for(let i=0;i<s.length;i+=9)b.tri([s[i],s[i+1],s[i+2]],[s[i+6],s[i+7],s[i+8]],[s[i+3],s[i+4],s[i+5]],LOSA)
 for(const p of D.piezas){
  for(let i=0;i<p.t.length;i+=6)b.tri([p.t[i],p.y,p.t[i+1]],[p.t[i+4],p.y,p.t[i+5]],[p.t[i+2],p.y,p.t[i+3]],LOSA)
  const q=[];for(let i=0;i<p.b.length;i+=2)q.push([p.b[i],p.b[i+1]]);q.push(q[0])
  muro(b,q,p.y-.9,p.y-.045,0x77766f);const f=paralela(q,-.02);muro(b,f,p.y-.045,p.y,CANTO)
  for(let i=1;i<q.length;i++)b.quad([f[i-1][0],p.y+.001,f[i-1][1]],[q[i-1][0],p.y+.001,q[i-1][1]],[q[i][0],p.y+.001,q[i][1]],[f[i][0],p.y+.001,f[i][1]],CANTO)
 }
 // --- Rosa de los vientos y banda longitudinal (ortofoto: centro -123,8 / 496,2; radio 6,4 m) ---
 const X=-123.8,Z=496.2,y=(x,z)=>llano40(z)+.012,P=(r,t)=>[X+r*Math.cos(t),Z+r*Math.sin(t)]
 const corona=(r0,r1,a0,a1,k,n=2,h=0)=>{for(let i=0;i<n;i++){const u=a0+(a1-a0)*i/n,v=a0+(a1-a0)*(i+1)/n;plano(b,[P(r0,u),P(r1,u),P(r1,v),P(r0,v)],(x,z)=>y(x,z)+h,k)}}
 for(let i=0;i<48;i++)corona(5.05,6.4,i*T2/48,(i+1)*T2/48,[OSCURO,0x7a7b7c,0x747678][i%3],1)
 for(let i=0;i<32;i++)corona(3.35,5.05,i*T2/32,(i+1)*T2/32,i%4===1?0x8a8a88:i%4===3?0xa9a69e:CLARO,1)
 corona(3.05,3.35,0,T2,0x5f6163,40);corona(0,3.05,0,T2,CLARO,40)
 for(let i=0;i<8;i++){                                        // estrella de ocho puntas orientada al norte real
  const t=giroNorte+i*T2/8,R=i%2?1.65:2.85,r=.52,h=(x,z)=>y(x,z)+(i%2?.004:.008)
  plano(b,[P(0,0),P(r,t-T2/16),P(R,t)],h,0x4d5052);plano(b,[P(0,0),P(R,t),P(r,t+T2/16)],h,0x85868a)
 }
 const banda=(x0,z0,x1,z1,k)=>plano(b,[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],y,k)
 for(const [a,c] of [[-142.3,-129.9],[-117.7,-106.2]])for(const z of [492.25,499.65])for(let x=a;x<c-.01;x+=1.24)banda(x,z,Math.min(c,x+1.2),z+.36,0x7f8081)
 for(const x of [-142.3,-106.55])for(let z=492.6;z<499.6;z+=1.18)banda(x,z,x+.36,Math.min(499.65,z+1.14),0x7f8081)
 for(const [a,c] of [[-140.8,-130.3],[-117.3,-107.3]])for(let x=a;x<c;x+=.42)for(let j=0;j<3;j++)banda(x,495.55+j*.38,x+.34,495.86+j*.38,(Math.round(x*2.4)+j)%2?OSCURO:0x858686)
 // --- Juegos pintados en amarillo: círculo y zona trapezoidal ---
 const AM=0xd9b04a;for(let i=0;i<24;i++)plano(b,[[-125.2,484.1],[-125.2+1.5*Math.cos(i*T2/24),484.1+1.5*Math.sin(i*T2/24)],[-125.2+1.5*Math.cos((i+1)*T2/24),484.1+1.5*Math.sin((i+1)*T2/24)]],y,AM)
 for(let i=0;i<4;i++){const u=i/4,v=(i+1)/4,A=t=>-100.9+1.5*t,C=t=>-95-1.3*t,z=t=>483.2+5.6*t;plano(b,[[A(u),z(u)],[C(u),z(u)],[C(v),z(v)],[A(v),z(v)]],y,AM)}
 // --- Bancos bajos de losa y tablón ---
 for(const [x,z] of [[-136,490.2],[-111.5,490.6],[-136.4,501.8],[-112,502.5]])bancoLosa(b,x,llano40(z),z)
 // --- Jardineras junto a la escalera (ortofoto) ---
 const jardinera=(x0,z0,x1,z1,y0,y1,h,n)=>{
  const p=[[x0,z0],[x1,z0],[x1,z1],[x0,z1],[x0,z0]];muro(b,p,y0,y1,CLARO);const q=[[x0+.16,z0+.16],[x1-.16,z0+.16],[x1-.16,z1-.16],[x0+.16,z1-.16],[x0+.16,z0+.16]]
  for(let i=1;i<5;i++)b.quad([p[i-1][0],y1,p[i-1][1]],[q[i-1][0],y1,q[i-1][1]],[q[i][0],y1,q[i][1]],[p[i][0],y1,p[i][1]],0xc6c2b8)
  plano(b,q.slice(0,4),y1-.07,0x5d4e3b);mata(b,(x0+x1)/2,y1-.07,(z0+z1)/2,x1-x0-.5,h,z1-z0-.4,n)
 }
 jardinera(-89.1,493.15,-82.1,495,-1,.62,.75,detalle?260:80)
 jardinera(-82.8,490.4,-77.4,492.6,-1.05,.55,.95,detalle?240:80)
 // Muro de contención entre la explanada baja y el acceso al puente, con barandilla de hierro
 const M=[[-77.4,492.6],[-71.9,492.6]];albardilla(b,[[-82.1,492.75],...M],.3,-1.7,i=>[.45,.72,.98][i],0x9b988f)
 barandillaHierro(b,[[-80.6,492.7],[-77.4,492.6],[-71.9,492.6]],x=>interp([-80.6,-77.4,-71.9],[.55,.72,.98],x))
 for(const x of [-75.9,-75,-74.1])prisma(b,x,490.75,[[-1.5,.09],[-.55,.075],[-.5,.03]],0x4a4d50)
 // --- Muro curvo de hormigón hacia la calzada: de 32 cm sobre la acera a cero junto al paso de peatones ---
 const g=ARCO.map((q,i)=>({q,h:ALTO[i]})).filter(({q})=>q[0]>-91.9),K=g.map(a=>a.q),top=i=>g[i].h+Math.min(.34,.05+.075*i)
 albardilla(b,paralela(K,-.16),.32,i=>g[i].h-1,top,HORM)
 // Bordillo del resto del frente, rebajado en el paso (x -97,3 a -93,7)
 const F=[];for(let x=-145.5;x<=-92;x+=.6)F.push([x,interp([-145.5,-120,-100.6,-92],[506,505.75,505.75,505.95],x)])
 const hF=x=>interp([-145.5,-120,-100.6,-92],[-.93,-.93,-.9,-.66],x)-.1*Math.max(0,Math.min(1,(2.7-Math.abs(x+95.5))/.9))
 for(let i=1;i<F.length;i++){
  const [a,c]=[F[i-1],F[i]],u=hF(a[0]),v=hF(c[0]),k=i%2?0x67675f:0x716f68
  b.quad([a[0],u+.006,a[1]-.18],[c[0],v+.006,c[1]-.18],[c[0],v,c[1]+.02],[a[0],u,a[1]+.02],k);b.quad([a[0],u-.35,a[1]+.02],[a[0],u,a[1]+.02],[c[0],v,c[1]+.02],[c[0],v-.35,c[1]+.02],k)
 }
 // --- Balaustrada del muelle con el balcón saliente, y muro de ribera ---
 const R=[[-130.2,muelle(-130.2)+.3],[-106.3,muelle(-106.3)+.3],[-106.1,muelle(-106)-1.75],[-96.9,muelle(-96.9)-1.75],[-96.6,muelle(-96.6)+.3],[-71.9,muelle(-71.9)+.3]]
 const base=(x,z)=>llano40(Math.max(480,z))
 balaustrada(b,R,base,{fino:detalle})
 const canto=paralela(R,.32);muro(b,canto,-4.7,i=>base(...R[i]),0x8d8574,false)
 for(let i=1;i<R.length;i++)b.quad([canto[i-1][0],base(...R[i-1]),canto[i-1][1]],[canto[i][0],base(...R[i]),canto[i][1]],[R[i][0],base(...R[i]),R[i][1]+.3],[R[i-1][0],base(...R[i-1]),R[i-1][1]+.3],CANTO)
 plano(b,[[-106.3,muelle(-106)-1.8],[-96.7,muelle(-96.9)-1.8],[-96.7,muelle(-96.6)+.4],[-106.3,muelle(-106.3)+.4]],-1.085,LOSA)
 for(const x of [-104.5,-101.5,-98.5])caja(b,x,-1.75,muelle(x)-.9,.4,.65,1.7,0x9b9486,0,false)
 // --- Postes y farolas ---
 posteAlto(b,-98.8,hF(-98.8),505.2,{a:-.9});posteAlto(b,-78.4,-.05,503.1,{focos:2,alto:8.2,a:.7});posteAlto(b,-131.8,-.93,505.3,{a:-1.2})
 for(const [x,z,a] of [[-104.6,482.4,1.2],[-88,483.2,1.6]]){prisma(b,x,z,[[-1.07,.12],[-.9,.075],[4.7,.05],[4.72,.02]],0x565c60);caja(b,x+Math.cos(a)*.45,4.62,z+Math.sin(a)*.45,1.2,.07,.26,0x565c60,a,false);caja(b,x+Math.cos(a)*.7,4.605,z+Math.sin(a)*.7,.55,.012,.2,0xffe6bc,a,false)}
 for(const x of [-124,-112,-90,-77]){const z=muelle(x)+1,y=base(x,z);prisma(b,x,z,[[y,.17],[y+.42,.15],[y+.5,.075],[y+1.5,.05],[y+3.1,.045],[y+3.2,.09]],0x2c3135);for(const [h,w,k] of [[3.2,.2,0x2c3135],[3.26,.3,0xffefc9],[3.64,.42,0x2c3135],[3.7,.14,0x2c3135]])caja(b,x,y+h,z,w,k===0xffefc9?.38:.07,w,k)}
}
// Suelo de paso: cota real sobre terrazas y rampa, para quien consulte transitable()
export const cotaExplanada=(x,z)=>suelo(x,z)
