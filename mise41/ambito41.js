// Ámbito de la reconstrucción de la orilla de la Misericordia (autorizada por Edgar el 24-12-2026).
import D from './suelo41.json'
import {dentroPoligono} from '../real/ambito40'
import PON from './poniente41.json'
const P=D.ambito,x0=-135,z1=299
const cj=P.reduce((a,[x,z])=>[Math.min(a[0],x),Math.max(a[1],x),Math.min(a[2],z),Math.max(a[3],z)],[1e9,-1e9,1e9,-1e9])
export const enMise=(x,z)=>x>cj[0]&&x<cj[1]&&z>cj[2]&&z<cj[3]&&dentroPoligono(P,x,z)
// Banda que sustituye al dibujo antiguo: el ámbito más el pie del paseo y del pretil. En el agua no hay nada que retirar.
export const viejo41=(x,z)=>x>x0&&z<z1&&(enMise(x,z)||!orilla(x,z))||x<=x0&&enPoniente(x,z)
// Avenida y paseo de poniente (D1–H1): triángulos antiguos que se sustituyen y restos que quedan fuera del ámbito
const cp=PON.ambito.reduce((a,[x,z])=>[Math.min(a[0],x),Math.max(a[1],x),Math.min(a[2],z),Math.max(a[3],z)],[1e9,-1e9,1e9,-1e9])
export const enPoniente=(x,z)=>x>cp[0]&&x<cp[1]&&z>cp[2]&&z<cp[3]&&dentroPoligono(PON.ambito,x,z)
export const antiguo41=new Set(PON.indices),restos41=PON.resto
const orilla=(x,z)=>z>235&&x<-66||z>120&&x<-63&&z>x*-1.0+30     // marisma de poniente: se conserva
function corta(p,f){const o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],u=f(a),v=f(b);if(u<=0)o.push(a);if(u*v<0){const t=u/(u-v);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return o.length>2?o:[]}
// Trozos de un triángulo antiguo que quedan fuera del ámbito
export function resto41(p,poniente=false){
 const r=[],n=corta(p,([,z])=>z1-z);if(n.length)r.push(n)
 const q=corta(p,([,z])=>z-z1);if(!q.length)return r
 const w=corta(q,([x])=>x-x0);if(w.length)r.push(w)
 const e=poniente?[]:corta(q,([x])=>x0-x);if(e.length){const c=e.reduce((s,a)=>[s[0]+a[0]/e.length,s[1]+a[1]/e.length],[0,0]);if(!viejo41(...c))r.push(e)}
 return r
}
export const toca41=p=>p.some(([x,z])=>x>x0&&z<z1)
export const CALZADA41=-.059,ACERA41=.078
// Rasante de la calzada: 13,7 cm bajo la acera; enlaza con el tablero del puente entre z=284 y z=299
export const calzada41=z=>z<284?CALZADA41:CALZADA41+(.04-CALZADA41)*Math.min(1,(z-284)/15)

export const mar41=(x,z)=>dentroPoligono(D.mar,x,z)   // franja de escollera: sin tierra ni cantil antiguos
export const tierra41=D.tierras,asiento41=D.asiento   // asiento: base gris bajo el pavimento, para que ninguna junta deje ver hierba
