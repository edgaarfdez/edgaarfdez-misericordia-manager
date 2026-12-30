// Circuito por el que circula el coche del presidente: los dos carriles de la avenida unidos por las rotondas de la Misericordia y del puerto.
// Es un anillo cerrado de sentido único por carril: a cualquier destino se llega siguiendo la marcha, sin cambios de sentido prohibidos.
import {vias35} from '../../trafico35.mjs'
const [ida,vuelta]=vias35,hip=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const TRAMOS={ida:[247,1090],vuelta:[264.5,981]}
const rumboVia=(v,s)=>{const a=v.en(s-1.7),b=v.en(s+1.7);return Math.atan2(b.x-a.x,b.z-a.z)}
/** Curva suave entre dos poses. k: tensión en metros. */
export function curva(a,b,{ka,kb,n=0}={}){
 const d=hip(a,b),A=ka??d*.42,B=kb??d*.42,p1={x:a.x+Math.sin(a.r)*A,z:a.z+Math.cos(a.r)*A},p2={x:b.x-Math.sin(b.r)*B,z:b.z-Math.cos(b.r)*B},N=n||Math.max(8,Math.ceil(d/.35)),P=[]
 for(let i=0;i<=N;i++){const t=i/N,u=1-t,c=[u*u*u,3*u*u*t,3*u*t*t,t*t*t];P.push({x:c[0]*a.x+c[1]*p1.x+c[2]*p2.x+c[3]*b.x,z:c[0]*a.z+c[1]*p1.z+c[2]*p2.z+c[3]*b.z,y:(a.y??0)+((b.y??a.y??0)-(a.y??0))*t})}
 return conRumbo(P)
}
export function conRumbo(P,atras=false){let L=0;P.forEach((p,i)=>{if(i)L+=hip(p,P[i-1]);p.s=L;const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)];p.r=Math.atan2(b.x-a.x,b.z-a.z)+(atras?Math.PI:0);p.atras=atras});return P}
/** Pose a la distancia d sobre una lista de puntos con abscisa. */
export function sobre(P,d){if(d<=0)return P[0];const f=P.at(-1);if(d>=f.s)return f;let a=0,b=P.length-1;while(b-a>1){const m=(a+b)>>1;P[m].s>d?b=m:a=m}const p=P[a],q=P[b],t=(d-p.s)/(q.s-p.s||1),dr=Math.atan2(Math.sin(q.r-p.r),Math.cos(q.r-p.r));return {x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t,z:p.z+(q.z-p.z)*t,r:p.r+dr*t,atras:p.atras,s:d}}
const pose=(v,s)=>({...v.en(s),r:rumboVia(v,s)})
// Las dos rotondas: se sale de un carril y se entra en el otro dando la vuelta a la isleta
function anillo(a,b,c){                                      // arco alrededor del centro c, en el sentido de la marcha
 const A=Math.atan2(a.z-c.z,a.x-c.x);let B=Math.atan2(b.z-c.z,b.x-c.x);while(B>A)B-=2*Math.PI;const ra=hip(a,c),rb=hip(b,c),P=[],N=Math.ceil((A-B)*ra/.4);for(let i=0;i<=N;i++){const t=i/N,e=t*t*(3-2*t),q=A+(B-A)*t,r=ra+(rb-ra)*e;P.push({x:c.x+Math.cos(q)*r,z:c.z+Math.sin(q)*r,y:a.y+(b.y-a.y)*t})}return conRumbo(P)}
const puerto=anillo(pose(ida,TRAMOS.ida[1]),pose(vuelta,TRAMOS.vuelta[0]),{x:182.6,z:566}),misericordia=curva(pose(vuelta,TRAMOS.vuelta[1]),pose(ida,TRAMOS.ida[0]),{ka:14,kb:12.5})
export const PIEZAS=[];let L=0
for(const p of [{tipo:'carril',i:0,s0:TRAMOS.ida[0],s1:TRAMOS.ida[1],n:'Ramón Canosa'},{tipo:'rotonda',P:puerto,sale:0,entra:1,n:'Rotonda del puerto'},{tipo:'carril',i:1,s0:TRAMOS.vuelta[0],s1:TRAMOS.vuelta[1],n:'Rúa da Misericordia'},{tipo:'rotonda',P:misericordia,sale:1,entra:0,n:'Rotonda de la Misericordia'}]){p.largo=p.P?p.P.at(-1).s:p.s1-p.s0;p.a=L;L+=p.largo;p.b=L;PIEZAS.push(p)}
export const LARGO=L
export const vuelta45=S=>((S%L)+L)%L
export const pieza=S=>{S=vuelta45(S);return PIEZAS.find(p=>S>=p.a&&S<p.b)??PIEZAS[0]}
export function en(S){S=vuelta45(S);const p=pieza(S);return p.P?sobre(p.P,S-p.a):pose(vias35[p.i],p.s0+S-p.a)}
/** Abscisa del circuito para un punto de un carril, o null si queda fuera del anillo. */
export const deCarril=(i,s)=>{const p=PIEZAS.find(p=>p.tipo==='carril'&&p.i===i&&s>=p.s0&&s<=p.s1);return p?p.a+s-p.s0:null}
export const avance=(de,a)=>vuelta45(a-de)
export function cerca(x,z){let m=1e9,r=0;for(let S=0;S<L;S+=2){const p=en(S),d=Math.hypot(p.x-x,p.z-z);if(d<m){m=d;r=S}}return {S:r,d:m}}
