import {suelo} from '../../audit/escena29.mjs'
import {perfilSF,medianaSF,mundoSF,hundidoSF,caminoSF,pisadaSF,barreraSF} from '../../accesoSF.mjs'
const p=perfilSF(medianaSF(suelo),(u,v)=>suelo(...mundoSF(u,v)));console.log(p.y,p.rellano,p.tramos.map(t=>[t.id,t.y0.toFixed(2),t.y1.toFixed(2),t.rise.toFixed(3)].join(' ')))
const h=hundidoSF(suelo,p);for(const z of [598,602,604,606,608,610,612,614,616,618])console.log(z,[59,60,61,62,63,64,66,68,70,75,80,83].map(x=>h(x,z).toFixed(2)).join(' '))
for(const [x,z,y] of caminoSF(p))if(barreraSF(p,x,z)||y&&Math.abs((pisadaSF(p,x,z)??-9)-y)>.2)console.log('!',x,z,y,pisadaSF(p,x,z),barreraSF(p,x,z))
