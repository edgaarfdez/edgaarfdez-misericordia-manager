import {test} from 'node:test'
import assert from 'node:assert/strict'
import {tratar} from './social.mjs'
import {iniciar} from './vida.mjs'
import {iniciales} from '../necesidades3611.mjs'
test('Recuerdo bilateral, límites de repetición, amistad e invitación',()=>{
 let u={nombre:'Alex',id:0,relaciones:{},historial:[],necesidades:iniciales()},n={...structuredClone(u),nombre:'Xoán',id:4,edad:36,fase:'viaje'}
 iniciar(u);assert.match(tratar(u,n,'invitar',0),/conozcamos/)
 tratar(u,n,'presentar',1);tratar(u,n,'hablar',2);tratar(u,n,'saludar',3)
 const puntos=u.relaciones[4].valor;tratar(u,n,'saludar',4);assert.equal(u.relaciones[4].valor,puntos)
 assert.match(tratar(u,n,'invitar',5),/Amistad/);assert.equal(u.mundo.actividad.persona,4)
 ;[u,n]=JSON.parse(JSON.stringify([u,n]));assert.match(tratar(u,n,'saludar',20),/volver/);assert.equal(u.relaciones[4].valor,n.relaciones[0].valor)
})
