import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {guion,FIJAS,PORTES,BALON,VIAJE,VIAJE_FIN,velocidadBus,metrosBus,bancoCerca} from '../guion46.mjs'
import {PENDIENTES74,CLIPS46,INFANTIL} from '../reparto46.mjs'
import {tareas} from '../../mundo393/vida.mjs'
const cat=JSON.parse(fs.readFileSync('personajes/02-viveiro-humano/animaciones/catalogo.json')).clips
test('Son 74, sin repetir, y todas existen en la biblioteca con su talla',()=>{assert.equal(new Set(PENDIENTES74).size,74);for(const t in CLIPS46)for(const c of CLIPS46[t])assert.ok(cat[c]?.tallas[t],t+' '+c)})
test('Cada una tiene una acción que la usa',()=>{const u=new Set(INFANTIL);for(const f of Object.values(FIJAS))for(const k of ['entra','bucle','sale'])for(const c of f[k]??[])u.add([].concat(c)[0])
 for(const k in PORTES){u.add(k+'_parado');u.add(k+'_andar');if(k.startsWith('trono')){u.add(k+'_levantar');u.add(k+'_bajar')}}for(const b of Object.values(BALON))for(const p of b.pasos)u.add(p[0]);u.add('futbol_conducir');for(const v of VIAJE)u.add(v[1]);for(const c of ['autobus_sentado','autobus_dormido','marcha_atras','mirar_retrovisor','moto_conducir','moto_parado','bici_montar','bici_pedalear','bici_rodar','bici_parado','bici_desmontar'])u.add(c)
 assert.deepEqual(PENDIENTES74.filter(c=>!u.has(c)),[])})
test('El guion entra, repite y cierra; salir a mitad de la entrada pasa al cierre',()=>{const g=guion(FIJAS.rodillas);assert.equal(g.clip,'arrodillarse');g.paso(1,true);assert.equal(g.clip,'de_rodillas_rezando');for(let i=0;i<95;i++)g.paso(.1,false);assert.equal(g.clip,'de_rodillas');g.salir();g.paso(.1,false);assert.equal(g.clip,'levantarse_de_rodillas');g.paso(.1,true);assert.equal(g.fase,'fin')
 const h=guion(FIJAS.rodillas);h.salir();h.paso(.1,false);assert.equal(h.clip,'arrodillarse');h.paso(.1,true);assert.equal(h.clip,'levantarse_de_rodillas');const s=guion(FIJAS.sentadillas);s.salir();s.paso(.1,false);assert.equal(s.fase,'fin')})
test('Las tareas que cumplen las acciones existen',()=>{for(const f of Object.values(FIJAS))if(f.tarea)assert.ok(tareas[f.tarea])})
test('El autobús arranca parado, frena y llega parado',()=>{assert.equal(velocidadBus(0),0);assert.equal(velocidadBus(VIAJE_FIN),0);assert.ok(velocidadBus(8.5)<2&&velocidadBus(7)>7);assert.ok(metrosBus(0,VIAJE_FIN)>90)})
test('Banco más próximo',()=>{const B=[[-2.8,0,1.12,-1.04,.97,1.9],[.16,0,1.96,2.66,.97,2.76]];assert.equal(bancoCerca({x:-.6,z:1.4},B).izq,true);assert.equal(bancoCerca({x:0,z:2.2},B).izq,false);assert.equal(bancoCerca({x:0,z:9},B),null)})
