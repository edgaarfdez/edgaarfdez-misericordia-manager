// node santamaria47/fuente/tapas47.mjs · asienta en el pavimento nuevo las tapas de rescate44/calle44.json y retira las que caerían en un peldaño o en el muro
import fs from 'node:fs'
import {cota47,enHuella47,peldano47,DATOS47 as D} from '../cota47.mjs'
const f='rescate44/calle44.json',L=JSON.parse(fs.readFileSync(f)),o=[];let mueve=0,quita=0
const muro=(x,z)=>[[D.muro.N1,D.muro.NO],[D.muro.NO,D.muro.O1],[D.muro.SO0,D.muro.SO1],[D.muro.SO1,D.muro.SO2]].some(([a,b])=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),t=Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/l/l));return Math.hypot(x-a[0]-(b[0]-a[0])*t,z-a[1]-(b[1]-a[1])*t)<.75})
for(const s of L){const [id,x,y,z,g,t]=s;if(!enHuella47(x,z)||!/^(TAPA|BARRIL|PIZARRA|EXPOSITOR|MACETA)/.test(id)){o.push(s);continue}
 if(peldano47(x,z)||muro(x,z)){quita++;console.log('retira',id,x,z);continue}
 const h=cota47(x,z),e=.4,sx=(cota47(x+e,z)-cota47(x-e,z))/2/e,sz=(cota47(x,z+e)-cota47(x,z-e))/2/e;mueve++;console.log(id,x,z,y,'→',h.toFixed(3))
 o.push([id,x,+h.toFixed(3),z,g,t,...(/^TAPA/.test(id)?[+sx.toFixed(3),+sz.toFixed(3)]:[])])}
fs.writeFileSync(f,'['+o.map(s=>JSON.stringify(s)).join(',\n')+']');console.log({mueve,quita})
