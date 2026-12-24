import test from 'node:test'
import assert from 'node:assert/strict'
import {crearRitmo,ESCALAS} from '../grafico/ritmo.mjs'
const correr=(r,t,ms,seg)=>{const fin=t+seg*1000;while(t<fin){t+=ms;r.medir(t,ms,true)}return t}
test('La resolución adaptable baja por escalones cuando falta tiempo y se detiene en el mínimo',()=>{
 const r=crearRitmo();let t=correr(r,0,16.7,10);assert.equal(r.escala,1)
 t=correr(r,t,40,1);assert.equal(r.escala,ESCALAS[1]);t=correr(r,t,40,10);assert.equal(r.escala,ESCALAS.at(-1))
})
test('Recupera la nitidez cuando sobra tiempo y no oscila si el ascenso no se sostiene',()=>{
 const r=crearRitmo();let t=correr(r,0,40,1.1);assert.equal(r.escala,ESCALAS[1]);t=correr(r,t,16.7,6);assert.equal(r.escala,1)
 // Equipo que solo llega con un escalón menos: los intentos de subir se espacian
 let cambios=0,antes=r.escala;for(let s=0;s<240;s+=.0167){const ms=r.escala===1?34:16.7;t+=ms;r.medir(t,ms,true);if(r.escala!==antes){cambios++;antes=r.escala}}
 assert.ok(cambios<16,'cambios '+cambios)
})
test('El dibujo a demanda y las pausas no se confunden con lentitud',()=>{
 const r=crearRitmo();let t=0;for(let i=0;i<500;i++){t+=90;r.medir(t,90,false)}assert.equal(r.escala,1)
 for(let i=0;i<200;i++){t+=900;r.medir(t,900,true)}assert.equal(r.escala,1)
})
test('Un tirón aislado de carga no reduce la resolución',()=>{
 const r=crearRitmo();let t=0;for(let i=0;i<600;i++){const ms=i%12===0?150:16.7;t+=ms;r.medir(t,ms,true)}assert.equal(r.escala,1)
})
