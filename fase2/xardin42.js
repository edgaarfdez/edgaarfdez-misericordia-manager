// Xardíns de Noriega Varela al oeste de la explanada del puente, entorno del conservatorio y explanada del pabellón.
// Posiciones: ortofoto PNOA girada a ejes de juego. Alzados: Street View (ago 2026, solo consulta) y fotografías citadas en 0.25.0.
import D from './suelo42.json'
import {caja,prisma,plano,muro,balaustrada,bancoLosa,barandillaHierro,albardilla,mata} from '../real/kit40'
import {viga} from '../mise41/taller41'
import {F41,S41} from '../mise41/materiales41'
import {HUECOS,rasanteNorte,PASO_ANCLA} from '../urbano25'
import {cota42,suelo42} from './ambito42'
import {llano40} from '../real/explanada40'
import {Y,HIERRO,palmera42,arbol42,papelera42,contenedor42} from './taller42'
const PI=Math.PI,TT=PI*2
// --- Muro de la ría con balaustrada y dos balcones salientes (ortofoto) ---
const balcon=(x0,x1,s=1.7)=>{const f=x=>{const m=D.muelle;for(let i=1;i<m.length;i++)if(x<=m[i-1][0]&&x>=m[i][0]){const t=(x-m[i-1][0])/(m[i][0]-m[i-1][0]);return m[i-1][1]+(m[i][1]-m[i-1][1])*t}};return [[x0,f(x0)],[x0-.25,f(x0)-s],[x1+.25,f(x1)-s],[x1,f(x1)]]}
export function frente42(){const m=D.muelle,o=[[-130.2,478.77]];const B=[balcon(-157.2,-166.4),balcon(-209.9,-219.4)];let k=0
 for(let i=0;i<m.length;i++){while(k<2&&i&&B[k][0][0]<=m[i-1][0]&&B[k][0][0]>=m[i][0])o.push(...B[k++]);o.push(m[i])}
 return o.map(([x,z])=>[x,z+.3])}
export function muelle42(b){
 const p=frente42(),y=(x,z)=>cota42(x,z+(x<-222?1.2:1)),n=p.length,K=[0x8d8574,0x948b7b,0x877f6f]
 balaustrada(b,p,y,{fino:true})
 for(let i=1;i<n;i++){                                                   // cara al agua por sillares de 1,2 m, con zócalo húmedo
  const a=p[i-1],c=p[i],L=Math.hypot(c[0]-a[0],c[1]-a[1]),N=Math.max(1,Math.round(L/1.2)),nx=(c[1]-a[1])/L,nz=-(c[0]-a[0])/L,s=nz>0?-1:1,q=t=>[a[0]+(c[0]-a[0])*t+nx*s*.3,a[1]+(c[1]-a[1])*t+nz*s*.3]
  for(let j=0;j<N;j++){const A=q(j/N),B=q((j+1)/N),ya=y(...A)-.02,yb=y(...B)-.02;b.quad([A[0],-3.6,A[1]],[B[0],-3.6,B[1]],[B[0],yb,B[1]],[A[0],ya,A[1]],K[(i+j)%3]);b.quad([A[0],-4.9,A[1]],[B[0],-4.9,B[1]],[B[0],-3.6,B[1]],[A[0],-3.6,A[1]],0x576459)
   b.quad([A[0],ya,A[1]],[B[0],yb,B[1]],[B[0]-nx*s*.7,yb+.012,B[1]-nz*s*.7],[A[0]-nx*s*.7,ya+.012,A[1]-nz*s*.7],0xb3aa99)}
 }
 for(const B of [balcon(-157.2,-166.4),balcon(-209.9,-219.4)]){const q=B.map(([x,z],i)=>[x,z+(i===0||i===3?.5:.25)]);plano(b,q,(x,z)=>cota42(x,D.muelle[1][1]>z?z+2.4:z+2)+.002,0x9a9994)}
}
// --- Quiosco de música: zócalo octogonal de cantería, columnas y barandilla de fundición, cubierta oscura con frente de madera ---
export function quiosco42(b){
 const x=-153.83,z=495.04,y=cota42(x,z),P=(r,h,i)=>[x+r*Math.cos(PI/8+i*PI/4),y+h,z+r*Math.sin(PI/8+i*PI/4)]
 const aro=(r0,h0,r1,h1,k)=>{for(let i=0;i<8;i++)b.quad(P(r0,h0,i),P(r1,h1,i),P(r1,h1,i+1),P(r0,h0,i+1),k)},tapa=(r,h,k,arriba=true)=>{for(let i=0;i<8;i++)arriba?b.tri([x,y+h,z],P(r,h,i+1),P(r,h,i),k):b.tri([x,y+h,z],P(r,h,i),P(r,h,i+1),k)}
 const G=F41.granito,C=0xc6bda8
 aro(3.62,-.3,3.62,.28,F41.granitoG);aro(3.62,.28,3.48,.34,C)
 for(let f=0;f<4;f++){const h0=.34+f*.42;aro(3.46,h0+.012,3.46,h0+.42,f%2?0xc9bda4:0xd2c7af);aro(3.44,h0,3.44,h0+.012,0x8f8674)
  for(let i=0;i<8;i++)for(let j=1;j<4;j++){const t=(j+(f%2?.5:0))/4;if(t>=1)continue;const A=P(3.465,h0,i),B=P(3.465,h0,i+1),p=(u,h)=>[A[0]+(B[0]-A[0])*u,y+h,A[2]+(B[2]-A[2])*u];b.quad(p(t-.004,h0),p(t+.004,h0),p(t+.004,h0+.42),p(t-.004,h0+.42),0x8f8674)}}
 aro(3.46,2.02,3.7,2.1,C);aro(3.7,2.1,3.7,2.24,C);aro(3.7,2.24,3.6,2.28,C);tapa(3.62,2.28,0x8f8a80)
 // Puerta de rejilla en la cara de la avenida
 {const A=P(3.47,0,1),B=P(3.47,0,2),p=(u,h,v=.01)=>[A[0]+(B[0]-A[0])*u,y+h,A[2]+(B[2]-A[2])*u+v];b.quad(p(.3,.02),p(.7,.02),p(.7,1.72),p(.3,1.72),0x17191a);for(let i=0;i<=9;i++)viga(b,p(.3+.4*i/9,.02,.04),p(.3+.4*i/9,1.72,.04),.03,.03,0x2b2f31);for(const h of [.05,.6,1.15,1.7])viga(b,p(.3,h,.05),p(.7,h,.05),.035,.035,0x2b2f31)}
 // Escalera exterior de fábrica en la cara hacia el puente (Street View)
 for(let i=0;i<13;i++){const h=2.28*(1-i/13),u=x+3.32+i*.29;caja(b,u+.145,y-.3,z,.29,h+.3,1.35,i%2?0xbeb49d:0xc8bea8)}
 for(const s of [-1,1]){const A=[x+3.4,y+3.18,z+s*.66],B=[x+3.32+13*.29,y+.95,z+s*.66];viga(b,A,B,.045,.045,HIERRO);for(let i=0;i<=13;i++){const t=i/13;viga(b,[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t-.92,A[2]],[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]],.022,.022,HIERRO)}}
 for(let i=0;i<8;i++){
  const [cx,,cz]=P(3.28,0,i);prisma(b,cx,cz,[[y+2.28,.12],[y+2.4,.12],[y+2.44,.075],[y+3.1,.06],[y+3.16,.08],[y+3.22,.052],[y+5.05,.045],[y+5.12,.085],[y+5.24,.1],[y+5.3,.06],[y+5.6,.06]],HIERRO,8)
  const A=P(3.28,0,i),B=P(3.28,0,i+1),p=(u,h)=>[A[0]+(B[0]-A[0])*u,y+h,A[2]+(B[2]-A[2])*u]
  if(i!==7){viga(b,p(0,3.24),p(1,3.24),.05,.05,HIERRO);viga(b,p(0,2.42),p(1,2.42),.03,.03,HIERRO);viga(b,p(0,3.08),p(1,3.08),.025,.025,HIERRO);for(let j=1;j<18;j++)viga(b,p(j/18,2.4),p(j/18,3.24),.017,.017,HIERRO);for(let j=0;j<6;j++){const u=(j+.5)/6;for(let k=0;k<8;k++){const g=k*PI/4,e=(k+1)*PI/4,c=.075;viga(b,[p(u+Math.cos(g)*.03,0)[0],y+2.75+Math.sin(g)*c,p(u+Math.cos(g)*.03,0)[2]],[p(u+Math.cos(e)*.03,0)[0],y+2.75+Math.sin(e)*c,p(u+Math.cos(e)*.03,0)[2]],.016,.016,HIERRO)}}}
  viga(b,p(0,5.5),p(1,5.5),.1,.2,0x3d2f26)
  for(const [u,s] of [[0,1],[1,-1]])for(let k=0;k<4;k++){const f=t=>p(u+s*.16*Math.sin(t*PI/2),4.75+.65*(1-Math.cos(t*PI/2))+.02);viga(b,f(k/4),f((k+1)/4),.03,.03,HIERRO)}
 }
 aro(4.95,5.62,3.2,5.74,0x5a4636);aro(5,5.6,5,5.9,0x4a382b);aro(5.0,5.9,5.06,5.95,0x3c2e24);aro(5.06,5.95,1.1,6.72,F41.pizarra);aro(1.1,6.72,.2,6.98,F41.pizarra)
 for(let i=0;i<8;i++){viga(b,P(5.02,5.97,i),P(.3,6.97,i),.09,.05,0x4c5153);for(let j=1;j<6;j++){const t=j/6,A=P(5,5.61,i),B=P(5,5.61,i+1),a=P(3.2,5.73,i),c=P(3.2,5.73,i+1);viga(b,[A[0]+(B[0]-A[0])*t,A[1],A[2]+(B[2]-A[2])*t],[a[0]+(c[0]-a[0])*t,a[1],a[2]+(c[2]-a[2])*t],.05,.06,0x4a382b)}}
 prisma(b,x,z,[[y+6.95,.2],[y+7.1,.12],[y+7.2,.17],[y+7.32,.05],[y+7.55,.02]],0x4c5153,8)
 // Anillos del enlosado alrededor del quiosco (ortofoto: octógono de losa oscura de 9,6 m de radio)
 const S=(u,v)=>[u,(u>-145.5?llano40(v):cota42(u,v))+.01,v],Q=(r,i)=>{const [u,,v]=P(r,0,i);return S(u,v)};for(const [r0,r1,k] of [[8.7,9.7,0x7f8081],[6.2,6.55,0x8a8b8c],[3.75,4.3,0x858686]])for(let i=0;i<8;i++){const j=i+1,m=6;for(let q=0;q<m;q++){const L=(A,B,t)=>{const u=A[0]+(B[0]-A[0])*t,v=A[2]+(B[2]-A[2])*t;return S(u,v)};const a=L(Q(r0,i),Q(r0,j),q/m),c=L(Q(r0,i),Q(r0,j),(q+1)/m),d=L(Q(r1,i),Q(r1,j),(q+1)/m),e=L(Q(r1,i),Q(r1,j),q/m);if(Math.max(a[2],c[2],d[2],e[2])<506)b.quad(a,c,d,e,k)}}
}
// --- Fuente de vaso octogonal (ortofoto: 2,3 m de radio, sin surtidores visibles) ---
function fuente(b){
 const x=-211.6,z=498.3,y=cota42(x,z),P=(r,h,i)=>[x+r*Math.cos(PI/8+i*PI/4),y+h,z+r*Math.sin(PI/8+i*PI/4)],aro=(r0,h0,r1,h1,k)=>{for(let i=0;i<8;i++)b.quad(P(r0,h0,i),P(r1,h1,i),P(r1,h1,i+1),P(r0,h0,i+1),k)}
 aro(2.35,-.1,2.3,.1,F41.granitoG);aro(2.2,.1,2.2,.46,F41.granito);aro(2.2,.46,2.32,.5,0xc3baa6);aro(2.32,.5,2.32,.58,0xc3baa6);aro(2.32,.58,1.92,.6,0xcac2b0);aro(1.92,.6,1.9,.2,F41.granitoG)
 for(let i=0;i<8;i++)b.tri([x,y+.4,z],P(1.92,.4,i+1),P(1.92,.4,i),0x4f6d63)
 prisma(b,x,z,[[y+.2,.42],[y+.55,.38],[y+.6,.24],[y+1.05,.2],[y+1.1,.5],[y+1.22,.62],[y+1.27,.6],[y+1.27,.12],[y+1.55,.09],[y+1.62,.02]],F41.granito,12)
}
// Bancos de losa y tablón de la explanada: mismo modelo que real/explanada40.js
const BANCOS=[[-236.4,497.4,1.2],[-228.4,494.9,1.25],[-199.3,488.5,PI/2],[-189,488.1,PI/2],[-215.6,488.7,-.28],[-210,487.4,-.16],[-211.7,503,.42],[-205,501.6,.42],[-192.4,499.8,.42],[-186,500,.42],[-248.2,505.3,1.2],[-289.6,526.2,1.05],[-286.7,524.6,1.05],[-300.8,533.1,1.05],[-298,531.5,1.05],[-342.6,557.2,1.05],[-339,555.5,1.05],[-327,536.5,1.05],[-262,502.2,-.5]]
const LOSAS=[[-244,514.7,.45],[-176.4,496.6,0],[-180.2,492.1,0],[-292.1,535.7,1.05],[-287.3,535,1.05],[-325.4,554.6,1.05]]
const CANONES=[[-242.6,493.9,1.75],[-234.2,491.7,1.75]]
export function xardin42(b){
 for(const [x,z,a] of BANCOS)bancoLosa(b,x,Y(x,z),z,a)
 for(const [x,z,a] of LOSAS){const y=Y(x,z);caja(b,x,y-.05,z,1.9,.46,1.25,0xc3bcab,a);caja(b,x,y+.41,z,1.98,.05,1.33,0xcfc8b8,a,false)}
 // Jardinera de granito con arbusto (jardín del sur)
 {const x=-318,z=547.5,a=1.05,y=Y(x,z);caja(b,x,y-.05,z,5,.6,2,0xbdb5a4,a);caja(b,x,y+.52,z,4.6,.04,1.6,0x5d4e3b,a);mata(b,x,y+.5,z,2.2,.6,3.4,260)}
 fuente(b)
 palmera42(b,-234.8,511.8)
 // Briznas y mata baja en los parterres
 let s=7;const r=()=>((s=(s*9301+49297)%233280)/233280)
 D.parterres.forEach((p,i)=>{const v=D.verdes[i],X=p.map(q=>q[0]),Z=p.map(q=>q[1]),x0=Math.min(...X),x1=Math.max(...X),z0=Math.min(...Z),z1=Math.max(...Z),n=v?Math.round((x1-x0)*(z1-z0)*22):0;const den=(x,z)=>{let ok=false;for(let a=0,c=p.length-1;a<p.length;c=a++){const [u,w]=p[a],[m,o]=p[c];if((w>z)!==(o>z)&&x<(m-u)*(z-w)/(o-w)+u)ok=!ok}return ok}
  for(let j=0;j<n;j++){const x=x0+(x1-x0)*r(),z=z0+(z1-z0)*r();if(!den(x,z))continue;const y=Y(x,z)+.012,h=.035+.05*r(),t=r()*6.3,c=Math.cos(t)*.026,d=Math.sin(t)*.026,k=v?[0x8a9e58,0x97aa62,0x7f9450][j%3]:[0xb3a679,0xa99c6e,0xbfb285][j%3];b.tri([x-c,y,z-d],[x+c,y,z+d],[x+d*2.6,y+h,z-c*2.6],k)}})
 // Paneles de acero corten y cañones de la fragata Magdalena (fotografías de 0.25.0; posición aproximada)
 for(const [x,z,a] of [[-176,499.4,.3],[-222.6,503.4,-.2],[-240.6,507.2,.4]]){const y=Y(x,z);caja(b,x,y-.05,z,.55,1,.14,0x7a3f22,a);caja(b,x,y+.95,z-.05,.62,.04,.5,0x7a3f22,a)}
 for(const [x,z,a] of CANONES){const y=Y(x,z),c=Math.cos(a),q=Math.sin(a),K=0x3d4a43,W=0x6b4a2e
  for(const g of [-.26,.26]){caja(b,x-q*g,y+.16,z+c*g,1.5,.34,.1,W,a,false);caja(b,x-q*g-c*.35,y+.5,z+c*g-q*.35,.7,.16,.1,W,a,false)}
  for(const f of [-.5,.5])for(const g of [-.4,.4]){const u=x+c*f-q*g,v=z+q*f+c*g;for(let i=0;i<10;i++){const p=(R,j,o)=>[u+c*R*Math.cos(j*TT/10)-q*o,y+.19+R*Math.sin(j*TT/10),v+q*R*Math.cos(j*TT/10)+c*o];b.quad(p(.19,i,-.05),p(.19,i+1,-.05),p(.19,i+1,.05),p(.19,i,.05),0x4b3524);b.tri(p(0,0,Math.sign(g)*.05),p(.19,i,Math.sign(g)*.05),p(.19,i+1,Math.sign(g)*.05),0x5a4030)}}
  const S=[[-.95,.09],[-.9,.19],[-.82,.2],[-.3,.17],[-.28,.19],[-.22,.17],[.6,.12],[1.15,.1],[1.18,.14],[1.3,.13],[1.3,.07]];for(let j=1;j<S.length;j++)for(let i=0;i<10;i++){const p=([d,R],m)=>[x+c*d-q*R*Math.cos(m*TT/10),y+.68+d*.05+R*Math.sin(m*TT/10),z+q*d+c*R*Math.cos(m*TT/10)];b.quad(p(S[j-1],i),p(S[j],i),p(S[j],i+1),p(S[j-1],i+1),K)}}
 for(const [x,z] of [[-206,509.2],[-172,508.2],[-262,508.4],[-300.6,541]])papelera42(b,x,z-1.2)
}
// Copas de la ortofoto. Plataneros podados en el jardín; copas densas y redondas junto a los coches.
const PLAT=[[-177.6,487.9,3.9],[-170.2,494.6,3.7],[-170.2,503.4,3.9],[-184.6,498,3.8],[-179.6,502.5,2.2],[-200.6,498.5,3.5],[-218.6,500.9,3.3],[-242.2,500.4,4],[-251.6,510.8,3.6],[-247.6,519,3.2],[-278.1,536.6,3.5],[-286.9,541,3.1],[-295.1,546.2,3.4],[-301.2,539,2],[-313.2,541,4.2],[-309.6,547.8,4],[-304.1,551.4,3.8],[-312.2,556,3.5],[-319.7,561.1,3.9],[-330.2,568,3.9],[-339.4,571.8,3.6],[-334.4,554.7,4],[-329.1,550.6,1.7]]
const REDONDOS=[[-213.4,509.3,2.7],[-204.9,507.3,3],[-195.9,506,3.2],[-189.7,506,3],[-227.3,512.8,2.1]]
const BANDA=[[-12.3,508.2,3.1],[-2.2,508,3],[9.4,508.4,1],[15.4,508.5,1],[21,508.6,2.1],[27.5,508.4,2.5],[34,508.4,2.5],[45,509.1,2.5],[50.2,509.6,2.9],[57,511.6,2.9],[66,514.4,2.8],[72,517.4,2.3],[78,520,3],[85.5,523.6,2.3],[91,526.4,2.2],[97.4,529.9,2.6]]
export function arboles42(){
 PLAT.forEach(([x,z,R],i)=>arbol42(x,z,R,{H:3.3+R*1.02,alto:.6,k:[0x5f8640,0x6c9148,0x587c3c][i%3]}))
 REDONDOS.forEach(([x,z,R])=>arbol42(x,z,R,{H:2.5+R*1.35,alto:.8,k:0x46613a,tr:.17}));arbol42(-238.2,519.2,5,{H:8.4,alto:.72,k:0x4e6b3c,tr:.34})
 BANDA.forEach(([x,z,R],i)=>arbol42(x,z,R,{H:R<1.5?2.7:2.3+R*1.2,alto:.72,k:[0x4d6d3b,0x56763f][i%2],tr:R<1.5?.05:.13}))
}
// Barandilla de hierro que sigue la pendiente entre los puntos dados [x,z,cota]
function verja(b,p,{alto=.95,k=HIERRO,sep=.14}={}){for(let i=1;i<p.length;i++){const a=p[i-1],c=p[i],q=(t,h)=>[a[0]+(c[0]-a[0])*t,a[2]+(c[2]-a[2])*t+h,a[1]+(c[1]-a[1])*t],L=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.max(1,Math.round(L/sep))
 for(const h of [.1,alto])viga(b,q(0,h),q(1,h),.045,.04,k);for(let j=0;j<=n;j++)viga(b,q(j/n,j%8?.1:-.05),q(j/n,alto),j%8?.017:.045,.017,k)}}
// --- Salida del paso inferior: muretes, escalera y barandillas; pretil curvo del extremo del puente; borde de la ría ---
export function pabellon42(b){
 const N=HUECOS[2],piso=x=>rasanteNorte(x)+PASO_ANCLA,E=D.escalera
 // Escalera de la explanada: 7 huellas en diagonal
 {const [A,B,C,F]=E,n=7,y0=piso(-55.6)-.02,y1=cota42(-51,495.4),L=t=>[[A[0]+(F[0]-A[0])*t,A[1]+(F[1]-A[1])*t],[B[0]+(C[0]-B[0])*t,B[1]+(C[1]-B[1])*t]]
  for(let i=0;i<n;i++){const [p,q]=L(i/n),[r,s]=L((i+1)/n),h=y0+(y1-y0)*(i+1)/n,g=h-(y1-y0)/n,k=i%2?F41.granito:F41.granitoG;b.quad([p[0],h,p[1]],[r[0],h,r[1]],[s[0],h,s[1]],[q[0],h,q[1]],k);b.quad([p[0],g-.05,p[1]],[p[0],h,p[1]],[q[0],h,q[1]],[q[0],g-.05,q[1]],0x8a8272)}
  for(const [a,c] of [[A,F],[B,C]]){const m=8;for(let i=0;i<m;i++){const q=t=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t],u=q(i/m),v=q((i+1)/m),h=(t,p)=>Math.max(cota42(...p),y0+(y1-y0)*t)+.14;albardilla(b,[u,v],.22,()=>y0-.3,j=>h((i+j)/m,j?v:u),0xaaa294)}}
 }
 // Muros de la rampa: sillería a la vista, albardilla y barandilla donde el desnivel pasa de 55 cm
 for(const [z,s,t0,t1] of [[N[2],-1,-60.9,N[1]],[N[3],1,-60.2,-56.6],[N[3],1,-53,N[1]]]){
  const n=Math.max(2,Math.round((t1-t0)/1.2)),X=i=>t0+(t1-t0)*i/n,alto=x=>s<0?Math.max(-.62,-.1-.045*(x+61)):Math.max(cota42(x,z+.5)+.1,-.62),p=[];for(let i=0;i<=n;i++)p.push([X(i),z+s*.12])
  albardilla(b,p,.24,i=>piso(X(i))-.4,i=>alto(X(i)),0xa79d8b);const v=p.map(q=>[...q,alto(q[0])]).filter(q=>q[2]-piso(q[0])>.5);if(v.length>1)verja(b,v)}
 // Pretil curvo que sostiene la acera sobre la explanada baja (ortofoto) con barandilla de hierro
 {const p=[[-60.3,490.8],[-60.2,492.6],[-59.7,494.2],[-58.5,496],[-57,497.5],[-55,498.4],[-52.9,498.65]],h=p.map(([x,z],i)=>cota42(x-(i<3?.7:.2),z+(i<3?0:.7))+.08);for(let i=1;i<p.length;i++)h[i]=Math.min(h[i],h[i-1]);albardilla(b,p,.26,()=>-1.4,i=>h[i],0x9b9384);verja(b,p.map((q,i)=>[...q,h[i]]))}
 // Barandilla blanca del borde de la ría entre el puente y el aparcamiento (Street View)
 {const p=[];for(const [x,z] of D.quay)if(x<-22&&x>-54.7)p.push([x,z+.35]);const q=D.quay.find(a=>a[0]>=-22),a=p.at(-1),t=(-21.5-a[0])/(q[0]-a[0]);p.push([-21.5,a[1]+(q[1]+.35-a[1])*t]);const l=[];for(let i=1;i<p.length;i++){const L=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]),m=Math.max(1,Math.round(L/1.9));for(let j=0;j<m;j++)l.push([p[i-1][0]+(p[i][0]-p[i-1][0])*j/m,p[i-1][1]+(p[i][1]-p[i-1][1])*j/m])}l.push(p.at(-1))
  const y=x=>-.66+.24*(x+54)/32,W=0xe4e6e4;l.forEach((c,i)=>{const h=y(...c);prisma(b,...c,[[h-.05,.04],[h+1.02,.035]],W,8);if(i){const a=l[i-1],g=y(...a);for(const e of [.34,.68,1.0])viga(b,[a[0],g+e,a[1]],[c[0],h+e,c[1]],e===1?.055:.035,e===1?.055:.035,W)}})}
 contenedor42(b,-40.2,509.3,0,0x2f5fa0);papelera42(b,-46,508.6)
}
