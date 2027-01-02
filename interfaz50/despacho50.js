// Despacho de la Cofradía: agrupa las secciones de gestión que ya existían en una sola ventana con índice. El contenido lo siguen dibujando sus módulos.
import {Church,Users,ScrollText,CalendarDays,Footprints,Landmark,Package,House,Handshake,Bell,ArrowRight} from 'lucide'
const GRUPOS=t=>[
 ['centro',t('Resumen','Resumo'),Church,['centro']],
 ['people',t('Cofrades','Confrades'),Users,['people','registro','turnos']],
 ['junta',t('Gobierno','Goberno'),ScrollText,['junta','actas','asamblea']],
 ['agenda',t('Actos y cultos','Actos e cultos'),CalendarDays,['agenda','citas','sacristia','ensayo']],
 ['plan',t('Procesiones','Procesións'),Footprints,['plan']],
 ['money',t('Tesorería','Tesouraría'),Landmark,['money','cuentas','taller']],
 ['assets',t('Patrimonio','Patrimonio'),Package,['assets','pedidos','shop']],
 ['instalaciones',t('Sedes','Sedes'),House,['instalaciones','place','casa']],
 ['cofradias',t('Otras cofradías','Outras confrarías'),Handshake,['cofradias']],
 ['avisos',t('Notificaciones','Notificacións'),Bell,['avisos']]]
const TODAS=new Set(GRUPOS(a=>a).flatMap(g=>g[3]))
export const esCofradia=id=>TODAS.has(id)
export function crearDespacho({nav,t,el,button,title,abrir,estado,avanzar,stamp}){
 let sello=''
 const grupo=id=>GRUPOS(t).find(g=>g[3].includes(id))
 function pinta(id,s){
  const si=esCofradia(id);nav.hidden=!si;document.body.classList.toggle('despacho',si);if(!si){sello='';return}
  const nuevos=s.hermandad.avisos.filter(a=>!a.leido).length,g=grupo(id)[0],k=[g,nuevos,s.week,s.year,!!s.junta.pendiente,t('es','gl')].join();if(k===sello)return;sello=k
  nav.replaceChildren();nav.setAttribute('aria-label',t('Despacho de la Cofradía','Despacho da Confraría'))
  const c=el(nav,'div',null,'cabecera50');el(c,'i',null,'escudo34');el(c,'b',t('Despacho de la Cofradía','Despacho da Confraría'))
  for(const [k,n,i] of GRUPOS(t)){const b=button(nav,n,i,()=>abrir(k),'desp-'+k,k===g?'actual':'');b.removeAttribute('title');if(k===g)b.setAttribute('aria-current','page');if(k==='avisos'&&nuevos)el(b,'em',nuevos);if(k==='junta'&&s.junta.pendiente)el(b,'em','1')}
  const f=el(nav,'div',null,'semana50');el(f,'span',t('Semana ','Semana ')+s.week+t(' de 52',' de 52'));el(f,'small',stamp(s));button(f,t('Avanzar semana','Avanzar semana'),ArrowRight,avanzar,'next','cta')
 }
 function pestanas(panel,id){
  const g=esCofradia(id)&&grupo(id);if(!g||g[3].length<2)return
  const d=el(panel,'div',null,'pestanas50');d.setAttribute('role','tablist')
  for(const k of g[3]){const b=el(d,'button',title(k));b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-selected',String(k===id));b.dataset.id='pes-'+k;b.onclick=()=>abrir(k)}
 }
 return {pinta,pestanas,hermanas:(a,b)=>esCofradia(a)&&a!==b&&grupo(a)[3].includes(b)}
}
