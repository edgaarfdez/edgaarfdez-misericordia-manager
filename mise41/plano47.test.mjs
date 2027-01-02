import test from 'node:test';import assert from 'node:assert/strict'
import {zonas47,PARCELA47,GRADAS47,COTA_PUERTA47,xz47,uv47,grada47,fuera47} from './plano47.mjs'
import {VILLA} from '../propiedades3611.mjs'
import {PLAZA_CASA} from '../salto/coche/casa45.mjs'
const area=p=>Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2)
test('El suelo de la parcela no deja huecos ni solapes',()=>{const Z=zonas47();assert.ok(Math.abs([...Z.cesped,...Z.pavimento].reduce((s,p)=>s+area(p),0)-area(PARCELA47))<.01)})
test('El coche aparca y sale sobre pavimento, no sobre el césped',()=>{const Z=zonas47();for(const q of [[PLAZA_CASA.x,PLAZA_CASA.z],VILLA.porton,[-26.4,8]])for(const c of Z.cesped)assert.equal(fuera47([[q[0]-1,q[1]-1],[q[0]+1,q[1]-1],[q[0]+1,q[1]+1],[q[0]-1,q[1]+1]],c).dentro,null)})
test('Los escalones llegan a la puerta con peldaños iguales y cómodos',()=>{const s=-.61;let a=s,n=0;for(let v=3;v>.1;v-=.01){const y=grada47(...xz47(GRADAS47.u,v),COTA_PUERTA47,s);if(Math.abs(y-a)>1e-6){assert.ok(y-a>.1&&y-a<.2,String(y-a));n++;a=y}}assert.equal(n,GRADAS47.n);assert.ok(COTA_PUERTA47-a<.03);assert.ok(Math.abs(uv47(...VILLA.puerta)[0]-GRADAS47.u)<.1)})
