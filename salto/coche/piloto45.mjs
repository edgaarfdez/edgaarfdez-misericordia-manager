// Conducción automática del coche del presidente. Un solo coche, siempre en un sitio: aparcado, en maniobra o circulando entre los demás.
// En los carriles es un vehículo más de trafico35.mjs (semáforos, colas, peatones y ceda); en rotondas y plazas sigue su propia trazada.
// Sin three.js ni DOM: se prueba en Node (salto/prueba/piloto45.test.mjs).
import {PIEZAS,LARGO,en,pieza,vuelta45,avance,cerca,deCarril,sobre} from './circuito45.mjs'
import {salidaCasa,PLAZA_CASA} from './casa45.mjs'
import {PASO44} from '../../cruce3611.mjs'
export const ID45=990045
const RITMO=6.2,hip=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),corto=a=>Math.atan2(Math.sin(a),Math.cos(a))
const paso44=cerca(...PASO44).S
/** Se puede parar un momento en la avenida: fuera de las rotondas, del puente, de los pasos y de sus accesos. */
export function permitido(S){S=vuelta45(S);const p=pieza(S);if(p.tipo!=='carril'||S-p.a<20||p.b-S<20)return false;const q=en(S);if(q.z>58&&q.z<488)return false;return Math.abs(corto((S-paso44)/LARGO*2*Math.PI))/(2*Math.PI)*LARGO>14}
const PARADAS=[];for(let S=0;S<LARGO;S+=4)if(permitido(S))PARADAS.push({S,...en(S)})
export const paradas45=()=>PARADAS
const paradaCerca=p=>PARADAS.reduce((a,b)=>hip(b,p)<hip(a,p)?b:a)
export function crearPiloto45({trafico,guardado,despejado=()=>true}){
 const {autos,vias}=trafico,casa=salidaCasa(),plazasE=()=>trafico.parking?.plazas??[]
 const sitio=id=>id==='casa'?{id,x:PLAZA_CASA.x,z:PLAZA_CASA.z}:(q=>q&&{id,...q.ruta.en(q.ruta.largo),q})(plazasE().find(p=>p.id===id))
 const g={v:1,modo:'aparcado',plaza:'casa',S:0,d:0,vel:0,pax:false,fin:null,destino:null,...(guardado?.v===1?structuredClone(guardado):{})}
 let auto=null,espera=0,sd=null,giroAnt=null,mirada=0,aviso=null
 const reserva=(id,si)=>{const q=plazasE().find(p=>p.id===id);if(q){if(si){q.auto=ID45;q.estado='ocupada'}else if(q.auto===ID45){q.auto=null;q.estado='libre'}}}
 // Una plaza guardada puede haberla tomado otro coche en una partida anterior: entonces se cambia por la primera libre
 function asegura(id){if(id==='casa')return id;const q=plazasE().find(p=>p.id===id);if(q&&(q.auto==null||q.auto===ID45)&&!q.reserva)return id;return plazaPara(q?.ruta.en(q.ruta.largo)??casa.P.at(-1))}
 if(g.plaza&&g.plaza!=='casa'){g.plaza=asegura(g.plaza);reserva(g.plaza,true)}if(g.fin?.plaza&&g.fin.plaza!=='casa'){g.fin.plaza=asegura(g.fin.plaza);reserva(g.fin.plaza,true)}
 if(['carril','detenido'].includes(g.modo)&&pieza(g.S).tipo==='carril')ponAuto(pieza(g.S).i,pieza(g.S).s0+g.S-pieza(g.S).a,g.modo==='carril'?g.vel:0)
 function plazaPara(p){let m='casa',d=hip(PLAZA_CASA,p);for(const q of plazasE()){if(q.auto!=null&&q.auto!==ID45||q.reserva)continue;const e=q.ruta.en(q.ruta.largo),x=hip(e,p);if(x<d){d=x;m=q.id}}return m}
 function ponAuto(i,s,v){if(auto)return;auto={id:ID45,propio:true,renunciaMuelle:true,conductor:'Automático',tipo:'turismo',color:1,i,s,via:vias[i],p:vias[i].en(s),v,objetivo:v,quieto:0,espera:0,alpha:1,freno:false,intermitente:0,atras:false,motivo:'marcha',prioridad:'carril',estado:'circulando',origen:'',destino:'',siguiente:'continuar',hasta:null};autos.push(auto);sd=s}
 function quitaAuto(){const k=autos.indexOf(auto);if(k>=0)autos.splice(k,1);auto=null;sd=null}
 const hueco=(i,s,atras=17,delante=7)=>!autos.some(a=>a!==auto&&a.i===i&&a.s>s-atras-Math.min(10,a.v*1.2)&&a.s<s+delante)
 // Lo que ven los demás: mientras el coche entra en un carril, quien llega por él espera
 const cede=(i,s)=>{trafico.externos.length=0;if(i!=null)trafico.externos.push({i,s})}
 const camino=()=>g.modo==='sale'?rutaSale():g.modo==='entra'?rutaEntra():null
 const puntosVia=(v,a,b,atras)=>{const P=[],n=Math.max(2,Math.ceil(Math.abs(b-a)/.4));for(let i=0;i<=n;i++){const s=a+(b-a)*i/n,p=v.en(s),q=v.en(s+.9),r=v.en(s-.9);P.push({x:p.x,y:p.y,z:p.z,r:Math.atan2(q.x-r.x,q.z-r.z),atras,s:Math.abs(s-a)})}return P}
 let cache={}
 function rutaSale(){const k='s'+g.plaza;if(cache.k===k)return cache.r;let r
  if(g.plaza==='casa')r={tramos:[casa.P],S:casa.S}
  else{const q=sitio(g.plaza).q,f=q.ruta.largo;r={tramos:[puntosVia(q.ruta,f,q.retroceso,true),puntosVia(q.salida,0,q.salida.largo)],S:deCarril(1,cercaVia(1,q.salida.en(q.salida.largo)))}}
  cache={k,r};return r}
 function rutaEntra(){const k='e'+g.fin.plaza;if(cache.k===k)return cache.r;let r
  if(g.fin.plaza==='casa'){const P=casa.P,L=P.at(-1).s;r={tramos:[P.map(p=>({...p,s:L-p.s,atras:true})).reverse()],S:casa.S}}
  else{const q=sitio(g.fin.plaza).q;r={tramos:[puntosVia(q.ruta,0,q.ruta.largo)],S:deCarril(0,cercaVia(0,q.ruta.en(0)))}}
  cache={k,r};return r}
 function cercaVia(i,p){let m=1e9,r=0;for(const q of vias[i].puntos){const d=hip(q,p);if(d<m){m=d;r=q.s}}return r}
 const meta=()=>g.fin?.S!=null?g.fin.S:g.fin?.plaza?rutaEntraDe(g.fin.plaza):null
 const rutaEntraDe=id=>id==='casa'?casa.S:deCarril(0,cercaVia(0,sitio(id).q.ruta.en(0)))
 // --- Órdenes ---------------------------------------------------------------------------------
 function plan(d){
  const enCasa=hip(d,PLAZA_CASA)<62;if(enCasa)return {plaza:'casa'}
  const id=plazaPara(d),a=hip(sitio(id),d),b=paradaCerca(d);return a<=hip(b,d)+45&&id!=='casa'?{plaza:id}:{S:b.S,luego:id}
 }
 function fija(fin){if(g.fin?.plaza&&g.fin.plaza!==g.plaza)reserva(g.fin.plaza,false);if(g.fin?.luego&&g.fin.luego!==g.plaza)reserva(g.fin.luego,false);g.fin=fin;const id=fin?.plaza??fin?.luego;if(id)reserva(id,true)}
 function arranca(){if(g.modo==='aparcado'){g.modo='sale';g.d=0;g.t=0;g.vel=0}else if(g.modo==='detenido'){g.modo='carril';if(auto)auto.hasta=null}}
 /** Viaje con el presidente a bordo, o cambio de destino en marcha. */
 function ir(destino){if(g.modo==='entra'&&g.d>.5)return 'El coche ya está aparcando';fija(plan(destino));g.destino={nombre:destino.nombre,x:destino.x,z:destino.z,id:destino.id};if(g.plaza&&g.fin.plaza===g.plaza&&g.modo==='aparcado'){g.fin=null;return 'El coche ya está en su plaza'}arranca();return ''}
 /** El coche viene solo a buscar al presidente. */
 function recoger(p){if(g.modo==='entra')return 'El coche está aparcando';const b=paradaCerca(p);if(hip(b,p)>95)return 'Acércate a la avenida: aquí no se puede parar';fija({S:b.S,luego:plazaPara(p),recoge:true});g.destino={nombre:'Recogida',x:b.x,z:b.z};arranca();return ''}
 function parar(){if(g.modo!=='carril'||!auto)return 'Ahora no se puede parar';const S=g.S+Math.max(7,auto.v*auto.v/5+3);let b=null;for(let k=0;k<260;k+=3)if(permitido(S+k)){b=vuelta45(S+k);break}if(b==null)return 'Aquí no se puede parar';fija({S:b,luego:plazaPara(en(b)),pide:true});return b-S>25||b<S?'Pararé en el próximo sitio permitido':''}
 /** Al bajar en una parada, el coche sigue solo hasta su plaza. */
 function baja(){g.pax=false;if(g.modo==='detenido'){fija({plaza:g.fin?.luego??plazaPara(en(g.S))});espera=2.2;g.libera=true}}
 function resta(){if(!g.fin)return 0;const m=meta();let x=g.modo==='sale'?rutaSale().tramos.reduce((s,t)=>s+t.at(-1).s,0)-g.d+avance(rutaSale().S,m):g.modo==='entra'?0:avance(g.S,m);if(g.fin.plaza)x+=g.fin.plaza==='casa'?casa.P.at(-1).s:sitio(g.fin.plaza)?.q.ruta.largo??0;return x}
 /** Salta el resto del viaje: el coche queda donde iba a quedar. Devuelve los segundos de trayecto. */
 function saltar(){if(!g.fin||['aparcado','detenido'].includes(g.modo))return 0;const t=resta()/RITMO+6;cede();quitaAuto();if(g.plaza)reserva(g.plaza,false);if(g.fin.plaza){g.plaza=g.fin.plaza;g.fin=null;g.modo='aparcado';reserva(g.plaza,true)}else{let S=g.fin.S;const p=pieza(S);g.plaza=null;g.S=S;g.modo='detenido';ponAuto(p.i,p.s0+S-p.a,0);auto.hasta=auto.s;espera=0}g.vel=0;g.d=0;giroAnt=null;return t}
 // --- Marcha ----------------------------------------------------------------------------------
 function recorre(dt,tramos,vmax,antes){ // avanza por una lista de tramos; true al terminar
  g.t??=0;const P=tramos[g.t],L=P.at(-1).s,q=sobre(P,g.d),lejos=sobre(P,Math.min(L,g.d+2.4)),dir=q.atras?-1:1,frente={x:q.x+Math.sin(q.r)*dir*3,z:q.z+Math.cos(q.r)*dir*3,y:q.y}
  const gira=Math.abs(corto(lejos.r-q.r)),libre=despejado(frente,q)&&(!antes||antes(L-g.d)),mv=(q.atras?Math.min(vmax,1.5):vmax)*(1-Math.min(.45,gira*.5)),obj=libre?Math.min(mv,Math.sqrt(Math.max(.03,1.7*(L-g.d)))):0
  g.vel+=Math.max(-3.4*dt,Math.min(1.5*dt,obj-g.vel));g.d=Math.min(L,g.d+g.vel*dt);aviso=libre?null:'Cediendo el paso'
  if(L-g.d<.03){g.d=0;g.t++;if(tramos.length>g.t||q.atras)g.vel=0;if(g.t>=tramos.length){g.t=0;return true}}return false
 }
 function paso(dt){
  if(!(dt>0))return;aviso=null
  if(g.modo==='aparcado'){g.vel=0;return}
  if(g.modo==='sale'){const r=rutaSale(),p=pieza(r.S),s=p.s0+r.S-p.a;let entra=false
   const fin=recorre(dt,r.tramos,g.plaza==='casa'?2.4:3.4,queda=>{if(g.t===r.tramos.length-1&&queda<8.5){entra=true;return g.dentro||(g.dentro=hueco(p.i,s))}return true});if(trafico.parking)trafico.parking.externo=g.plaza!=='casa';if(entra&&g.dentro)cede(p.i,s+3);
   if(fin){g.dentro=false;if(trafico.parking)trafico.parking.externo=false;reserva(g.plaza,g.fin?.plaza===g.plaza||g.fin?.luego===g.plaza);g.plaza=null;g.S=r.S;g.modo='carril';ponAuto(p.i,s,Math.max(1.2,g.vel));cede()}
   return}
  if(g.modo==='carril'){
   if(!auto){const p=pieza(g.S);ponAuto(p.i,p.s0+g.S-p.a,g.vel)}
   const p=pieza(g.S),m=meta(),falta=m==null?1e9:avance(g.S,m),r=PIEZAS[(PIEZAS.indexOf(p)+1)%PIEZAS.length],hastaFin=p.s1-auto.s
   // Se detiene en la parada o en la boca de la plaza; en la rotonda, solo si hay que ceder
   if(m!=null&&pieza(m)===p&&falta<LARGO-60){auto.hasta=p.s0+m-p.a}else if(hastaFin<24)auto.hasta=hueco(r.entra,PIEZAS[(PIEZAS.indexOf(r)+1)%PIEZAS.length].s0,15,5)?null:p.s1-.6;else auto.hasta=null
   sd+=auto.v*dt;sd+=(auto.s-sd)*(1-Math.exp(-5*dt));if(Math.abs(auto.s-sd)>3)sd=auto.s;g.S=p.a+Math.min(p.s1,Math.max(p.s0,auto.s))-p.s0;g.vel=auto.v;aviso=auto.v<.2?{'peatón':'Dejando pasar a un peatón'}[auto.motivo]??(/semáforo/.test(auto.motivo)?'Semáforo en rojo':/cola/.test(auto.motivo)?'En cola':null):null
   if(auto.hasta!=null&&m!=null&&pieza(m)===p&&auto.hasta-auto.s<.45&&auto.v<.6){if(g.fin.S!=null){auto.v=0;g.modo='detenido';g.vel=0;espera=g.fin.recoge?95:g.pax?1e9:2;auto.hasta=auto.s}else{const e=rutaEntra();g.S=e.S;quitaAuto();g.modo='entra';g.d=0;g.t=0;if(g.fin.plaza!=='casa'&&trafico.parking)trafico.parking.externo=true}return}
   if(auto.s>=p.s1-.05){g.vel=auto.v;quitaAuto();g.modo='rotonda';g.d=Math.max(0,.05);g.S=r.a+g.d;g.t=0}
   return}
  if(g.modo==='rotonda'){const r=pieza(g.S),n=PIEZAS[(PIEZAS.indexOf(r)+1)%PIEZAS.length],L=r.largo,q=sobre(r.P,g.d),f={x:q.x+Math.sin(q.r)*4,z:q.z+Math.cos(q.r)*4,y:q.y},libre=despejado(f,q);cede(n.i,n.s0-1);g.vel+=Math.max(-3.4*dt,Math.min(1.7*dt,(libre?5.2:0)-g.vel));g.d+=g.vel*dt;aviso=libre?null:'Cediendo el paso';g.S=r.a+Math.min(L-.01,g.d);if(g.d>=L-.05){g.modo='carril';g.S=n.a;ponAuto(n.i,n.s0,g.vel);cede()}return}
  if(g.modo==='detenido'){if(!auto){const p=pieza(g.S);ponAuto(p.i,p.s0+g.S-p.a,0)}auto.hasta=auto.s;auto.v=0;g.vel=0;if(!g.pax&&(espera-=dt)<=0){if(g.fin?.S!=null)fija({plaza:g.fin.luego??plazaPara(en(g.S))});g.libera=false;g.modo='carril';auto.hasta=null}return}
  if(g.modo==='entra'){const e=rutaEntra(),p=pieza(e.S);if(g.fin.plaza==='casa')cede(p.i,p.s0+e.S-p.a);
   if(recorre(dt,e.tramos,3.2)){cede();if(trafico.parking)trafico.parking.externo=false;g.plaza=g.fin.plaza;reserva(g.plaza,true);g.fin=null;g.modo='aparcado';g.vel=0;g.destino=null}}
 }
 /** Pose dibujada: rumbo hacia donde mira el morro. */
 function pose(dt=0){let q,int=0
  if(g.modo==='aparcado')q=g.plaza==='casa'?{...PLAZA_CASA,y:casa.P[0].y}:(P=>P.at(-1))(puntosVia(sitio(g.plaza).q.ruta,sitio(g.plaza).q.ruta.largo-2,sitio(g.plaza).q.ruta.largo))
  else if(g.modo==='sale'||g.modo==='entra'){const T=camino().tramos;q=sobre(T[Math.min(g.t||0,T.length-1)],g.d);int=g.modo==='sale'?(g.plaza==='casa'?-1:1):1}
  else if(g.modo==='rotonda')q=sobre(pieza(g.S).P,g.d);else{const p=pieza(g.S),s=auto?sd:p.s0+g.S-p.a,v=vias[p.i],a=v.en(s-1.4),b=v.en(s+1.4),c=v.en(s);q={x:c.x,y:c.y,z:c.z,r:Math.atan2(b.x-a.x,b.z-a.z)};int=g.modo==='detenido'?1:auto?.intermitente??0;if(auto?.hasta!=null&&auto.hasta-auto.s<18)int=1}
  // el morro no salta entre tramos: gira a lo sumo 1,6 rad/s
  let r=q.r;if(giroAnt!=null&&dt>0)r=giroAnt+Math.max(-1.6*dt,Math.min(1.6*dt,corto(q.r-giroAnt)));const vol=dt>0&&giroAnt!=null&&g.vel>.2?Math.max(-.55,Math.min(.55,corto(r-giroAnt)/dt/g.vel*2.55)):0;mirada+=(vol-mirada)*(1-Math.exp(-8*dt));giroAnt=dt>0||giroAnt==null?r:giroAnt
  return {x:q.x,y:q.y,z:q.z,rumbo:r,v:q.atras?-g.vel:g.vel,atras:!!q.atras&&g.vel>.05,freno:g.modo==='detenido'||!!auto?.freno||g.modo!=='aparcado'&&g.vel<.1,volante:-mirada,intermitente:int}}
 return {g,ir,recoger,parar,baja,saltar,paso,pose,resta,plan,get aviso(){return aviso},get auto(){return auto},get segundos(){return resta()/RITMO},get enCarril(){return !!auto},
  sube(){g.pax=true},guardar:()=>({...structuredClone(g),destino:g.destino&&{...g.destino}}),destruir(){cede();quitaAuto()}}
}
