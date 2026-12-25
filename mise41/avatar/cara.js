// Viveiro Humano · expresión facial: emociones, parpadeo, mirada y movimiento de labios a partir del texto. Solo dibuja; qué siente cada uno lo decide el juego.
/** Mezclas de formas por emoción. Contenidas a propósito: a dos metros se leen y de cerca no son una mueca. */
export const EMOCIONES={
 neutra:{},alegre:{sonrisa:.62,ojos_entornados:.22,ceja_izq_sube:.10,ceja_der_sube:.10},risa:{sonrisa:.95,boca_abre:.38,ojos_entornados:.55,labio_sube:.20},sonrisa_leve:{sonrisa:.32,ojos_entornados:.08},
 triste:{boca_triste:.55,cejas_centro_sube:.75,parpado_izq:.16,parpado_der:.16},llanto:{boca_triste:.85,cejas_centro_sube:.95,ojos_entornados:.70,boca_ancha:.25,labios_separan:.35},
 enfado:{cejas_bajan:.85,ojos_entornados:.30,labios_aprietan:.50,nariz_arruga:.25},preocupacion:{cejas_centro_sube:.60,cejas_bajan:.25,labios_aprietan:.30},
 sorpresa:{ceja_izq_sube:.85,ceja_der_sube:.85,ojos_abiertos:.75,boca_abre:.42},miedo:{cejas_centro_sube:.85,ceja_izq_sube:.35,ceja_der_sube:.35,ojos_abiertos:.85,boca_ancha:.45,labios_separan:.40},
 cansancio:{parpado_izq:.38,parpado_der:.38,boca_triste:.15},aburrimiento:{parpado_izq:.26,parpado_der:.26,boca_triste:.22,ceja_izq_sube:.12},asco:{nariz_arruga:.85,labio_sube:.55,ojos_entornados:.35,cejas_bajan:.35},
 recogimiento:{parpado_izq:.55,parpado_der:.55,mira_abajo:.55},rezo:{parpado_izq:.97,parpado_der:.97},duda:{ceja_izq_sube:.65,cejas_bajan:.12,labios_aprietan:.28},esfuerzo:{ojos_entornados:.55,cejas_bajan:.55,boca_ancha:.45,labios_aprietan:.45},
 bostezo:{boca_abre:.80,ojos_entornados:.75,cejas_centro_sube:.35},dormido:{parpado_izq:1,parpado_der:1},
}
export const VISEMAS={
 _:{},a:{boca_abre:.62,boca_ancha:.10},e:{boca_abre:.34,boca_ancha:.38,labios_separan:.25},i:{boca_abre:.16,boca_ancha:.55,labios_separan:.40},o:{boca_abre:.44,labios_redondos:.55},u:{boca_abre:.16,labios_redondos:.88},
 m:{labios_aprietan:.70},f:{labio_sube:.22,boca_abre:.10,labios_aprietan:.25},l:{boca_abre:.26,labios_separan:.25},s:{boca_abre:.08,boca_ancha:.28,labios_separan:.45},c:{boca_abre:.20,labios_separan:.20},ch:{boca_abre:.14,labios_redondos:.45,labios_separan:.35},r:{boca_abre:.22,labios_separan:.30},
}
const LETRA={a:'a',e:'e',i:'i',y:'i',o:'o',u:'u',w:'u',m:'m',b:'m',p:'m',v:'m',f:'f',l:'l',n:'l',ñ:'l',d:'l',t:'l',s:'s',z:'s',c:'c',k:'c',q:'c',g:'c',j:'c',x:'ch',r:'r',h:null}
/** Texto en castellano o gallego → lista de [visema, segundos]. */
export function visemas(texto,ritmo=1){
 const s=texto.toLowerCase().normalize('NFD').replace(/n\u0303/g,'ñ').replace(/[\u0300-\u036f]/g,''),o=[]
 for(let i=0;i<s.length;i++){const c=s[i],d=s[i+1];if(c==='c'&&d==='h'){o.push(['ch',.095]);i++;continue}if(c==='l'&&d==='l'){o.push(['i',.07]);i++;continue}if(c==='q'&&d==='u'){o.push(['c',.06]);i++;continue}
  if(/[aeiouy]/.test(c))o.push([LETRA[c],.105]);else if(LETRA[c])o.push([LETRA[c],.062]);else if(c===' ')o.push(['_',.045]);else if(/[,;:]/.test(c))o.push(['_',.24]);else if(/[.!?…]/.test(c))o.push(['_',.42])}
 o.push(['_',.12]);return o.map(([v,t])=>[v,t/ritmo])}
const acerca=(a,b,k)=>a+(b-a)*k
export class Cara{
 /** modelo: escena de una cabeza con formas faciales. semilla: para que nadie parpadee a la vez. */
 constructor(modelo,semilla=Math.random()*1e6){this.mallas=[];modelo.traverse(o=>{if(o.morphTargetDictionary)this.mallas.push(o)});this.v={};this.emo={};this.peso=0;this.n=semilla|0;this.t=0;this.par=1+this.azar()*3;this.cierre=0;this.doble=false;this.ojo=[0,0];this.meta=[0,0];this.sac=.5;this.voz=null;this.vis={};this.k=0}
 get tiene(){return this.mallas.length>0}
 azar(){this.n=(Math.imul(this.n^this.n>>>15,0x2c1b3c6d)+0x6d2b79f5)|0;return((this.n^this.n>>>13)>>>0)/4294967296}
 /** Emoción con intensidad 0..1. Cambia en unas décimas, nunca de golpe. */
 siente(nombre,intensidad=1){if(!EMOCIONES[nombre])throw Error('Emoción desconocida: '+nombre);this.nombre=nombre;this.objetivo={};for(const k in EMOCIONES[nombre])this.objetivo[k]=EMOCIONES[nombre][k]*intensidad;return this}
 /** Dirección de los ojos respecto a la cara, en radianes: + a su izquierda, + arriba. Se limita a lo que gira un ojo. */
 mira(lado,alto){const c=(x,m)=>Math.max(-m,Math.min(m,x));this.fija=true;this.meta=[c(lado,.49),c(alto,.38)];return this}
 vaga(){this.fija=false;return this}
 /** Mueve los labios con un texto. Devuelve la duración en segundos. */
 dice(texto,ritmo=1){this.voz={L:visemas(texto,ritmo),i:0,t:0};return this.voz.L.reduce((a,b)=>a+b[1],0)}
 calla(){this.voz=null}
 get habla(){return !!this.voz}
 avanza(dt){
  this.t+=dt;const o=this.objetivo||{},m={},k=1-Math.exp(-5.5*dt)
  for(const n of new Set([...Object.keys(this.emo),...Object.keys(o)])){this.emo[n]=acerca(this.emo[n]||0,o[n]||0,k);if(this.emo[n]>.002)m[n]=this.emo[n];else delete this.emo[n]}
  // parpadeo: 0,13 s, cada 2–6 s, a veces doble; al hablar algo más
  if((this.par-=dt)<=0&&!this.cierre)this.cierre=1e-4
  if(this.cierre){this.cierre+=dt;const u=this.cierre/.17,b=u<.35?u/.35:Math.max(0,1-(u-.35)/.65);m.parpado_izq=Math.max(m.parpado_izq||0,b);m.parpado_der=Math.max(m.parpado_der||0,b);if(m.ojos_entornados)m.ojos_entornados*=1-b;if(m.ojos_abiertos)m.ojos_abiertos*=1-b;if(u>=1){this.cierre=0;this.par=this.azar()<.14?.12:(1.8+this.azar()*4.2)*(this.voz?.7:1)}}
  // ojos: saltos rápidos entre puntos, con pequeñas fijaciones
  if((this.sac-=dt)<=0){this.sac=.35+this.azar()*(this.fija?1.1:2.4);const r=this.fija?.045:.16;this.des=[(this.azar()-.5)*2*r,(this.azar()-.5)*r]}
  const q=1-Math.exp(-38*dt),d=this.des||[0,0],bx=this.fija?this.meta[0]:0,by=this.fija?this.meta[1]:0;this.ojo[0]=acerca(this.ojo[0],bx+d[0],q);this.ojo[1]=acerca(this.ojo[1],by+d[1],q)
  const [x,y]=this.ojo;m.mira_izq=Math.max(0,x/.489);m.mira_der=Math.max(0,-x/.489);m.mira_arriba=Math.max(0,y/.349);m.mira_abajo=Math.max(m.mira_abajo||0,-y/.419)
  // labios
  let w={};if(this.voz){const z=this.voz;z.t+=dt;while(z.i<z.L.length&&z.t>=z.L[z.i][1]){z.t-=z.L[z.i][1];z.i++}if(z.i>=z.L.length)this.voz=null;else w=VISEMAS[z.L[z.i][0]]}
  const kv=1-Math.exp(-19*dt);for(const n of new Set([...Object.keys(this.vis),...Object.keys(w)])){this.vis[n]=acerca(this.vis[n]||0,w[n]||0,kv);if(this.vis[n]>.003)m[n]=Math.min(1,(m[n]||0)*(n==='boca_abre'?.6:.8)+this.vis[n]);else delete this.vis[n]}
  this.aplica(m)}
 aplica(m){this.v=m;for(const o of this.mallas){const D=o.morphTargetDictionary,I=o.morphTargetInfluences;for(const n in D)I[D[n]]=m[n]||0}}
}
/** Qué cara acompaña a cada clip, si el juego no manda otra cosa. */
export const CARA_DE_CLIP={reir:'risa',sentado_reir:'risa',celebrar:'risa',saltar_alegria:'risa',futbol_celebrar_gol:'risa',andar_alegre:'alegre',andar_euforico:'risa',saludar_mano:'alegre',saludar_cerca:'alegre',despedirse:'alegre',abrazar:'alegre',saludo_dos_besos:'alegre',estrechar_mano:'sonrisa_leve',dar_la_paz:'sonrisa_leve',chocar_mano:'risa',pulgar_arriba:'alegre',llevarse_mano_pecho:'sonrisa_leve',aplaudir:'alegre',aplaudir_sentado:'alegre',posar:'alegre',posar_victoria:'risa',posar_grupo:'alegre',selfie:'alegre',
 tristeza:'triste',andar_triste:'triste',andar_abatido:'triste',llorar:'llanto',enfado:'enfado',discutir:'enfado',discutir_b:'enfado',preocupado:'preocupacion',disculparse:'preocupacion',consolar:'preocupacion',andar_timido:'preocupacion',sorpresa:'sorpresa',mano_a_la_cabeza:'sorpresa',tropezar:'sorpresa',recuperar_equilibrio:'miedo',pedir_ayuda:'miedo',aburrido:'aburrimiento',espera_impaciente:'aburrimiento',andar_cansado:'cansancio',recuperar_aliento:'esfuerzo',andar_anciano:'cansancio',autobus_dormido:'dormido',dormir_boca_arriba:'dormido',dormir_de_lado:'dormido',bostezar:'bostezo',estirarse:'bostezo',esprint:'esfuerzo',empujar_pesado:'esfuerzo',flexiones:'esfuerzo',abdominales:'esfuerzo',tiritar:'esfuerzo',andar_frio:'esfuerzo',rascarse_cabeza:'duda',negar:'duda',encogerse_hombros:'duda',
 rezar_de_pie:'recogimiento',rezar_sentado:'recogimiento',de_rodillas_rezando:'rezo',rezar_rosario:'recogimiento',rezar_rosario_sentado:'recogimiento',santiguarse:'recogimiento',agua_bendita:'recogimiento',venerar_beso:'recogimiento',golpe_pecho:'recogimiento',inclinacion:'recogimiento',genuflexion:'recogimiento',comulgar:'recogimiento'}
