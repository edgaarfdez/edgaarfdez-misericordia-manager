import test from 'node:test';import assert from 'node:assert/strict'
import fs from 'node:fs'
import {rotulo46,PUNTOS46,TOPES46} from '../montaje46.mjs'
import {PIEZAS46,PRIVADAS46,FICHAS46,sitio46} from '../colocacion46.mjs'
import {PUNTOS45,SALAS45} from '../../salto/interior/puntos45.mjs'
import {plano} from '../../salto/interior/plano45.mjs'
const b=fs.readFileSync('salto/interior/museo45.bin'),d=JSON.parse(b.subarray(4,4+b.readUInt32LE(0))),P=plano({...d,topes:[...d.topes,...TOPES46],techo:4.2})
test('Los apuntes del dibujo no entran en la partida guardada',()=>{assert.match(fs.readFileSync('vecinos35.mjs','utf8'),/startsWith\('__'\)/)})
test('Cada pieza tiene ficha con fuente y estado de aprobación',()=>{for(const p of [...PIEZAS46,...PRIVADAS46]){const f=FICHAS46[p.id];assert.ok(f?.n&&f.d&&f.t&&f.f.length,p.id);assert.match(f.e,/provisional/i,p.id)}})
test('Se llega andando desde la entrada a un punto de observación de cada pieza',()=>{for(const p of PIEZAS46){const L=PUNTOS46.filter(q=>q.op[0][1]==='observar:'+p.id);assert.ok(L.some(q=>{const r=P.ruta({x:25.76,z:-1.9,planta:0},{x:q.x,z:-q.y,planta:0});return r&&Math.hypot(r.at(-1).x-q.x,-r.at(-1).z-q.y)<q.r}),p.id)}})
test('Las piezas caben en su sala',()=>{for(const p of PIEZAS46)assert.ok(SALAS45.museo.some(s=>p.pos[0]>s.x0&&p.pos[0]<s.x1&&p.pos[1]>s.y0&&p.pos[1]<s.y1),p.id);assert.ok(PUNTOS45.museo.length>=PIEZAS46.length+4)})
test('Los rótulos de reserva solo quedan donde no hay pieza',()=>{const r=d.rotulos.map(rotulo46);assert.equal(r.find(q=>q.x===12.83&&q.y===9.2).texto,'Trono del Santísimo Ecce-Homo');assert.ok(!r.some(q=>/pendiente de la Cofradía/.test(q.sub??'')))})
test('La colocación de una imagen con giro propio la deja mirando a la sala',()=>{const p=PIEZAS46.find(p=>p.id==='clemencia'),s=sitio46(p),c=p.propio.centro,q=s.f([c[0]-.7,c[1],c[2]+.7]);assert.ok(q[0]>p.pos[0]+.9&&Math.abs(-q[2]-p.pos[1])<.02,String(q))})
