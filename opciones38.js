// Opciones gráficas de la 0.38: perfil, siete ajustes independientes y tipo de cámara.
import {AJUSTES,PERFILES} from './grafico/presets.mjs'
const GL={'Sombras':'Sombras','Reflejos':'Reflexos','Vegetación':'Vexetación','Distancia de visión':'Distancia de visión','Texturas':'Texturas','Postprocesado':'Posprocesado','Resolución':'Resolución',
 'No':'Non','Básicas':'Básicas','Suaves':'Suaves','Penumbra física':'Penumbra física','Cielo':'Ceo','Cielo y ría':'Ceo e ría','Ría y charcos':'Ría e pozas','Máximos':'Máximos','Simple':'Simple','Media':'Media','Completa':'Completa','Con hierba':'Con herba',
 'Corta':'Curta','Larga':'Longa','Total':'Total','512 con mezcla':'512 con mestura','Mínimo':'Mínimo','Suavizado':'Suavizado','Suavizado y oclusión':'Suavizado e oclusión','Completo':'Completo','Nativa':'Nativa'}
export function opciones38({prefs,field,game,settings,open,id,t}){
 const tr=s=>t(s,GL[s]??s),aplicar=()=>{settings();game.quality(prefs.q,prefs)}
 const perfil=field(t('Calidad gráfica','Calidade gráfica'),prefs.perfil38==='custom'?'custom':prefs.q,'select',
  [['auto','Auto'],['low',t('Bajo','Baixo')],['medium',t('Medio','Medio')],['high','Alto'],['ultra','Ultra'],['custom',t('Personalizado','Personalizado')]])
 perfil.dataset.id='perfil38'
 perfil.onchange=()=>{
  if(perfil.value==='custom'){
   const base=PERFILES[prefs.q]??PERFILES[['low','medium','high','ultra'][game.graficos.ajustes.nivel]]??PERFILES.high
   prefs.perfil38='custom';if(prefs.q==='auto')prefs.q=game.graficos.ajustes.q;for(const k in AJUSTES)prefs[k]??=base[k]
  }else{prefs.perfil38=prefs.q=perfil.value;for(const k in AJUSTES)delete prefs[k]}
  aplicar();open(id)
 }
 if(prefs.perfil38==='custom')for(const [k,[nombre,valores]] of Object.entries(AJUSTES)){
  const s=field(tr(nombre),prefs[k]??PERFILES.high[k],'select',valores.map((v,i)=>[i,tr(v)]))
  s.dataset.id=k;s.onchange=()=>{prefs[k]=Number(s.value);aplicar()}
 }
 const ad=field(t('Resolución adaptable','Resolución adaptable'),Number(prefs.adaptable38??1),'select',[[1,t('Sí','Si')],[0,t('No','Non')]])
 ad.dataset.id='adaptable38';ad.onchange=()=>{prefs.adaptable38=Number(ad.value);aplicar()}
 const cam=field(t('Cámara','Cámara'),prefs.camara38??'iso','select',[['iso',t('Isométrica','Isométrica')],['persp',t('Ciudad en perspectiva','Cidade en perspectiva')],['calle',t('A pie de calle','A pé de rúa')]])
 cam.dataset.id='camara38';cam.onchange=()=>{prefs.camara38=cam.value;settings();game.camara(cam.value)}
}
