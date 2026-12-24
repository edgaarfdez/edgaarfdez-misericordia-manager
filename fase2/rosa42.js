// Rosa de los vientos del paseo, entre el quiosco y el pabellón. Trazado: ortofoto PNOA (centro, radios, rectángulos laterales,
// bancos y farolas) y Street View (oct. 2018, solo consulta: materiales, letras N y O, estrella de cuarcita roja y pizarra).
// Aproximado: el despiece exacto de las losas de cada anillo. El norte del dibujo es el geográfico (rumbo del juego: +x = 21°).
import {caja,plano} from '../real/kit40'
import {Y} from './taller42'
import {F42} from './materiales42'
import {registrarFarola} from '../fachadas35'
const C=[-123.7,496.1],R=Math.PI/180,rnd=i=>{const v=Math.sin(i*127.1+3.7)*43758.5;return v-Math.floor(v)}
const dir=h=>[Math.cos((h-21)*R),Math.cos((h-111)*R)]   // rumbo geográfico → ejes del juego
const P=(h,r)=>{const [x,z]=dir(h);return [C[0]+x*r,C[1]+z*r]}
const MARMOL=[F42.marmolA,F42.marmolB,F42.marmolC],PIZ=[F42.lajaA,F42.lajaB],ACERO=F42.inox
export const BANCOS_ROSA=[[-135.9,489.9],[-111.4,490.5],[-136.4,501.8],[-111.9,502.4]],FAROLAS_ROSA=[[-140.4,491.1],[-130.8,491.1],[-113.7,491.2],[-104.7,491.3]]
export function rosa42(b){
 const p=(v,e,k)=>plano(b,v,(x,z)=>Y(x,z)+e,k),E=.013
 const linea=(q,r,w,e,k)=>{const l=Math.hypot(r[0]-q[0],r[1]-q[1]),n=[-(r[1]-q[1])/l*w/2,(r[0]-q[0])/l*w/2];p([[q[0]+n[0],q[1]+n[1]],[r[0]+n[0],r[1]+n[1]],[r[0]-n[0],r[1]-n[1]],[q[0]-n[0],q[1]-n[1]]],e,k)}
 // Anillo de n losas; color(rumbo medio, i)
 const anillo=(r0,r1,n,col,g=0,e=E)=>{for(let i=0;i<n;i++){const a=(i+g)*360/n,c=(i+1+g)*360/n,m=n<40?2:1,t=j=>a+(c-a)*j/m;for(let j=0;j<m;j++)p([P(t(j),r0),P(t(j),r1),P(t(j+1),r1),P(t(j+1),r0)],e,col((a+c)/2%360,i))}}
 const mar=(s)=>(h,i)=>MARMOL[Math.floor(rnd(i*3+s)*3)],piz=s=>(h,i)=>PIZ[Math.floor(rnd(i*7+s)*2)]
 // Campo de mármol, estrella y botón central
 anillo(0,1.25,16,mar(1));anillo(1.25,2.1,24,mar(2),.4);anillo(2.1,2.92,32,mar(3))
 for(let q=0;q<4;q++){                                          // puntas intercardinales de pizarra, por debajo de las cardinales
  const h=q*90+45;for(const s of [-1,1])p([P(h,2.02),P(h+s*28,1.02),P(h,.5)],E+.005,PIZ[s>0?0:1]);for(const s of [-1,1])linea(P(h,2.02),P(h+s*28,1.02),.018,E+.009,ACERO)
 }
 for(let q=0;q<4;q++){const h=q*90;for(const s of [-1,1])p([P(h,2.92),P(h+s*38,.62),C],E+.012,s>0?F42.cuarcitaA:F42.cuarcitaB);for(const s of [-1,1])linea(P(h,2.92),P(h+s*38,.62),.016,E+.016,ACERO)}
 for(let i=0;i<24;i++)if(i%6)linea(P(i*15,.5),P(i*15+15,.5),.016,E+.017,ACERO)
 anillo(2.92,3.09,48,(h,i)=>i%2?F42.cuarcitaA:F42.cuarcitaB)
 // Anillos exteriores: mármol y pizarra alternan por arcos, según la ortofoto (ángulo θ del juego: 0 = +x, 90 = +z)
 const arco=(h,L)=>{const t=((h-21)%360+360)%360;return L.some(([a,c])=>t>=a&&t<=c)}
 anillo(3.09,4.0,44,(h,i)=>arco(h,[[8,18],[38,66],[100,118],[172,186],[214,232]])?piz(1)(h,i):mar(5)(h,i))
 anillo(4.0,4.85,52,(h,i)=>arco(h,[[338,360],[0,33],[44,72],[150,166],[184,214],[226,240]])?mar(7)(h,i):piz(4)(h,i),.3)
 anillo(4.85,5.6,60,piz(9));anillo(5.6,6.4,72,(h,i)=>i%2?F42.adoquinA:F42.adoquinB)
 for(const h of [0,45,90,135,180,225,270,315])linea(P(h,3.1),P(h,h%90?3.98:4.84),.05,E+.005,ACERO)
 // Letras de acero, legibles desde el centro: N, E, S, O
 const LET={N:[[-.16,-.2,-.16,.2],[-.16,.2,.16,-.2],[.16,-.2,.16,.2]],E:[[-.14,-.2,-.14,.2],[-.14,.2,.16,.2],[-.14,0,.1,0],[-.14,-.2,.16,-.2]],S:[[.15,.2,-.15,.2],[-.15,.2,-.15,0],[-.15,0,.15,0],[.15,0,.15,-.2],[.15,-.2,-.15,-.2]],O:[...Array(12)].map((_,i)=>[.16*Math.cos(i*30*R),.21*Math.sin(i*30*R),.16*Math.cos((i+1)*30*R),.21*Math.sin((i+1)*30*R)])}
 for(const [l,h] of [['N',0],['E',90],['S',180],['O',270]]){const f=dir(h),d=dir(h+90),o=P(h,5.22),q=(u,v)=>[o[0]+d[0]*(u-.42)+f[0]*v,o[1]+d[1]*(u-.42)+f[1]*v];for(const [a,c,g,i] of LET[l])linea(q(a,c),q(g,i),.075,E+.005,ACERO)}
 // Rectángulos laterales: cinta de losa gris y calle central de adoquín
 const tira=(x0,z0,x1,z1,k)=>{const nx=Math.max(1,Math.ceil((x1-x0)/1.6)),nz=Math.max(1,Math.ceil((z1-z0)/1.6));for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const u=x0+(x1-x0)*i/nx,w=x0+(x1-x0)*(i+1)/nx,v=z0+(z1-z0)*j/nz,t=z0+(z1-z0)*(j+1)/nz;p([[u,v],[w,v],[w,t],[u,t]],E-.004,k(i,j))}}
 const gris=()=>F42.lajaB,ad=i=>i%2?F42.adoquinA:F42.adoquinB
 for(const [x0,x1,z0,z1,s] of [[-142.3,-129.2,492.3,499.2,-1],[-118.2,-105.7,492.8,499.9,1]]){
  const c=s<0?[x0,x0+.55]:[x1-.55,x1],zc=(z0+z1)/2;tira(...[c[0],z0,c[1],z1],gris)
  const f=s<0?[c[1],x1-.2]:[x0+.2,c[0]];tira(f[0],z0,f[1],z0+.4,gris);tira(f[0],z1-.4,f[1],z1,gris);tira(s<0?-140.6:-117.2,zc-.5,s<0?-130.2:-107.2,zc+.55,ad)
 }
 for(let i=0;i<20;i++)p([[-125,484],...[0,1].map(j=>[-125+1.35*Math.cos((i+1-j)*18*R),484+1.35*Math.sin((i+1-j)*18*R)])],E,F42.ocre)   // círculo ocre del pavimento
}
export function rosaMuebles42(b){
 for(const [x,z] of BANCOS_ROSA){const y=Y(x,z);caja(b,x+.5,y-.05,z,3.05,.3,.72,0xb5b2a9,0);for(let i=0;i<6;i++)caja(b,x,y+.29,z-.31+i*.124,2.02,.15,.105,i%2?0x55402f:0x5e4735,0);caja(b,x,y+.25,z,1.9,.05,.6,0x34383a,0)}
 for(const [x,z] of FAROLAS_ROSA){const y=Y(x,z),G=0x9aa0a2;caja(b,x,y-.05,z,.3,.07,.3,0x6d7274,0);caja(b,x,y,z,.13,6.1,.13,G,0);caja(b,x,y+6,z+.85,.12,.11,1.75,G,0,false);caja(b,x,y+5.95,z+1.25,.16,.06,.75,0xffe6bc,0,false);registrarFarola(x,y+4.6,z+1.2)}
}
