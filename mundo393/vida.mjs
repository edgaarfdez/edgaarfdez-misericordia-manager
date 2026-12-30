import {sumar,animo} from '../necesidades3611.mjs'
import {anotar} from '../relaciones3611.mjs'
import {validarPiezas} from '../patrimonio45/registro.mjs'
export function iniciar(u){
 const m=u.mundo??={}
 m.dinero??=8500;m.agua??=82;m.bolsa??={Agua:2,Bocadillo:1};m.locales??={};m.planes??=[];m.contactos??={}
 return m
}
export const tareas={
 dormir:['Dormir',90,{Energía:72,Comodidad:55},'espera'],
 sofá:['Descansar',12,{Energía:25,Comodidad:30},'sentado_relajado'],
 aseo:['Lavarse',3,{Higiene:66},'abrir_llave'],
 cocina:['Cocinar',6,{Diversión:8},'coger_estante'],
 rezar:['Oración',5,{Comodidad:25,Diversión:12},'rezar_de_pie'],
 banco:['Recogimiento',4,{Comodidad:14,Energía:6},'santiguarse'],
 silla:['Descansar en la terraza',6,{Energía:12,Diversión:9},'sentado_mirando'],
 leer:['Leer',15,{Diversión:16,Comodidad:10},'leer_sentado'],
 comer:['Comer a la mesa',8,{Saciedad:46,Social:6},'comer_sentado'],
 deporte:['Ejercicio',9,{Energía:-9,Higiene:-10,Diversión:25},'celebrar'],
 turno:['Turno de trabajo',30,{Energía:-12,Higiene:-5,Social:9},'teclear'],
 sesión:['Sesión de cine',35,{Diversión:54,Comodidad:20},'aplaudir'],
 clase:['Taller',16,{Social:22,Diversión:23},'asentir'],
 viaje:['Trayecto en autobús',5,{Comodidad:8},'pagar'],
 paseo:['Paseo en compañía',8,{Social:35,Diversión:26},'conversar_a']
}
export function empezar(u,id,datos={}){
 const m=u.mundo
 if(m.actividad||u.tarea||u.puerta)return 'Ya tienes una actividad en curso'
 if(id==='cocina'&&!u.provisiones)return 'No hay provisiones'
 m.actividad={id,resto:tareas[id][1],...datos}
 return ''
}
export function efecto(u,valores,agua=0){
 sumar(u,valores);u.mundo.agua=Math.max(0,Math.min(100,u.mundo.agua+agua))
}
export function pasoVida(u,h,t){
 const m=u.mundo;if(!m)return
 const tasa=u.v>2?.24:.113,deshidratado=Math.max(0,h-Math.max(0,m.agua-15)/tasa);m.agua=Math.max(0,m.agua-h*tasa)
 if(m.agua<15){u.animo='Sediento';sumar(u,{Energía:-.09*deshidratado})}
 const a=m.actividad
 if(!a||(a.resto-=h)>1e-6)return
 m.actividad=null
 efecto(u,tareas[a.id][2])
 if(a.id==='turno'){m.dinero+=1450;u.habilidades.Organización+=3}
 if(a.id==='clase')u.habilidades.Oratoria+=4
 if(a.id==='cocina'){u.provisiones--;m.bolsa.Bocadillo=(m.bolsa.Bocadillo||0)+1;u.habilidades.Cocina++}
 if(a.id==='viaje')m.llegada=a.destino
 u.animo=animo(u,t)
 const fin=tareas[a.id][0]+(a.id==='turno'?' · +14,50 €':' · completado')
 anotar(u,t,fin);m.aviso=fin
}
export function ritmo(){return 1} // Necesidades voluntarias
export function usar(u,id){
 const m=u.mundo,b=m.bolsa
 if(!(b[id]>0))return false
 const tipos={Agua:[{},55],Bocadillo:[{Saciedad:46},0],Pan:[{Saciedad:26},0],Café:[{Energía:22},15],Menú:[{Saciedad:68,Diversión:10},22],Jabón:[{Higiene:34},0],Revista:[{Diversión:26},0]}
 if(!tipos[id])return false
 efecto(u,...tipos[id]);b[id]--
 if(['Agua','Café','Bocadillo','Menú'].includes(id))b.Envase=(b.Envase||0)+1
 return true
}
export function validarMundo(m){
 if(m==null)return
 const entero=n=>Number.isSafeInteger(n)&&n>=0,fin=Number.isFinite
 if(!entero(m.dinero)||!fin(m.agua)||m.agua<0||m.agua>100||!m.bolsa||!Object.values(m.bolsa).every(entero)||!m.locales||!m.contactos||!Array.isArray(m.planes)||m.planes.length>12)throw Error('Datos de vida libre inválidos')
 const i=m.invitacion
 if(i&&(typeof i.puerta!=='string'||!/^c[0-9]+$/.test(i.puerta)||!entero(i.anfitrion)||!fin(i.hasta)))throw Error('Invitación inválida')
 const a=m.actividad,p=m.pos
 if(a&&(!Object.hasOwn(tareas,a.id)||!fin(a.resto)||a.resto<=0||a.resto>tareas[a.id][1]))throw Error('Actividad inválida')
 if(p&&(![p.x,p.z,p.yaw,p.giro].every(fin)||Math.abs(p.x)>(p.v===45?30:5)||Math.abs(p.z)>(p.v===45?28:9)))throw Error('Posición inválida')
 const h=m.museo45
 if(h&&(![h.abre??10,h.cierra??19].every(v=>fin(v)&&v>=0&&v<=24)||(h.abre??10)>=(h.cierra??19)))throw Error('Horario del museo inválido')
 validarPiezas(m.piezas45)
 const r45=m.reserva45
 if(r45&&(!fin(r45.largo)||!fin(r45.ancho)||r45.largo<0||r45.largo>12||r45.ancho<0||r45.ancho>12))throw Error('Reserva del museo inválida')
 for(const l of Object.values(m.locales))if(!entero(l.ventas)||!entero(l.visitas)||!l.stock||!Object.values(l.stock).every(entero))throw Error('Inventario de local inválido')
}
