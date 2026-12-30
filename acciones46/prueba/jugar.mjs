// node acciones46/prueba/jugar.mjs juego.html [carpeta de capturas] [filtro] · hace en el juego, con teclado y menús, cada acción de las 74 animaciones
// y apunta qué clip suena de verdad. Con carpeta, dibuja y guarda una captura por acción.
import {abrir} from '../../audit/fluido/arnes.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {PENDIENTES74} from '../reparto46.mjs'
const [html='Misericordia.html',dir,filtro]=process.argv.slice(2),R=new RegExp(filtro||'.'),errores=[],visto=new Map(),hecho=[],ok=(n,v,d='')=>{hecho.push([!!v,n]);console.log(v?'ok  ':'MAL ',n,d)}
const {b,p}=await abrir(html,{dibujo:!!dir,ancho:960,alto:600,q:dir?'high':'medium',errores,hash:'captura'}),js=(f,a)=>p.evaluate(f,a);if(dir){fs.mkdirSync(dir,{recursive:true});await js("__gl.mudo=true;__gl.mip=true")}
let donde='';const corre=async(n,ms=33)=>{const L=await js(({n,ms})=>{const v=new Set(),t=__cap.tercera;for(let i=0;i<n;i++){__cap.wake();pintar(1,ms);const A=t.acciones;for(const q of [t.jugador,A.columpio.p,A.atras.p,...A.jinetes.S.filter(s=>s.g.visible).map(s=>s.j)])if(q?.nombre)v.add(q.nombre)}return [...v]},{n,ms});for(const c of L)if(PENDIENTES74.includes(c)&&!visto.has(c))visto.set(c,donde)}
const esp=async(c,max=300)=>{for(let i=0;i<max;i++){if(await js(c))return true;await corre(2);await p.waitForTimeout(20)}return false},tecla=async(k,n=0)=>{await p.keyboard.down(k);if(n)await corre(n);await p.keyboard.up(k);await corre(2)}
const foto=async n=>{if(!dir)return;await js(()=>{__gl.mudo=false;__cap.grafico.ensuciar();__cap.wake();pintar(2,16);__gl.mudo=true});await p.screenshot({path:`${dir}/${n}.jpg`,type:'jpeg',quality:85})}
const elige=async t=>{const r=await js(t=>{const b=[...document.querySelectorAll('#rueda45 button')].find(b=>b.textContent.includes(t));if(!b)return 'sin '+t+' en '+[...document.querySelectorAll('#rueda45 button')].map(b=>b.textContent).join(' | ');if(b.getAttribute('aria-disabled')==='true')return 'apagado '+t;b.click();return ''},t);if(r)console.log('   ',r);await corre(1);return !r}
const nombre=()=>js("__cap.tercera.jugador.nombre"),espera=(c,max=300)=>esp(`__cap.tercera.jugador.nombre===${JSON.stringify(c)}`,max),libre=()=>esp("!__cap.tercera.acciones.activa",400)
await p.pose({x:-51,z:575,a:2.88,elev:.8,v:76});await js("__estado().week=1;__estado().ciudad.min=780");await p.aPie();await corre(30)
const mira=(o)=>js(o=>__cap.tercera.poner(o),o)
// --- Capilla
if(R.test('capilla')){
 donde='Capilla';await mira({x:1.41,z:10.9,yaw:0,giro:Math.PI});await corre(20);await tecla('KeyE');await esp("__cap.fisica45.apertura>.9",600);await mira({x:-.45,z:.3,yaw:.5,pitch:.12,giro:Math.PI,dist:2.6});await corre(20)
 const altar=async(t,clips,n)=>{await tecla('KeyE');const si=await elige(t);let bien=si;for(const c of clips)bien=await espera(c)&&bien;await corre(n??20);await foto('capilla_'+clips.at(-1));await tecla('KeyE');ok(t,bien&&await libre(),clips.join(' → '))}
 await altar('de rodillas',['arrodillarse','de_rodillas_rezando','de_rodillas']);await altar('genuflexión',['genuflexion'],30);await altar('Inclinarse',['inclinacion']);await altar('Persignarse',['persignarse'],50);await altar('contrición',['golpe_pecho'],30)
 await tecla('KeyE');ok('Comulgar apagado sin misa',!await elige('Comulgar'));await tecla('Escape')
 // una misa convocada de verdad, con la forma que crea Gestión
 await js("(s=>{s.hermandad.citas.push({id:s.nextId++,tipo:'misa',pedido:false,lugar:'Capilla',fecha:Date.UTC(s.year,0,1+7*(s.week-1))/60000+s.ciudad.min-2,equipo:[],coste:4000,fin:true,responsable:'Presidencia'})})(__estado())")
 await altar('Comulgar',['comulgar'],40)
 const banco=async(t,clips,z,x)=>{await mira({x:-.45,z,yaw:x,pitch:.25,giro:Math.PI,dist:2.4});await corre(6);await tecla('KeyE');const si=await elige(t);let bien=si;for(const c of clips)bien=await espera(c,500)&&bien;await corre(16);await foto('banco_'+clips.at(-1));if(t==='Quedarse')await tecla('KeyW',12);else await tecla('KeyE');ok(t+' en el banco',bien&&await libre(),clips.join(' → ')+' · '+JSON.stringify(await js("(q=>[q.x.toFixed(2),q.z.toFixed(2)])(__cap.tercera.pos)")))}
 await banco('Rezar sentado',['sentarse','rezar_sentado','misa_sentado'],3.2,.7);await banco('Escuchar sentado',['sentarse','misa_sentado'],4.2,-.7);await banco('Quedarse',['misa_de_pie'],2.2,.7);await banco('Seguir la misa',['misa_de_pie','misa_sentado'],3.2,.9);await js("__estado().hermandad.citas.pop()")
}
// --- Parque
if(R.test('parque')){
 donde='Parque infantil';await mira({x:-24.5,z:-37.5,yaw:2.4,pitch:.2,giro:0,dist:3.4});await corre(30);const PAR="__cap.tercera.poner({x:-24.5,z:-37.5,yaw:2.4,pitch:.2,dist:3.4})"
 const hace=async(ruta,clips,n=12)=>{await js(PAR);await corre(4);await tecla('KeyE');let bien=true;for(const t of ruta)bien=await elige(t)&&bien;for(const c of clips){bien=await espera(c,500)&&bien;await corre(n);await foto('parque_'+c)}await tecla('KeyW',10);ok(ruta.at(-1),bien&&await libre(),clips.join(' → '))}
 await hace(['Fuerza','Abdominales'],['abdominales'],34);await hace(['Fuerza','Flexiones'],['flexiones'],34);await hace(['Fuerza','Sentadillas'],['sentadillas'],30);await hace(['tijera'],['saltos_tijera']);await hace(['Estirar'],['estirar_lateral','estirar_muslo','rotar_tronco'],40);await hace(['Bailar'],['bailar_suelto','bailar_twist']);await hace(['música'],['escuchar_musica'])
 const e0=await js("__estado().ciudad.personal.necesidades.Diversión");await js(PAR);await corre(3);await tecla('KeyE');await elige('Fuerza');await elige('Sentadillas');await corre(330);ok('El ejercicio cuenta al cumplir su tiempo',await js(e=>__estado().ciudad.personal.necesidades.Diversión!==e,e0));await tecla('KeyE');await libre()
 await js(PAR);await corre(3);await tecla('KeyE');await elige('balón');await mira({x:-32,z:-52,yaw:1.2,pitch:.2,dist:4});await corre(10);await p.keyboard.down('KeyW');await corre(30);ok('Conduce el balón andando',await nombre()==='futbol_conducir',JSON.stringify(await js("__cap.tercera.cuerpo.rapidez.toFixed(2)")));await foto('balon_conducir');await p.keyboard.up('KeyW');await corre(12)
 for(const [t,c,n] of [['Pared','futbol_control',30],['Saque','futbol_saque_banda',34],['Botar','balon_botar',40],['Lanzar','balon_lanzar',100],['Celebrar','futbol_celebrar_gol',25]]){await tecla('KeyE');const s=await elige(t),v=await espera(c);await corre(n);await foto('balon_'+c);ok('Balón · '+t,s&&v&&await esp("!__cap.tercera.acciones.estado.cola",400));await corre(20)}
 await tecla('KeyE');await elige('Guardar');ok('Guarda el balón',await libre())
 await js("__cap.tercera.mundo.familia46()");await js(PAR);await corre(3);await tecla('KeyE');ok('Columpio con el niño',await elige('Columpio')&&await esp("__cap.tercera.acciones.columpio.p?.nombre==='jugar_columpio'"));await mira({x:-26.6,z:-39.2,yaw:.55,pitch:.12,dist:2.6});await corre(120);await foto('columpio');await corre(36);await foto('columpio_b');await js("__cap.tercera.acciones.columpio.fin()")
}
// --- Museo
if(R.test('museo')){
 donde='Museo · taller de porte';await mira({x:-33.3,z:10,yaw:-.34});await corre(30);await tecla('KeyE');ok('Entra en el museo',await esp("__cap.tercera.mundo.dentro?.M?.nom==='museo'",700));await corre(40);const D="__cap.tercera.mundo.dentro"
 const lleva=async(ruta,k)=>{await js(D+".poner({x:18.2,z:-15.6,planta:0,yaw:-1.2,giro:1.57,dist:3})");await corre(8);await tecla('KeyE');let bien=true;for(const t of ruta)bien=await elige(t)&&bien;if(k.startsWith('trono'))bien=await espera(k+'_levantar')&&bien;bien=await espera(k+'_parado')&&bien;await corre(16);await foto('porte_'+k+'_parado');await js(D+".poner({x:18.2,z:-8,planta:0,yaw:.5,giro:Math.PI})");await p.keyboard.down('KeyW');await corre(40);const v=await js("__cap.tercera.cuerpo.rapidez.toFixed(2)");bien=await nombre()===k+'_andar'&&bien;await foto('porte_'+k+'_andar');await p.keyboard.up('KeyW');await corre(10);return [bien,v+' m/s']}
 const deja=async()=>{await tecla('KeyE');await elige('Dejarlo');return libre()}
 for(const [ruta,k] of [[['Cirio'],'cirio_izq'],[['Cruz'],'cruz'],[['Farol'],'farol'],[['Estandarte'],'estandarte'],[['Percusión','Tambor'],'tambor'],[['Percusión','Bombo'],'bombo'],[['Percusión','Platillos'],'platillos'],[['Viento','Corneta'],'corneta'],[['Viento','Clarinete'],'clarinete'],[['Viento','Gaita'],'gaita'],[['Varal'],'trono_izq']]){
  const [v,d]=await lleva(ruta,k);let bien=v
  if(/_izq$/.test(k)){const o=k.replace('izq','der');await tecla('KeyE');bien=await elige('Cambiar')&&bien;if(o.startsWith('trono'))bien=await espera(k+'_bajar')&&await espera(o+'_levantar',400)&&bien;bien=await espera(o+'_parado',400)&&bien;await foto('porte_'+o+'_parado');await p.keyboard.down('KeyW');await corre(30);bien=await nombre()===o+'_andar'&&bien;await p.keyboard.up('KeyW');await corre(8);if(o.startsWith('trono')){await tecla('KeyE');await elige('Dejarlo');bien=await espera(o+'_bajar')&&bien;bien=await libre()&&bien}else bien=await deja()&&bien}else bien=await deja()&&bien
  ok('Porte · '+k,bien,d)}
 await tecla('KeyQ');await esp("!__cap.tercera.mundo.dentro");await corre(40)
}
// --- Coche y bicicleta
if(R.test('coche')){
 donde='Coche del presidente';await js("__estado().ciudad.min=780");await mira({x:-25.3,z:5.7,yaw:1.6});await corre(20);await tecla('KeyE');ok('El niño sube detrás',await elige('Llevar a')&&await esp("__cap.tercera.acciones.atras.p?.nombre==='pasajero_nino'"));await tecla('KeyE');await elige('Elegir destino');await p.click('#mapa45 .lista button:has-text("Aparcamiento del muelle")');await p.click('[data-id=mapa45-ir]');await corre(70)
 ok('Mira el retrovisor al salir',await espera('mirar_retrovisor',400));await mira({yaw:await js("__cap.tercera.coche.estado.rumbo+1.2"),pitch:.1,dist:1.0});await corre(3);await foto('coche_retrovisor')
 let q=false;for(let i=0;i<700&&!q;i++){await corre(20);q=await js("__cap.tercera.piloto.g.modo==='aparcado'")}ok('Llega al muelle',q);await corre(20);await tecla('KeyE');await elige('Ir a casa');ok('Da marcha atrás mirando atrás',await espera('marcha_atras',900));await corre(12);await mira({yaw:await js("__cap.tercera.coche.estado.rumbo+1.2"),pitch:.1,dist:1.0});await corre(3);await foto('coche_marcha_atras')
 await js("__cap.tercera.salta45()");await corre(6);await esp("['aparcado','detenido'].includes(__cap.tercera.piloto.g.modo)",400);await tecla('KeyE');await elige('Bajar');await corre(80)
 donde='Bicicleta';await esp("!__cap.tercera.conduce&&!__cap.tercera.maniobra");await corre(20);await tecla('KeyE');ok('Saca la bicicleta',await elige('Sacar la bicicleta')&&await espera('bici_montar'));await corre(30);await foto('bici_montar');await esp("!__cap.tercera.acciones.estado.cola",300);ok('Parado con el pie en el suelo',await espera('bici_parado'));await foto('bici_parado')
 await mira({x:-44,z:150,yaw:Math.PI,giro:0,pitch:.15,dist:3.4});await corre(10);await p.keyboard.down('KeyW');await corre(70);ok('Pedalea',await nombre()==='bici_pedalear',await js("__cap.tercera.cuerpo.rapidez.toFixed(2)")+' m/s');await foto('bici_pedalear');await p.keyboard.up('KeyW');ok('Deja rodar',await espera('bici_rodar',60));await foto('bici_rodar');await corre(140);await tecla('KeyE');ok('Desmonta',await espera('bici_desmontar',200)&&await libre())
}
// --- Autobús
if(R.test('bus')){
 donde='Línea 1';for(const [x,z,cansado] of [[128,537.08,0],[133,458.89,1]]){await js(c=>{__estado().ciudad.personal.necesidades.Energía=c?20:80;__estado().ciudad.min=780},cansado);await mira({x,z,yaw:.4});await corre(30);await tecla('KeyE');ok('Panel de la parada',await js("!!document.querySelector('.ficha393:not([hidden])')"),await js("document.querySelector('.accion41').textContent"));await p.click('.ficha393 button:has-text("Viajar a")')
  let b=await espera('validar_billete',400);await corre(24);await foto('bus_validar_'+cansado);b=await espera('autobus_frenazo',400)&&b;await corre(14);await foto('bus_frenazo_'+cansado);b=await espera(cansado?'autobus_dormido':'autobus_sentado',400)&&b;await corre(60);await foto('bus_asiento_'+cansado);b=await espera('pulsar_parada',500)&&b;await corre(16);await foto('bus_parada_'+cansado);b=await libre()&&b;await corre(30)
  ok('Trayecto completo '+(cansado?'dormido':'despierto'),b&&await js(([x,z])=>Math.hypot(__cap.tercera.pos.x-x,__cap.tercera.pos.z-z)<14,cansado?[128,537.08]:[133,458.89]),JSON.stringify(await js("(q=>[q.x.toFixed(1),q.z.toFixed(1)])(__cap.tercera.pos)")))}
}
// --- Motos y bicicletas del tráfico
if(R.test('moto')){
 donde='Tráfico';await js("__estado().ciudad.min=780");let c=0,par=0;for(let i=0;i<260&&!(c&&par);i++){await js(()=>{const L=__cap.vida.contexto.trafico.autos.filter(a=>['moto','ciclomotor'].includes(a.tipo)&&a.estado!=='aparcado');const a=L.find(a=>a.v<.3)&&!window.__par?L.find(a=>a.v<.3):L[0];if(a){const r=a.via.en(a.s+1),q=Math.atan2(r.x-a.p.x,r.z-a.p.z);__cap.tercera.poner({x:a.p.x+Math.cos(q)*4.6,z:a.p.z-Math.sin(q)*4.2,yaw:Math.atan2(Math.cos(q),-Math.sin(q)),pitch:.1,dist:.9})}});await corre(10);await p.waitForTimeout(30);const S=await js("__cap.tercera.acciones.jinetes.S.filter(s=>s.g.visible).map(s=>s.clip)");if(S.includes('moto_conducir')&&!c){c=1;await js('__cap.tercera.jugador.malla.visible=false');await foto('moto_conducir');await js('__cap.tercera.jugador.malla.visible=true')}if(S.includes('moto_parado')&&!par){par=1;await js("window.__par=1");await js('__cap.tercera.jugador.malla.visible=false');await foto('moto_parado');await js('__cap.tercera.jugador.malla.visible=true')}
  if(c&&!par&&i>40)await js("(a=>{if(a){a.hasta=a.s;a.v=Math.min(a.v,.1)}})(__cap.vida.contexto.trafico.autos.find(a=>['moto','ciclomotor'].includes(a.tipo)&&a.estado!=='aparcado'))")}
 ok('Conductor de moto en marcha',c);ok('Conductor de moto parado',par)
}
ok('La partida se guarda',await js("__cap.vida.contexto.persistir()"))
ok('Sin errores en consola',!errores.length,errores.slice(0,4).join(' | '))
const falta=PENDIENTES74.filter(c=>!visto.has(c));console.log(`\n${visto.size} de 74 animaciones vistas jugando`,falta.length&&filtro===undefined?'· faltan: '+falta.join(', '):'');fs.writeFileSync('/tmp/visto46.json',JSON.stringify([...visto]))
console.log(hecho.filter(h=>h[0]).length+' de '+hecho.length+' comprobaciones');await b.close();if(filtro===undefined)assert(!falta.length&&hecho.every(h=>h[0]))
