// Tablero del Ponte da Misericordia según Street View (LU-540, ago 2026) y ortofoto PNOA: calzada de 6,9 m entre bordillos altos
// de granito, aceras elevadas de 1,8 m, barandilla de fundición con balaustres torneados y faroles fernandinos por parejas.
// Bóvedas, pilas, tajamares y estribos siguen siendo los de ponte14.py (ponte0/ponte1.json). Coordenadas: s a lo largo del eje
// de la cartografía, r transversal (+ hacia el este), y sobre el tablero; anclaPuente() añade el perfil del MDT.
import {prisma} from '../real/kit40'
import {S41,F41} from '../mise41/materiales41'
import {S,eje,LARGO42,punto42,media42,andar42,CALZ} from './rasante42.mjs'
const FAROLES=[311,326,341.5,357.5,373,388,404,419.5,435,450,465.5,481].map(z=>z-eje[0][1])
const cortes=(n,extra=[])=>[...new Set([...S,...extra,...Array.from({length:n+1},(_,i)=>i*LARGO42/n)])].sort((a,b)=>a-b)
const IRON=0x243436
export function tablero42(b){
 const Q=(a,c,r0,y0,r1,y1,k,f)=>b.quad(punto42(a,r0(a),y0(a)),punto42(a,r1(a),y1(a)),punto42(c,r1(c),y1(c)),punto42(c,r0(c),y0(c)),k)
 const cte=v=>()=>v,U=cortes(120)
 for(let i=1;i<U.length;i++){
  const a=U[i-1],c=U[i],n=i%3
  Q(a,c,s=>-media42(s),cte(CALZ),media42,cte(CALZ),S41.asfalto)
  for(const g of [-1,1]){
   const R=f=>s=>g*f(s),K0=media42,K1=s=>media42(s)+.36,top=s=>andar42(s)+.035,A=andar42,q=(...p)=>g>0?Q(...p):Q(p[0],p[1],p[4],p[5],p[2],p[3],p[6])
   q(a,c,R(K0),cte(CALZ-.03),R(s=>K0(s)+.03),top,[0x7d7768,0x736e60,0x868070][n])          // cara del bordillo alto
   q(a,c,R(s=>K0(s)+.03),top,R(K1),top,[F41.granito,0xa79c88,F41.granitoG][n]);q(a,c,R(K1),top,R(K1),A,F41.granitoG)
   q(a,c,R(K1),A,R(cte(5.56)),A,S41.hidraulica);q(a,c,R(cte(5.56)),A,R(cte(5.56)),s=>A(s)+.05,F41.hormigonC);q(a,c,R(cte(5.56)),s=>A(s)+.05,R(cte(5.9)),s=>A(s)+.05,F41.hormigonC)
   q(a,c,R(cte(5.9)),s=>A(s)+.05,R(cte(5.9)),cte(-.46),F41.hormigon)
   q(a,c,R(cte(5.9)),cte(-.46),R(cte(3.6)),cte(-.46),F41.hormigon)
  }
 }
 // Testeros del bordillo en los dos extremos: un sillar de remate
 for(const s of [.1,LARGO42-.1])for(const g of [-1,1])for(const [e,h] of [[s,.34]]){const r0=media42(s)-.01,r1=r0+.42,y=andar42(s)+h,p=(u,r)=>punto42(u,g*r,y),l=(u,r)=>punto42(u,g*r,-.05),d=.2
  const T=[[e-d,r0],[e+d,r0],[e+d,r1],[e-d,r1]];b.quad(...T.map(q=>p(...q)),F41.granito);for(let i=0;i<4;i++){const A=T[i],B=T[(i+1)%4];b.quad(l(...A),p(...A),p(...B),l(...B),F41.granitoG)}}
 // Marcas: eje continuo y dos bordes (Street View)
 for(let i=1;i<U.length;i++)for(const [f,w] of [[()=>0,.06],[s=>media42(s)-.32,.055],[s=>-media42(s)+.32,.055]])Q(U[i-1],U[i],s=>f(s)-w,()=>CALZ+.012,s=>f(s)+w,()=>CALZ+.012,0xe9e6da)
}
// Barandilla y faroles: van en el lote del puente (contexto 'puente'), que registra las linternas
export function herrajes42(b,fine){
 const barra=(a,c,r,y0,y1,w,k=IRON)=>{for(const [r0,r1,Y0,Y1] of [[r-w,r+w,y1,y1],[r-w,r-w,y0,y1],[r+w,r+w,y1,y0],[r+w,r-w,y0,y0]])b.quad(punto42(a,r0,Y0+andar42(a)),punto42(a,r1,Y1+andar42(a)),punto42(c,r1,Y1+andar42(c)),punto42(c,r0,Y0+andar42(c)),k)}
 const U=cortes(60),PASO=.205,n=Math.floor((LARGO42-.5)/PASO)
 for(const g of [-1,1]){
  const r=g*5.7
  for(let i=1;i<U.length;i++){barra(U[i-1],U[i],r,.99,1.045,.034);if(fine)barra(U[i-1],U[i],r,.15,.18,.022)}
  for(let i=0;i<=n;i++){
   const s=.25+i*(LARGO42-.5)/n;if(!fine&&i%4)continue
   const [x,,z]=punto42(s,r,0),y=andar42(s),pie=i%4===0
   if(fine)prisma(b,x,z,[[y+(pie?.05:.17),pie?.03:.016],[y+.3,.017],[y+.4,.031],[y+.5,.016],[y+.6,.031],[y+.86,.021],[y+.99,.014]],IRON,3,i)
   else prisma(b,x,z,[[y+.05,.03],[y+.99,.03]],IRON,3)
   if(fine&&pie){const c=punto42(s,r,y+.05);b.block(c[0],c[1],c[2],.09,.11,.14,IRON)}
  }
  for(const s of FAROLES){
   const [x,,z]=punto42(s,g*5.36,0),y=andar42(s)
   prisma(b,x,z,[[y,.17],[y+.1,.165],[y+.16,.12],[y+.78,.1],[y+.84,.125],[y+.92,.07],[y+1.9,.055],[y+1.95,.075],[y+2,.052],[y+3.72,.042],[y+3.78,.09],[y+3.84,.05],[y+3.95,.05]],IRON,fine?8:4)
   prisma(b,x,z,[[y+3.95,.09],[y+4.42,.185]],0xffdd92,4,Math.PI/4);prisma(b,x,z,[[y+4.4,.235],[y+4.46,.24],[y+4.62,.13],[y+4.74,.075],[y+4.84,.085],[y+4.95,.015]],IRON,fine?6:4)
   if(fine)for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2,c=Math.cos(a),d=Math.sin(a),p=(R,h,w)=>[x+c*R-d*w,y+h,z+d*R+c*w];b.quad(p(.1,3.95,-.012),p(.1,3.95,.012),p(.2,4.43,.012),p(.2,4.43,-.012),IRON)}
  }
 }
}
