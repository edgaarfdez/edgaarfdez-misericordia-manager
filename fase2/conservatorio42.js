// Conservatorio Profesional de Música: cuatro plantas, fábrica malva con bajo granate, huecos en bandas blancas, balcones de
// balaustres, cuerpo central pareado hacia la Travesía da Mariña, cornisa con modillones y cubierta de teja a cuatro aguas con lucernario.
// Alzados sur y oeste: Street View (ago 2026). Este: fotografía de FirkinCat («Viveiro 11086», CC BY-SA 3.0, Wikimedia Commons), con los colores actuales. Norte: solo se aprecia un paño claro con pocos huecos (aproximado).
import city from '../city.json' with {type:'json'}
import {marco41,faldones,centro,bajo,viga} from '../mise41/taller41'
import {caja,prisma} from '../real/kit40'
import {F41} from '../mise41/materiales41'
import {F42} from './materiales42'
import {suelo} from '../altimetria'
const P=city.buildings.find(b=>b[0]==='172224249')[1],[NE,NO,SO,SE]=P           // orden de la huella: norte-este, norte-oeste, sur-oeste, sur-este
const MALVA=0x927f82,GRANATE=0x6e3c44,BL=0xdcd8d0,BLS=0xc9c4ba,MAD=0x42291f,VID=0x2f3b44,FE=0x22272a
export function conservatorio42(b){
 const c=centro(P),y0=Math.max(...P.map(q=>suelo(...q)))+.16,yb=bajo(P)-.3,HC=12.35
 const F={pb:0,s1:3.45,p1:3.72,p2:6.92,p3:10.1}
 // hueco con su banda blanca: jambas, dintel moldurado y paño bajo el alféizar
 const vano=(M,u,y,w,h,o={})=>{
  M.hueco({u,y:y0+y,w,h,f:.24,m:MAD,n:2,t:o.t??1,jamba:BL,cristal:VID,alf:0,...o.hueco})
  if(!o.sin){for(const s of [-1,1])M.caja(u+s*(w/2+.13),y0+y-.05,.045,.26,h+.1,.09,BL);M.caja(u,y0+y+h,.055,w+.62,.24,.11,BL);M.caja(u,y0+y+h+.24,.09,w+.78,.09,.18,BLS)}
 }
 const balcon=(M,u,y,w,vuelo=.62)=>{M.caja(u,y0+y-.2,vuelo/2,w,.2,vuelo,BL);M.caja(u,y0+y-.3,vuelo*.36,w-.24,.1,vuelo*.72,BLS)
  for(const s of [-1,1]){M.caja(u+s*(w/2-.09),y0+y,vuelo-.1,.16,.86,.16,BL);M.caja(u+s*(w/2-.07),y0+y+.74,vuelo/2,.12,.12,vuelo-.1,BL);M.caja(u+s*(w*.3),y0+y-.56,vuelo*.28,.16,.27,vuelo*.5,BL)}
  M.caja(u,y0+y,vuelo-.1,w-.1,.1,.15,BL);M.caja(u,y0+y+.74,vuelo-.1,w,.13,.19,BL);const n=Math.max(3,Math.round((w-.4)/.2));for(let i=0;i<n;i++){const [x,,z]=M.P(u-(w-.4)/2+(w-.4)*(i+.5)/n,0,vuelo-.1);prisma(b,x,z,[[y0+y+.1,.055],[y0+y+.16,.035],[y0+y+.32,.062],[y0+y+.52,.034],[y0+y+.74,.05]],BL,6)}}
 const bandas=(M,L)=>{for(const [y,h,v] of [[F.s1-.12,.2,.07],[F.s1+.2,.1,.05],[6.32,.12,.06],[6.6,.12,.06]])M.caja(L/2,y0+y,v/2,L,h,v,BL);for(const u of [.24,L-.24])M.caja(u,yb,.05,.48,y0+HC-yb,.1,BL);M.caja(L/2,yb,.06,L+.02,y0+.34-yb,.12,F41.granitoG)}
 const muro=(M,L,H,k=MALVA,kb=GRANATE)=>{M.pared(0,L,yb,y0+F.s1,kb,H.filter(h=>h.y<y0+3));M.pared(0,L,y0+F.s1,y0+HC,k,H.filter(h=>h.y>y0+3))}
 const cornisa=(M,L)=>{M.caja(L/2,y0+11.86,.05,L+.1,.3,.1,BL);M.caja(L/2,y0+HC,.2,L+.42,.16,.42,BL);M.caja(L/2,y0+HC+.16,.31,L+.64,.14,.64,BL);M.caja(L/2,y0+HC+.3,.36,L+.74,.1,.74,BLS);const n=Math.round(L/.55);for(let i=0;i<=n;i++)M.caja(L*i/n,y0+HC-.2,.17,.16,.2,.32,BL)}
 // --- Fachada sur (principal). u crece de este a oeste
 {const M=marco41(b,SE,SO,c),L=M.L,E=[L*.14,L*.315,L*.5,L*.685,L*.862],H=[],h=(u,y,w,a)=>(H.push({u,y:y0+y,w,h:a}),[u,y,w,a])
  const baj=[h(L*.095,.42,2,2.55),h(L*.225,.42,2,2.55),h(L*.355,.42,2,2.55),h(E[2],.02,1.75,2.85),h(E[3],.02,1.35,2.7),h(E[4],.02,1.6,2.7)],alt=[]
  for(const [y,a] of [[F.p1,1.78],[F.p2,1.78],[F.p3,1.4]])for(const [i,u] of E.entries())if(i===2)for(const s of [-.62,.62])alt.push([h(u+s,y+.08,.92,a),i]);else alt.push([h(u,y+.08,y===F.p3?1.05:1.2,a),i])
  muro(M,L,H);bandas(M,L);cornisa(M,L)
  // Cuerpo central: paño blanco con pilastras
  for(const s of [-1,1]){M.caja(E[2]+s*1.42,y0,.09,.42,HC,.18,BL)}for(const [y,a] of [[2.95,.6],[5.7,1.0],[8.9,1.05],[11.6,.7]])M.caja(E[2],y0+y,.05,2.5,a,.1,BL);M.caja(E[2],y0+F.p1,.05,.3,8.1,.1,BL);for(const s of [-1,1])M.caja(E[2]+s*1.16,y0+F.p1,.05,.2,8.1,.1,BL)
  for(const [q,i] of alt)i===2?M.hueco({u:q[0],y:y0+q[1],w:q[2],h:q[3],f:.24,m:MAD,n:2,t:1,jamba:BL,cristal:VID,alf:0}):vano(M,...q)
  for(const y of [F.p1,F.p2]){for(const i of [0,1,3,4])balcon(M,E[i],y,2.05);balcon(M,E[2],y,3.1,.72)}
  // Bajo: tres escaparates negros, portal de madera, puerta granate y entrada acristalada
  for(let i=0;i<3;i++){const q=baj[i];M.hueco({u:q[0],y:y0+q[1],w:q[2],h:q[3],f:.22,m:0x1c1f21,n:3,t:1,jamba:BL,cristal:0x26313a,alf:0});M.caja(q[0],y0+q[1],-.12,q[2]-.12,.95,.06,0x1c1f21)}
  M.caja(L*.225,y0+2.97,.04,L*.26+2.2,.3,.08,BL);for(const u of [L*.095-1.12,L*.16,L*.29,L*.355+1.12])M.caja(u,y0,.05,.24,3.05,.1,BL)
  M.hueco({u:E[2],y:y0+.02,w:1.75,h:2.85,f:.3,n:2,hoja:0x6a3a22,jamba:BL,plaf:[[.05,.3],[.4,.5]]});vano(M,E[3],.02,1.35,2.7,{hueco:{hoja:0x5e1f28,n:2,f:.25}});vano(M,E[4],.02,1.6,2.7,{hueco:{n:2,t:1,m:0x3a3f42,cristal:0x5b7078}})
  M.caja(E[2],y0-.16,.3,2.4,.18,.6,F41.granito);for(const u of [E[3],E[4]])M.caja(u,y0-.16,.18,2,.18,.36,F41.granito)
  M.caja(E[3]-1.5,y0+1.6,.03,.5,.36,.04,0xb9b5aa)
 }
 // --- Este y oeste: seis ejes sencillos en bandas blancas
 for(const [A,B,oeste] of [[NE,SE,0],[SO,NO,1]]){const M=marco41(b,A,B,c),L=M.L,H=[],E=Array.from({length:6},(_,i)=>L*(i+.62)/6.24),V=[]
  for(const u of E)for(const [y,w,a] of [[.55,1.05,2.05],[F.p1+.08,1.05,1.75],[F.p2+.08,1.05,1.75],[F.p3+.08,.95,1.35]]){V.push([u,y,w,a]);H.push({u,y:y0+y,w,h:a})}
  muro(M,L,H);bandas(M,L);cornisa(M,L);for(const u of E){M.caja(u,y0+5.55,.03,1.35,1.35,.06,BL);M.caja(u,y0+8.8,.03,1.35,1.3,.06,BL);M.caja(u,y0+2.7,.03,1.4,.75,.06,BL)}
  for(const q of V)vano(M,...q);for(const u of E)for(const y of [F.p1,F.p2])if(oeste||y===F.p2)balcon(M,u,y,1.75,.5);else{ // primera planta al este: balcones de hierro
   M.caja(u,y0+y-.16,.27,1.8,.18,.54,BL);for(const e of [.06,.94])M.caja(u,y0+y+e,.5,1.72,.04,.04,FE);for(const s of [-1,1])for(const e of [.06,.94])M.caja(u+s*.85,y0+y+e,.26,.04,.04,.48,FE);for(let i=0;i<=14;i++)M.caja(u-.85+1.7*i/14,y0+y+.06,.5,.022,.9,.022,FE);for(const s of [-1,1])for(let i=1;i<4;i++)M.caja(u+s*.85,y0+y+.06,.5*i/4,.022,.9,.022,FE)}
  if(!oeste){const u=E[3],w=E[2];M.caja(u,y0+.02,.02,1.3,2.62,.05,0x1c1f21);M.caja(w,y0+.02,.02,1.7,2.62,.05,0x1c1f21);for(const [x,a] of [[u,1.14],[w,1.54]])M.caja(x,y0+.12,.05,a,2.42,.02,VID);for(const x of [u,w])M.caja(x,y0+.12,.07,.05,2.42,.03,0x1c1f21);M.caja((u+w)/2,y0+2.72,.08,(Math.abs(u-w)+2),.3,.16,BL)}
 }
 // --- Norte: paño claro con bajantes y pocos huecos
 {const M=marco41(b,NO,NE,c),L=M.L,H=[],V=[];for(const u of [L*.2,L*.8])for(const y of [F.p1+.1,F.p2+.1,F.p3+.1]){V.push([u,y,1,1.3]);H.push({u,y:y0+y,w:1,h:1.3})}V.push([L*.5,.02,1.4,2.3]);H.push({u:L*.5,y:y0+.02,w:1.4,h:2.3})
  M.pared(0,L,yb,y0+HC,0xc3beb6,H);cornisa(M,L);M.caja(L/2,yb,.06,L+.02,y0+.34-yb,.12,F41.granitoG);for(const q of V)q[1]<1?M.hueco({u:q[0],y:y0+q[1],w:q[2],h:q[3],f:.2,n:2,hoja:0x6f7578,jamba:BLS}):M.hueco({u:q[0],y:y0+q[1],w:q[2],h:q[3],f:.18,m:0xdad7cf,n:2,t:0,jamba:BLS,cristal:VID});for(const u of [L*.08,L*.35,L*.65,L*.92])M.caja(u,y0,.07,.11,HC,.11,0x9a9a96)}
 const R=faldones(b,P,y0+HC+.42,3.5,{o:.72,k:F42.tejaP,k2:F42.tejaP,can:0xa85c40,sof:BL}),m=R.R.map((v,i)=>(v+R.S[i])/2)
 // Lucernario en la cumbrera
 {const [A,,B]=[R.R,0,R.S],a=Math.atan2(B[2]-A[2],B[0]-A[0]);caja(b,m[0],m[1]-.75,m[2],4.6,.8,3,0xb9beba,a,false);caja(b,m[0],m[1]+.05,m[2],4.7,.08,3.1,0xe3e6e2,a,false);for(let i=-2;i<=2;i++)caja(b,m[0]+Math.cos(a)*i*1.1,m[1]+.13,m[2]+Math.sin(a)*i*1.1,.07,.05,3.1,0x9aa09e,a,false)}
}
