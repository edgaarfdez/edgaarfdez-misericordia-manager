// Remates del frente de la avenida que el generador de fachadas no dibuja: pináculos de la casa de cantería (x −104), barandilla de la
// azotea del bloque de hormigón (x −120) y mirador de la casa de la cafetería (x −235). Street View (oct. 2018 y ago. 2026, solo consulta)
// y fotografía de Xosema (CC BY-SA 4.0). Alturas a partir del alero del modelo; dimensiones menores aproximadas.
import {caja,prisma} from '../real/kit40'
const PIE=0x9d9484,BL=0xe4e2da,VID=0x526879,HI=0x2b2d30
export function remates42(b){
 { // casa de cantería: dos ejes extremos rematados en ático con pináculo, y antepecho entre ellos
  const A=[-97.87,518.7],B=[-110.29,519.18],L=Math.hypot(B[0]-A[0],B[1]-A[1]),t=[(B[0]-A[0])/L,(B[1]-A[1])/L],a=Math.atan2(t[1],t[0]),y=9.0,P=(u,v)=>[A[0]+t[0]*u+t[1]*v,A[1]+t[1]*u-t[0]*v],C=(u,v,h,w,H,d)=>{const [x,z]=P(u,v);caja(b,x,y+h,z,w,H,d,PIE,a)}
  C(L/2,.05,-.1,L+.3,.3,.75);C(L/2,-.05,.2,L-5,.62,.24);for(let i=0;i<9;i++)C(L/2-3+i*.75,-.05,.82,.4,.12,.34)
  for(const u of [1.35,L-1.35]){C(u,-.05,.2,2.3,.85,.5);C(u,-.05,1.05,2.5,.14,.66);C(u,-.05,1.19,1.5,.62,.44);C(u,-.05,1.81,1.7,.12,.56);C(u,-.05,1.93,.8,.35,.4);const [x,z]=P(u,-.05);prisma(b,x,z,[[y+2.28,.3],[y+2.36,.34],[y+2.46,.18],[y+2.62,.24],[y+2.8,.16],[y+2.95,.04]],PIE,8);for(const s of [-1,1]){const [m,n]=P(u+s*1,-.05);prisma(b,m,n,[[y+1.19,.16],[y+1.3,.18],[y+1.45,.1],[y+1.62,.14],[y+1.75,.03]],PIE,8)}}
 }
 { // azotea con barandilla de hierro sobre el alero
  const A=[-110.4,519.0],B=[-129.7,520.0],y=13.95,n=Math.round(19.3/.14),a=Math.atan2(B[1]-A[1],B[0]-A[0]),m=[(A[0]+B[0])/2,(A[1]+B[1])/2]
  for(const h of [.08,.96])caja(b,m[0],y+h,m[1],19.3,.045,.045,HI,a,false);for(let i=0;i<=n;i++){const x=A[0]+(B[0]-A[0])*i/n,z=A[1]+(B[1]-A[1])*i/n,g=i%14===0;caja(b,x,y-(g?.1:0),z,g?.05:.016,g?1.1:.94,g?.05:.016,HI,a,false)}
 }
 { // mirador acristalado sobre la cubierta
  const A=[-229.64,531.61],B=[-240.35,536.73],L=Math.hypot(B[0]-A[0],B[1]-A[1]),t=[(B[0]-A[0])/L,(B[1]-A[1])/L],a=Math.atan2(t[1],t[0]),P=(u,v)=>[A[0]+t[0]*u-t[1]*v,A[1]+t[1]*u+t[0]*v],u=L/2,v=2.5,W=3.5,D=2.6,y=9.0,H=2.75,[x,z]=P(u,v)
  caja(b,x,y-.6,z,W,1.45,D,BL,a);caja(b,x,y+.85,z,W-.06,H-1.15,D-.06,VID,a);caja(b,x,y+H-.35,z,W+.04,.35,D+.04,BL,a)
  const barra=(U,V,w,d)=>{const [m,n]=P(u+U,v+V);caja(b,m,y+.8,n,w,H-1.1,d,BL,a)};for(let i=0;i<=5;i++)for(const s of [-1,1])barra(-W/2+W*i/5,s*D/2,i%5?.06:.14,.08);for(let i=1;i<4;i++)for(const s of [-1,1])barra(s*W/2,-D/2+D*i/4,.08,.06)
  caja(b,x,y+1.75,z,W+.03,.06,D+.03,BL,a);caja(b,x,y+H,z,W+.7,.12,D+.7,BL,a)
  const q=(U,V,h)=>{const [m,n]=P(u+U,v+V);return [m,y+H+h,n]},w=W/2+.38,d=D/2+.38,r=.55,k=0x4c5358,E=[q(-w,-d,.12),q(w,-d,.12),q(w,d,.12),q(-w,d,.12)],R=[q(-r,0,.95),q(r,0,.95)];b.quad(E[0],E[1],R[1],R[0],k);b.quad(E[2],E[3],R[0],R[1],k);b.tri(E[1],E[2],R[1],k);b.tri(E[3],E[0],R[0],k)
 }
}
