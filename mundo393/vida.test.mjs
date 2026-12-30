import {test} from 'node:test'
import assert from 'node:assert/strict'
import {iniciar,empezar,pasoVida,ritmo,usar} from './vida.mjs'
import {iniciales} from '../necesidades3611.mjs'
export function jugador(){const u={necesidades:iniciales(),historial:[],habilidades:{Organización:0,Cocina:0},provisiones:1,relaciones:{}};iniciar(u);return u}
test('Sed, cansancio, bebida e inventario limitado',()=>{
 const u=jugador();pasoVida(u,700,700);assert.equal(ritmo(u),1);assert.equal(u.animo,'Sediento')
 assert.ok(usar(u,'Agua'));assert.equal(ritmo(u),1);assert.ok(usar(u,'Agua'));assert.equal(usar(u,'Agua'),false)
})
test('Cama, cocina y jornada pagada una sola vez tras reanudar',()=>{
 let u=jugador();u.necesidades.Energía=8;assert.equal(empezar(u,'turno'),'');u.mundo.actividad=null;assert.equal(empezar(u,'dormir'),'')
 pasoVida(u,90,90);assert.equal(u.necesidades.Energía,80)
 empezar(u,'cocina');pasoVida(u,6,96);assert.equal(u.provisiones,0);assert.equal(u.mundo.bolsa.Bocadillo,2)
 empezar(u,'turno');pasoVida(u,10,106);u=JSON.parse(JSON.stringify(u));pasoVida(u,20,126);pasoVida(u,1,127)
 assert.equal(u.mundo.dinero,9950)
})
