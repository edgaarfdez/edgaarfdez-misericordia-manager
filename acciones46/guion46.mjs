// Guiones de las animaciones 0.46: qué clips entran, cuáles se repiten y cuáles cierran cada acción. Sin three.js: se prueba en Node.
/** Pasos: 'clip' (hasta que acaba) o ['clip',segundos]. entra → bucle (rueda entre sus clips) → sale. */
export function guion({entra=[],bucle=[],sale=[]}){
 const L={entra,bucle,sale};let fase=entra.length?'entra':bucle.length?'bucle':'fin',i=0,t=0,pide=false
 const de=()=>[].concat(L[fase]?.[i]??[]),va=(f)=>{fase=f;i=0;t=0;if(f!=='fin'&&!L[f].length)va(f==='entra'?'bucle':f==='bucle'?'sale':'fin')}
 return {get clip(){return de()[0]??null},get fase(){return fase},get t(){return t},get pide(){return pide},
  salir(){pide=true},
  /** acabado: el clip que no se repite ha llegado al final. Devuelve true si cambia de clip o termina. */
  paso(dt,acabado){
   if(fase==='fin')return false;t+=dt;const [,seg]=de()
   if(fase==='bucle'){if(pide){va('sale');return true}if(seg?t<seg:!acabado)return false;t=0;const n=(i+1)%L.bucle.length,c=n!==i;i=n;return c}
   if(seg?t<seg:!acabado)return false
   if(i+1<L[fase].length){i++;t=0;return true}
   va(fase==='sale'?'fin':pide?'sale':'bucle');return true
  }}
}
const REZO={entra:['arrodillarse'],bucle:[['de_rodillas_rezando',9],['de_rodillas',7]],sale:['levantarse_de_rodillas']}
const SENTADO=(...b)=>({entra:['sentarse'],bucle:b,sale:['levantarse']})
const SUELO=c=>({entra:['arrodillarse'],bucle:[c],sale:['levantarse_de_rodillas']})
/** Acciones en un sitio fijo. tarea: necesidades que mejora al cumplir su tiempo (mundo393/vida.mjs). */
export const FIJAS={
 rodillas:{n:'Rezar de rodillas',...REZO,tarea:'rezar'},genuflexion:{n:'Hacer la genuflexión',entra:['genuflexion']},inclinacion:{n:'Inclinarse ante el altar',entra:['inclinacion']},
 persignarse:{n:'Persignarse',entra:['persignarse']},contricion:{n:'Acto de contrición',entra:['golpe_pecho']},comulgar:{n:'Comulgar',entra:['comulgar','inclinacion']},
 banco_rezar:{n:'Rezar sentado',...SENTADO(['rezar_sentado',14],['misa_sentado',9]),tarea:'banco',banco:true},banco_misa:{n:'Escuchar sentado',...SENTADO('misa_sentado'),tarea:'banco',banco:true},
 banco_pie:{n:'Quedarse de pie en el banco',entra:[],bucle:['misa_de_pie'],tarea:'banco',banco:true},
 banco_rito:{n:'Seguir la misa',entra:[['misa_de_pie',10],'sentarse'],bucle:[['misa_sentado',18]],sale:['levantarse',['misa_de_pie',3]],tarea:'banco',banco:true},
 abdominales:{n:'Abdominales',...SUELO('abdominales'),tarea:'deporte'},flexiones:{n:'Flexiones',...SUELO('flexiones'),tarea:'deporte'},sentadillas:{n:'Sentadillas',bucle:['sentadillas'],tarea:'deporte'},
 tijera:{n:'Saltos de tijera',bucle:['saltos_tijera'],tarea:'deporte'},estirar:{n:'Estirar',bucle:[['estirar_lateral',10],['estirar_muslo',8],['rotar_tronco',7.2]],tarea:'deporte'},
 musica:{n:'Escuchar música',bucle:['escuchar_musica'],tarea:'sofá'},bailar:{n:'Bailar',bucle:[['bailar_suelto',8],['bailar_twist',8]],tarea:'deporte'}}
/** Llevar algo andando: dos clips y la velocidad a la que se capturó el paso. */
export const PORTES={cirio_izq:'Cirio · mano izquierda',cirio_der:'Cirio · mano derecha',cruz:'Cruz',farol:'Farol',estandarte:'Estandarte',tambor:'Tambor',bombo:'Bombo',platillos:'Platillos',corneta:'Corneta',clarinete:'Clarinete',gaita:'Gaita',trono_izq:'Varal al hombro izquierdo',trono_der:'Varal al hombro derecho'}
/** Lo que se hace con el balón. balon: qué manda en él durante el clip. */
export const BALON={control:{n:'Pared y control',pasos:[['espera',.75,'fuera'],['futbol_control']]},banda:{n:'Saque de banda',pasos:[['recoger_suelo',0,'coge'],['futbol_saque_banda']]},lanzar:{n:'Lanzar',pasos:[['recoger_suelo',0,'coge'],['balon_lanzar']]},botar:{n:'Botar el balón',pasos:[['recoger_suelo',0,'coge'],['balon_botar',6.4]]},gol:{n:'Celebrar un gol',pasos:[['futbol_celebrar_gol',2.3,'quieto']]}}
/** Trayecto de la L1 visto desde dentro: [segundo en que empieza, qué hace el viajero]. */
export const VIAJE=[[0,'validar_billete'],[2.1,'autobus_de_pie'],[7.2,'autobus_frenazo'],[9.4,'autobus_de_pie'],[11,'asiento'],[19.5,'pulsar_parada'],[21.4,'autobus_de_pie']],VIAJE_FIN=24
/** Avance del autobús: [segundos, metros por segundo]. Arranca, frena en un paso, sigue y llega a la parada. */
const V=[[0,0],[2.1,0],[5,7.4],[7.2,7.8],[8.3,1.2],[8.8,1.2],[11,6.4],[19.5,7.6],[23.2,0],[24,0]]
export function velocidadBus(t){for(let i=1;i<V.length;i++)if(t<V[i][0]){const [a,v]=V[i-1],[b,w]=V[i];return v+(w-v)*(t-a)/(b-a)}return 0}
export const metrosBus=(a,b)=>{let s=0;for(let t=a;t<b;t+=.02)s+=velocidadBus(t+.01)*.02;return s}
/** Cuál es el banco más cercano y por qué lado se entra. B: cajas [x0,,z0,x1,,z1] de capilla45/datos45.mjs */
export function bancoCerca(p,B){let m=2.4,r=null;for(const b of B){const izq=b[3]<0,x=izq?b[3]:b[0],z=Math.min(Math.max(p.z,b[2]),b[5]),d=Math.hypot(p.x-x,p.z-z);if(d<m){m=d;r={b,izq}}}return r}
