// Tramo capilla – puente – Porta de Carlos V (0.45). Detalles que faltaban, según Street View (ago 2026, solo consulta).
import {datos41 as D} from '../mise41/suelo41.js'
import {suelo} from '../altimetria.js'
import {ACERA41} from '../mise41/ambito41.js'
const ROJO=0xa9695a,ROJO2=0x9c5f52
/** Cenefa escalonada de baldosa roja del paseo, paralela al bordillo a 1,5 m. Certeza A en dibujo y lado; B en el paso (±10 cm). */
export function cenefa45(b){
 const c=D.bordillos[3].slice(1),P=[];for(let i=0;i<c.length;i+=3){const x=c[i]/1000,z=c[i+1]/1000;if(x>-56&&x<-40&&z>271&&z<300)P.push([x,z])}
 const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]))
 const en=(s,d)=>{let i=1;while(i<S.length-1&&S[i]<s)i++;const t=(s-S[i-1])/(S[i]-S[i-1]||1),[x,z]=P[i-1],[u,w]=P[i],l=Math.hypot(u-x,w-z)||1;let n=[-(w-z)/l,(u-x)/l];const X=x+(u-x)*t,Z=z+(w-z)*t;if((-44-X)*n[0]+(292-Z)*n[1]<0)n=[-n[0],-n[1]];const q=[X+n[0]*d,Z+n[1]*d];return [q[0],suelo(...q)+ACERA41+.014,q[1]]}
 const T=.42;for(let s=.5,i=0;s+T<S.at(-1);s+=T,i++){const e=[0,1,2,1][i%4]*T*.75;for(const j of [0,1]){const d=1.45+e+j*T,q=[en(s,d),en(s+T-.012,d),en(s+T-.012,d+T-.012),en(s,d+T-.012)],r=(q[1][2]-q[0][2])*(q[2][0]-q[0][0])-(q[1][0]-q[0][0])*(q[2][2]-q[0][2])>0;b.quad(...(r?q:q.reverse()),(i+j)%3?ROJO:ROJO2)}}
}
