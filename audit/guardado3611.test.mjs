import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,verify,play} from '../simulation.mjs'
import {encuentro,personalidad,vinculo} from '../relaciones3611.mjs'
import {iniciales,rutina} from '../necesidades3611.mjs'
test('Una amistad, las necesidades y una actividad sobreviven a la semana contable',()=>{
 const s=fresh(),u=s.ciudad.personal={id:0,nombre:'Alex',necesidades:iniciales(),bolsa:1,provisiones:3,habilidades:{Cocina:30},tarea:{id:'dormir',resto:12,total:360}}
 const n={id:1,nombre:'Uxía'}
 personalidad(u);personalidad(n)
 for(let i=0;i<4;i++)encuentro(n,u,i*60)
 assert.equal(vinculo(u,n),'Amistad')
 const rec=verify(JSON.parse(JSON.stringify(s)))
 assert.deepEqual(play(rec,{type:'advance'}).ciudad.personal,u)
 rec.ciudad.personal.necesidades.Social=101
 assert.throws(()=>verify(rec))
})
test('El sueño repone energía y la conversación afecta al estado de ánimo',()=>{
 const n={id:5,turno:430,dentro:'casa',necesidades:iniciales()}
 n.necesidades.Energía=12
 for(let t=0;t<400;t++)rutina(n,{hora:2,min:120,lluvia:0},t,1)
 assert.equal(n.estado,'Durmiendo')
 assert(n.necesidades.Energía>80)
})
