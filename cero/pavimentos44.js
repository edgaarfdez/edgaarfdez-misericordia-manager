// Pavimento enrasado (0.44): calles de plataforma única donde el viario dibujaba asfalto, arena o tiras de acera con bordillo.
// Datos: cero/fuente/pavimentos.py. El adoquín y la losa van a la cota de las aceras vecinas, sin escalón.
import D from './pavimentos44.json'
import {pega} from '../fase2/suelo42.js'
import {cota44,acera44} from './ambito44.js'
import {hundimientoSF} from './sanfrancisco44.js'
const COLOR={losa:0xb4b0a7,adoquin:0xb3afa4}
// Al pie de la escalinata de San Francisco el MDT mezcla calle, peldaños y jardín: se pasa a una superficie reglada
const sua=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
function cotaCalle(x,z){
 const y=acera44(x,z)-hundimientoSF(x,z);if(!(x>60&&x<66.5&&z>615.4&&z<623.5))return y
 const o=acera44(60,z)-hundimientoSF(60,z),e=z<617.5?3.24:3.24+(z-617.5)*.053,r=o+(e-o)*sua((x-60)/2.2);return r+(y-r)*sua((z-621)/2.5)
}
export function enrasado44(b){
 for(const {m,h,t} of D.zonas){const f=(x,z)=>[x/1000,cotaCalle(x/1000,z/1000)+h,z/1000];for(let i=0;i<t.length;i+=6)pega(b,[[t[i],t[i+1]],[t[i+2],t[i+3]],[t[i+4],t[i+5]]],f,COLOR[m])}
 // Vado corrido: el enlosado baja hasta la calzada en 1,1 m
 for(const [x,z,u,w] of D.vados){const L=Math.hypot(u-x,w-z),n=Math.ceil(L/1.2),nx=(w-z)/L*1.1,nz=-(u-x)/L*1.1
  for(let i=0;i<n;i++){const p=t=>[x+(u-x)*t,z+(w-z)*t],a=p(i/n),c=p((i+1)/n),A=(q,d)=>{const X=q[0]+nx*d,Z=q[1]+nz*d;return [X,d?cota44(X,Z)+.012:acera44(X,Z)+.012,Z]};b.quad(A(a,1),A(c,1),A(c,0),A(a,0),COLOR.losa)}}
}
