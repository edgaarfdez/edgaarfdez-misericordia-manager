// Pavimento enrasado (0.44): calles de losa donde el viario dibujaba tiras de acera con bordillo que no existen.
import {suelo} from '../altimetria.js'
import {pega} from '../fase2/suelo42.js'
import {recorta44} from './ambito44.js'
import {hundimientoSF} from './sanfrancisco44.js'
const LOSA=0xb4b0a7
// [polígono, espesor sobre el terreno, color]
export const ENRASADO=[
 // Avenida de Cervantes ante la escalinata de San Francisco: granito de fachada a tapia (Street View, ago 2026)
 [[[58.4,596.3],[60.6,596.3],[61.75,598.2],[62.7,603],[62.75,602.75],[60.5,604.15],[61.05,608.2],[61.25,613.5],[61.4,615.6],[65.1,615.75],[65.3,619.8],[66.2,620.3],[65.4,622.6],[60.6,622.6],[59.7,612]],.19,LOSA]]
export function enrasado44(b){
 for(const [p,h,k] of ENRASADO){const xs=p.map(a=>a[0]),zs=p.map(a=>a[1]),q=2.5,f=(x,z)=>[x/1000,suelo(x/1000,z/1000)-hundimientoSF(x/1000,z/1000)+h,z/1000]
  for(let x=Math.floor(Math.min(...xs)/q)*q;x<Math.max(...xs);x+=q)for(let z=Math.floor(Math.min(...zs)/q)*q;z<Math.max(...zs);z+=q){const r=recorta44(p,x,x+q,z,z+q);for(let i=2;i<r.length;i++)pega(b,[r[0],r[i-1],r[i]].map(a=>a.map(v=>v*1000)),f,k)}}
}
