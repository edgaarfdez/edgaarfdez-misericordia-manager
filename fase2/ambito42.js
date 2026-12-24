// Ámbito de Viveiro Real, fase II: puente, Noriega Varela, conservatorio, avenida de Galicia y aparcamiento de la ría.
import D from './suelo42.json'
import {dentroPoligono} from '../real/ambito40'
import {suelo} from '../altimetria'
const P=D.ambito,c=P.reduce((a,[x,z])=>[Math.min(a[0],x),Math.max(a[1],x),Math.min(a[2],z),Math.max(a[3],z)],[1e9,-1e9,1e9,-1e9])
export const enFase2=(x,z)=>x>c[0]&&x<c[1]&&z>c[2]&&z<c[3]&&dentroPoligono(P,x,z)
// Triángulos del viario anterior que se sustituyen y restos que quedan fuera del ámbito (fase2/fuente/suelo.py)
export const antiguo42=new Set(D.indices),restos42=D.resto
// El MDT cae hacia el agua en los últimos metros: junto al muelle la rasante se lee 5,8 m tierra adentro.
const FR=5.8,tramos=D.borde.flatMap(l=>l.slice(1).map((b,i)=>[l[i],b])).map(([a,b])=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);return {a,b,L,t:[(b[0]-a[0])/L,(b[1]-a[1])/L]}})
export function suelo42(x,z){
 let m=FR,q=null
 for(const s of tramos){const u=x-s.a[0],w=z-s.a[1],k=Math.max(0,Math.min(s.L,u*s.t[0]+w*s.t[1])),px=s.a[0]+s.t[0]*k,pz=s.a[1]+s.t[1]*k,d=Math.hypot(x-px,z-pz);if(d<m){m=d;q=[px,pz,s]}}
 if(!q)return suelo(x,z)
 let nx=x-q[0],nz=z-q[1];const l=Math.hypot(nx,nz)
 if(l<.05){nx=-q[2].t[1];nz=q[2].t[0];if(!enFase2(q[0]+nx,q[1]+nz)){nx=-nx;nz=-nz}}else{nx/=l;nz/=l;if(!enFase2(q[0]+nx*1.2,q[1]+nz*1.2)&&enFase2(q[0]-nx*1.2,q[1]-nz*1.2)){nx=-nx;nz=-nz}}
 return Math.max(suelo(x,z),suelo(q[0]+nx*FR,q[1]+nz*FR))
}
// Acuerdo con el tablero del puente: la misma rampa de 10 m que ya usa la circulación (viarioP0.point)
export const rampa42=(x,z)=>x>-72?.12*Math.max(0,1-Math.max(0,z-491)/10):0
export const CALZADA42=-.059,ACERA42=.078
export const cota42=(x,z,mm=78)=>suelo42(x,z)+mm/1000+rampa42(x,z)
