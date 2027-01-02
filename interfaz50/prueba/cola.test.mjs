// node --test interfaz50/prueba/cola.test.mjs · cola de acciones: orden, requisitos, control manual, cierres y datos guardados
import test from 'node:test';import assert from 'node:assert/strict'
import {crearCola,sanear,MAXIMO} from '../cola.mjs';import {SITIOS,tareas} from '../tareas50.mjs'
import {verify,fresh} from '../../simulation.mjs';import {iniciales} from '../../necesidades3611.mjs';import {iniciar} from '../../mundo393/vida.mjs'
// Mundo de mentira: una calle con sitios; cada paso acerca al destino
function mundo(o={}){
 const m={pos:'calle',casa:false,ruta:null,faltan:0,tarea:null,t:0,pieza:false,manualidad:false,dentroId:null,cerrados:{},diario:[],...o}
 const nombre=d=>d.l??d.n??'coche'
 return {m,listo:()=>true,aPie(){m.pieza=true;m.diario.push('a pie')},pie:()=>m.pieza,reloj:()=>m.t,manual:()=>m.manualidad,
  ocupado:()=>!!m.tarea,haciendo:a=>m.tarea===a,enCasa:()=>m.casa,andando:()=>m.faltan>0,
  cerca:d=>!m.casa&&m.pos===nombre(d),
  ir(d){if(m.sinRuta)return 'sin ruta';m.ruta=nombre(d);m.faltan=3;m.diario.push('ir '+m.ruta);return ''},
  puerta(si){m.casa=si;m.pos=si?'dentro':'casa';m.diario.push(si?'entra':'sale')},salir(){this.puerta(false)},
  entrar(l){m.diario.push('abre '+l);if(l==='casa')m.casa=true;else m.dentroId=l},dentroDe:l=>m.dentroId===l,dentro(q){m.diario.push(q.luego);return m.fallo??''},abriendo:()=>false,
  elige:L=>L.find(l=>!m.cerrados[l]),cerrado:l=>m.cerrados[l]??'',
  empezar(a){if(m.noEmpieza)return m.noEmpieza;m.tarea=a;m.diario.push(a);return ''},
  persona:id=>m.gente?.[id]??null,tratar:(id,a)=>(m.diario.push(a+' '+id),'¡Hola!'),
  alVolante:()=>!!m.volante,cocheListo:()=>!m.circula,subir(){m.volante=true;m.diario.push('sube')},
  para(q){m.diario.push('para '+q.r);m.faltan=0;m.tarea=null},
  pasa(){m.t++;if(m.faltan&&!--m.faltan)m.pos=m.ruta}}
}
const arma=(w,avisos=[])=>{const c=crearCola({datos:{n:0,L:[]},mundo:w,aviso:(...a)=>avisos.push(a)});c.avisos=avisos;c.corre=n=>{for(let i=0;i<n;i++){c.paso();w.pasa()}};return c}
test('Una actividad de casa incluye el camino, la puerta y la actividad',()=>{
 const w=mundo(),c=arma(w);assert.equal(c.poner({t:'tarea',a:'dormir',r:'Dormir'}),'');c.corre(8)
 assert.deepEqual(w.m.diario,['ir casa','entra','dormir']);assert.equal(c.actual.f,'hace');w.m.tarea=null;c.paso();assert.equal(c.L.length,0)
})
test('Las acciones se hacen en orden y sale de casa para lo que es de calle',()=>{
 const w=mundo({casa:true,pos:'dentro'}),c=arma(w);c.poner({t:'tarea',a:'comer',r:'Comer'});c.poner({t:'tarea',a:'deporte',r:'Ejercicio'});c.corre(2);w.m.tarea=null;c.corre(8)
 assert.deepEqual(w.m.diario,['comer','sale','ir jardin','deporte'])
})
test('Espera a que termine lo que el protagonista ya estaba haciendo',()=>{
 const w=mundo({tarea:'plaza'}),c=arma(w);c.poner({t:'ir',l:'museo',r:'Museo'});c.corre(5);assert.deepEqual(w.m.diario,[]);w.m.tarea=null;c.corre(6);assert.equal(c.L.length,0);assert.equal(c.avisos[0][1],'llegada')
})
test('Elige otra iglesia si la primera está cerrada y avisa si lo están todas',()=>{
 const w=mundo({cerrados:{cap:'Cerrado'}}),c=arma(w);c.poner({t:'tarea',a:'culto',r:'Oración'});c.corre(5);assert.deepEqual(w.m.diario,['ir sm','culto'])
 const z=mundo({cerrados:{cap:'x',sm:'x',sf:'x'}}),e=arma(z);e.poner({t:'tarea',a:'culto',r:'Oración'});e.corre(2);assert.equal(e.L.length,0);assert.equal(e.avisos[0][1],'error')
})
test('Un destino inalcanzable se descarta con su motivo y sigue la cola',()=>{
 const w=mundo({sinRuta:true}),c=arma(w);c.poner({t:'ir',n:'x',r:'Allí'});c.poner({t:'tarea',a:'merienda',r:'Merienda'});c.corre(3);assert.match(c.avisos[0][0],/Allí: sin ruta/);assert.deepEqual(w.m.diario,['merienda'])
})
test('Si el jugador retoma el control, la cola no se lo quita; reanuda cuando él quiere',()=>{
 const w=mundo({pieza:true}),c=arma(w);c.poner({t:'ir',l:'museo',r:'Museo'});c.paso();w.m.faltan=0;w.m.manualidad=true;c.corre(6);assert.equal(c.actual.f,'mano');assert.equal(w.m.diario.length,1)
 w.m.manualidad=false;c.seguir();c.corre(6);assert.equal(c.L.length,0)
})
test('Al cambiar de vista a mitad de camino, la acción sigue sola',()=>{
 const w=mundo(),c=arma(w);c.poner({t:'ir',l:'museo',r:'Museo'});c.paso();assert.equal(w.m.diario.at(-1),'ir museo');w.m.faltan=0;w.m.pieza=true;w.m.manualidad=true;c.paso();assert.equal(c.actual.f,'ruta');assert.equal(w.m.diario.filter(d=>d==='ir museo').length,2);w.m.manualidad=false;c.corre(5);assert.equal(c.L.length,0)
})
test('A pie, las actividades de casa llevan a la puerta y esperan a que use el objeto',()=>{
 const w=mundo({pieza:true}),c=arma(w);c.poner({t:'tarea',a:'dormir',r:'Dormir'});c.corre(8);assert.equal(c.actual.f,'espera');assert.deepEqual(w.m.diario,['ir casa','abre casa'])
 w.m.tarea='dormir';c.paso();assert.equal(c.actual.f,'hace');w.m.tarea=null;c.paso();assert.equal(c.L.length,0)
})
test('Busca a una persona que se mueve, habla al llegar y renuncia si se aleja',()=>{
 const w=mundo({gente:{7:{nodo:'a',cerca:false}}}),c=arma(w);c.poner({t:'persona',p:7,a:'saludar',r:'Saludar a Uxía'});c.corre(3);w.m.gente[7]={nodo:'b',cerca:false};c.corre(2);assert(w.m.diario.includes('ir b'))
 w.m.gente[7].cerca=true;c.paso();assert.equal(w.m.diario.at(-1),'saludar 7');assert.equal(c.avisos.at(-1)[1],'habla')
 c.poner({t:'persona',p:7,a:'hablar',r:'Hablar'});w.m.gente[7].cerca=false;c.corre(60);assert.equal(c.L.length,0);assert.match(c.avisos.at(-1)[0],/alejado/)
})
test('Entrar en un comercio y comprar; un fallo del mostrador se cuenta',()=>{
 const w=mundo({fallo:'Saldo insuficiente',pieza:true}),c=arma(w);c.poner({t:'entrar',l:'local3',luego:'comprar',a:'Café',r:'Comprar café'});c.corre(8);assert.deepEqual(w.m.diario,['ir local3','abre local3','comprar']);assert.match(c.avisos.at(-1)[0],/Saldo insuficiente/)
})
test('Subir al coche, y no si está circulando',()=>{
 const w=mundo(),c=arma(w);c.poner({t:'coche',r:'Subir al coche'});c.corre(7);assert.deepEqual(w.m.diario,['ir coche','a pie','sube']);assert.equal(c.L.length,0)
 const z=mundo({circula:true}),e=arma(z);e.poner({t:'coche',r:'Subir'});e.paso();assert.equal(e.L.length,0)
})
test('Cancelar la acción en curso la detiene; cancelar otra no',()=>{
 const w=mundo(),c=arma(w);c.poner({t:'ir',l:'a',r:'A'});c.poner({t:'ir',l:'b',r:'B'});c.paso();c.cancelar(c.L[1].id);assert(!w.m.diario.some(d=>/para/.test(d)));c.cancelar(c.L[0].id);assert.equal(w.m.diario.at(-1),'para A');assert.equal(c.L.length,0)
})
test('Límite, doble clic, reordenar y datos imposibles',()=>{
 const w=mundo({tarea:'plaza'}),c=arma(w);for(let i=0;i<MAXIMO;i++)assert.equal(c.poner({t:'ir',l:'s'+i,r:'S'+i}),'');assert.match(c.poner({t:'ir',l:'z',r:'Z'}),/llena/);c.vaciar()
 c.poner({t:'ir',l:'a',r:'A'});c.poner({t:'ir',l:'a',r:'A'});assert.equal(c.L.length,1);c.poner({t:'ir',l:'b',r:'B'});assert(c.mover(c.L[1].id,-1));assert.equal(c.L[0].l,'b')
 assert.match(c.poner({t:'volar',r:'x'}),/no disponible/);assert.match(c.poner({t:'tarea',a:'inventada',r:'x'}),/no disponible/)
})
test('Una cola guardada se recupera y una rota no impide abrir la partida',()=>{
 const r=sanear({n:4,L:[{id:3,t:'tarea',a:'comer',r:'Comer',f:'hace',i:2},{t:'nada'},null]});assert.equal(r.L.length,1);assert.equal(r.L[0].f,undefined);assert.deepEqual(sanear('x'),{n:0,L:[]});assert.deepEqual(sanear(undefined),{n:0,L:[]})
 const s=fresh(),u=s.ciudad.personal={id:0,nombre:'Alex',necesidades:iniciales(),bolsa:1,provisiones:3,habilidades:{Cocina:0},historial:[],relaciones:{}};iniciar(u).cola50=r;assert.equal(verify(JSON.parse(JSON.stringify(s))).ciudad.personal.mundo.cola50.L[0].a,'comer')
})
test('Cada actividad del catálogo existe en la simulación',()=>{for(const k in SITIOS){assert(tareas[k],k);assert(SITIOS[k].gl&&SITIOS[k].icono)}})
