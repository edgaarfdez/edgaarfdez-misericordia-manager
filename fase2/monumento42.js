// Monumento a Nicomedes Pastor Díaz (Praza Maior): pedestal escalonado de granito con lápida de mármol y corona de bronce, y estatua
// en levita con pluma y rollo. Fotografías CC BY-SA 4.0 de Jl FilpoC (2020) y Lmbuga (2025), Wikimedia Commons. Posición y giro: PNOA.
// Aproximado: alturas (proporción con la figura, 2,35 m) y modelado del rostro. La inscripción de la lápida no se transcribe.
import {caja,prisma} from '../real/kit40'
import {F41} from '../mise41/materiales41'
import {suelo} from '../altimetria'
const X=-39.3,Z=563.8,A=Math.atan2(.55,-.83)          // rumbo del frente
const BR=0x45433f,BR2=0x38362f,G=F41.granitoG
export function monumento42(b){
 const y0=suelo(X,Z)+.03,g=A-Math.PI/2,c=Math.cos(g),s=Math.sin(g),P=(u,v)=>[X+u*c-v*s,Z+u*s+v*c]      // v crece hacia el frente
 const C=(u,v,y,w,h,d,k)=>{const [x,z]=P(u,v);caja(b,x,y0+y,z,w,h,d,k,g)}
 // Tronco de pirámide de base cuadrada
 const T=(y,h,w0,w1,k=G)=>{const q=(w,yy)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const [x,z]=P(i*w/2,j*w/2);return [x,y0+yy,z]}),m=q(w0,y),n=q(w1,y+h);for(let i=0;i<4;i++){const j=(i+1)%4;b.quad(m[i],m[j],n[j],n[i],k)}b.quad(...n,k)}
 T(-.35,.72,3.4,3.3);T(.37,.1,3.12,2.95);T(.47,.72,2.86,2.82);T(1.19,.12,2.98,2.98);T(1.31,.07,2.98,2.6)
 T(1.38,.26,2.14,2.06);T(1.64,.24,1.94,1.86);T(1.88,.22,1.76,1.7);T(2.1,.12,1.66,1.54)
 T(2.22,1.42,1.48,1.42);T(3.64,.1,1.5,1.6);T(3.74,.1,1.68,1.84);T(3.84,.13,1.9,1.9);T(3.97,.1,1.9,1.5)
 T(4.07,.24,1.46,1.4);T(4.31,.22,1.28,1.24);T(4.53,.34,1.16,1.08);T(4.87,.15,.98,.98,BR)
 // Lápidas de mármol en los cuatro frentes; corona vegetal y escudo de bronce al frente
 for(const [u,v,w,d] of [[0,.735,1.02,.07],[0,-.735,1.02,.07],[.735,0,.07,1.02],[-.735,0,.07,1.02]]){C(u,v,2.36,w,1.02,d,0xd9cfbc);C(u*1.02,v*1.02,2.43,w>.5?w-.14:.07,.88,d>.5?d-.14:.07,0xcdc2ac)}
 {const [x,z]=P(0,1.0);for(let i=0;i<18;i++){const t=i*2.399,r=.09+.2*(i/18),[m,n]=P(r*Math.cos(t),1+.05*Math.sin(i*3)),h=1.78+r*Math.sin(t);caja(b,m,y0+h,n,.12,.07,.07,i%2?BR:BR2,g+t,false)}prisma(b,x,z,[[y0+1.62,.05],[y0+1.95,.1],[y0+2.05,.02]],BR2,6)}
 C(0,.77,3.42,.3,.42,.06,BR);C(0,.79,3.5,.18,.26,.05,BR2)
 // Figura. Tubo de sección elíptica entre puntos [u,v,y,ru,rv]
 const B0=5.02,tubo=(L,k=BR,n=10)=>{for(let i=1;i<L.length;i++){const a=L[i-1],e=L[i],d=[e[0]-a[0],e[1]-a[1],e[2]-a[2]],l=Math.hypot(...d)||1,t=d.map(q=>q/l),vert=Math.abs(t[2])>.75
   const U=vert?[1,0,0]:(()=>{const m=Math.hypot(t[0],t[1]);return [-t[1]/m,t[0]/m,0]})(),W=[t[1]*U[2]-t[2]*U[1],t[2]*U[0]-t[0]*U[2],t[0]*U[1]-t[1]*U[0]]
   const p=(q,j)=>{const o=j*2*Math.PI/n,x=Math.cos(o)*q[3],z=Math.sin(o)*q[4],u=q[0]+U[0]*x+W[0]*z,v=q[1]+U[1]*x+W[1]*z,h=q[2]+U[2]*x+W[2]*z,[m,r]=P(u,v);return [m,y0+B0+h,r]}
   for(let j=0;j<n;j++)b.quad(p(a,j),p(a,j+1),p(e,j+1),p(e,j),k);if(i===L.length-1)for(let j=1;j<n-1;j++)b.tri(p(e,0),p(e,j),p(e,j+1),k);if(i===1)for(let j=1;j<n-1;j++)b.tri(p(a,0),p(a,j+1),p(a,j),k)}}
 // u negativo: a la izquierda de quien mira la estatua (su brazo derecho, con la pluma)
 for(const [u,v,f] of [[-.15,-.04,-.05],[.17,.08,.08]]){tubo([[u,v,.05,.095,.11],[u*.95,v-.01,.3,.088,.1],[u*.85,v*.6,.55,.105,.115],[u*.7,0,.95,.13,.14]]);tubo([[u+f*.2,v-.1,.055,.07,.055],[u+f,v+.1,.06,.075,.06],[u+f*1.4,v+.24,.04,.055,.035]],BR2,8)}
 tubo([[0,-.02,.66,.34,.24],[0,-.02,.95,.29,.21],[0,0,1.22,.235,.165],[0,.01,1.45,.25,.17],[0,0,1.72,.275,.17],[0,-.01,1.84,.2,.13],[0,-.01,1.9,.1,.09]],BR,14)      // levita
 C(0,.205,.7+B0,.1,.5,.03,BR2);C(0,.16,1.22+B0,.05,.42,.04,BR2);for(const m of [-1,1])tubo([[m*.03,.17,1.42,.03,.02],[m*.09,.165,1.66,.055,.02],[m*.07,.1,1.82,.04,.02]],BR2,6)       // abertura, botonadura y solapas
 tubo([[0,.02,1.86,.085,.08],[0,.03,1.95,.075,.075]],BR2);tubo([[0,.035,1.93,.06,.07],[0,.05,2.0,.09,.105],[0,.045,2.1,.105,.12],[0,.03,2.2,.105,.125],[0,.01,2.28,.075,.09],[0,0,2.31,.02,.03]])          // cuello y cabeza
 tubo([[0,.14,1.97,.03,.025],[0,.15,2.02,.045,.03],[0,.155,2.06,.05,.02]],BR2,6);tubo([[0,-.03,2.08,.12,.11],[0,-.03,2.2,.125,.12],[0,-.01,2.3,.09,.1],[0,0,2.335,.03,.04]],BR2)       // barba y cabello
 tubo([[-.27,0,1.74,.085,.09],[-.37,.02,1.45,.075,.085],[-.45,.1,1.2,.065,.07],[-.53,.2,1.02,.055,.055],[-.57,.25,.96,.045,.05]]);tubo([[-.55,.24,.9,.012,.012],[-.68,.3,1.05,.03,.01],[-.82,.36,1.2,.035,.01],[-.9,.4,1.27,.008,.008]],BR2,6)            // brazo y pluma
 tubo([[.27,0,1.74,.085,.09],[.39,.0,1.48,.075,.085],[.42,.1,1.28,.07,.075],[.3,.24,1.29,.055,.055],[.2,.27,1.31,.045,.045]]);tubo([[.32,.3,1.12,.045,.045],[.12,.28,1.48,.045,.045]],BR2,8)                          // brazo y rollo
}
