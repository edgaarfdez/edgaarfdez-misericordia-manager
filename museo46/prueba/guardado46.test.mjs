import test from 'node:test';import assert from 'node:assert/strict'
import fs from 'node:fs'
import {PUNTOS46,TOPES46} from '../montaje46.mjs'
import {texto47,HITOS47} from '../textos47.mjs'
import {PIEZAS46,PRIVADAS46,FICHAS46,sitio46} from '../colocacion46.mjs'
import {PUNTOS45,SALAS45} from '../../salto/interior/puntos45.mjs'
import {plano} from '../../salto/interior/plano45.mjs'
const b=fs.readFileSync('salto/interior/museo45.bin'),d=JSON.parse(b.subarray(4,4+b.readUInt32LE(0))),P=plano({...d,topes:[...d.topes,...TOPES46],techo:4.2})
test('Los apuntes del dibujo no entran en la partida guardada',()=>{assert.match(fs.readFileSync('vecinos35.mjs','utf8'),/startsWith\('__'\)/)})
test('Cada pieza tiene ficha con fuente y estado de aprobación',()=>{for(const p of [...PIEZAS46,...PRIVADAS46]){const f=FICHAS46[p.id];assert.ok(f?.n&&f.d&&f.t&&f.f.length,p.id);assert.match(f.e,/provisional/i,p.id)}})
test('Se llega andando desde la entrada a un punto de observación de cada pieza',()=>{for(const p of PIEZAS46){const L=PUNTOS46.filter(q=>q.op[0][1]==='observar:'+p.id);assert.ok(L.some(q=>{const r=P.ruta({x:25.76,z:-1.9,planta:0},{x:q.x,z:-q.y,planta:0});return r&&Math.hypot(r.at(-1).x-q.x,-r.at(-1).z-q.y)<q.r}),p.id)}})
test('Las piezas caben en su sala',()=>{for(const p of PIEZAS46)assert.ok(SALAS45.museo.some(s=>p.pos[0]>s.x0&&p.pos[0]<s.x1&&p.pos[1]>s.y0&&p.pos[1]<s.y1),p.id);assert.ok(PUNTOS45.museo.length>=PIEZAS46.length+4)})
test('Cada soporte del museo tiene texto y cada pieza su cartela en la sala',()=>{for(const r of d.rotulos)assert.ok(texto47(r),r.tipo+' '+r.clave);const at=new Set(d.rotulos.filter(r=>r.tipo==='atril').map(r=>r.clave));for(const p of PIEZAS46)assert.ok(at.has(p.id.replace(/^farol_./,'farol')),p.id)})
test('Lo no aprobado se identifica como provisional y lo ausente como reservado',()=>{for(const r of d.rotulos.filter(r=>r.tipo==='atril')){const t=texto47(r);assert.match(t.e,/provisional|Reservado/,r.clave);if(['san_juan','magdalena'].includes(r.clave))assert.equal(t.e,'Reservado')}for(const h of HITOS47)assert.ok(h.f,h.a)})
test('Ningún punto de observación queda dentro de un obstáculo',()=>{for(const q of PUNTOS46.filter(q=>q.id.startsWith('obs_')))assert.ok(P.libre(q.x,-q.y,0,.2)||[.3,-.3].some(e=>P.libre(q.x+e,-q.y,0,.2)||P.libre(q.x,-q.y+e,0,.2)),q.id)})
test('La colocación de una imagen con giro propio la deja mirando a la sala',()=>{const p=PIEZAS46.find(p=>p.id==='clemencia'),s=sitio46(p),c=p.propio.centro,q=s.f([c[0]-.7,c[1],c[2]+.7]);assert.ok(q[0]>p.pos[0]+.9&&Math.abs(-q[2]-p.pos[1])<.02,String(q))})
