// Opciones gráficas de la 0.38: perfil, siete ajustes independientes y tipo de cámara.
import {AJUSTES,PERFILES} from './grafico/presets.mjs'
import {AJUSTES41} from './mise41/ajustes.js'
const GL={'Sombras':'Sombras','Reflejos':'Reflexos','Vegetación':'Vexetación','Distancia de visión':'Distancia de visión','Texturas':'Texturas','Postprocesado':'Posprocesado','Resolución':'Resolución',
 'No':'Non','Básicas':'Básicas','Suaves':'Suaves','Penumbra física':'Penumbra física','Cielo':'Ceo','Cielo y ría':'Ceo e ría','Ría y charcos':'Ría e pozas','Máximos':'Máximos','Simple':'Simple','Media':'Media','Completa':'Completa','Máxima':'Máxima',
 'Corta':'Curta','Larga':'Longa','Total':'Total','512 con mezcla':'512 con mestura','Mínimo':'Mínimo','Suavizado':'Suavizado','Suavizado y oclusión':'Suavizado e oclusión','Completo':'Completo','Nativa':'Nativa','65 %':'65 %','Suavizado de bordes':'Suavizado de bordos','Solo final':'Só final','2 muestras':'2 mostras','4 muestras':'4 mostras','Agua':'Auga','Sencilla':'Sinxela','Lluvia y charcos':'Chuvia e pozas','Ligera':'Lixeira','Animación a distancia':'Animación a distancia','Muy cerca':'Moi preto','Cerca':'Preto','Lejos':'Lonxe'}
export function opciones38({prefs,field,game,settings,open,id,t}){
 const tr=s=>t(s,GL[s]??s),aplicar=()=>{settings();game.quality(prefs.q,prefs)}
 const perfil=field(t('Calidad gráfica','Calidade gráfica'),prefs.perfil38==='custom'?'custom':prefs.q,'select',
  [['auto','Auto'],['minimal',t('Muy bajo','Moi baixo')],['low',t('Bajo','Baixo')],['medium',t('Medio','Medio')],['high','Alto'],['ultra','Ultra'],['custom',t('Personalizado','Personalizado')]])
 perfil.dataset.id='perfil38'
 perfil.onchange=()=>{
  if(perfil.value==='custom'){
   const base=PERFILES[prefs.q]??PERFILES[['low','medium','high','ultra'][game.graficos.ajustes.nivel]]??PERFILES.high
   prefs.perfil38='custom';if(prefs.q==='auto')prefs.q=game.graficos.ajustes.q;for(const k in AJUSTES)prefs[k]??=base[k]
  }else{prefs.perfil38=prefs.q=perfil.value;for(const k in AJUSTES)delete prefs[k]}
  aplicar();open(id)
 }
 if(prefs.perfil38==='custom')for(const [k,[nombre,valores]] of Object.entries(AJUSTES)){
  const s=field(tr(nombre),prefs[k]??PERFILES.high[k],'select',(k==='resolucion38'?[4,0,1,2,3]:k==='suavizado38'?[0,1,3]:[0,1,2,3]).map(i=>[i,tr(valores[i])]))
  s.dataset.id=k;s.onchange=()=>{prefs[k]=Number(s.value);aplicar()}
 }
 const ad=field(t('Resolución adaptable','Resolución adaptable'),Number(prefs.adaptable38??1),'select',[[1,t('Sí','Si')],[0,t('No','Non')]])
 ad.dataset.id='adaptable38';ad.onchange=()=>{prefs.adaptable38=Number(ad.value);aplicar()}
 const fps=field(t('Imágenes por segundo','Imaxes por segundo'),Number(prefs.fps39??0),'select',[[0,t('Las de la pantalla','As da pantalla')],[30,'30'],[60,'60'],[90,'90'],[120,'120']])
 fps.dataset.id='fps39';fps.onchange=()=>{prefs.fps39=Number(fps.value);aplicar()}
 const ene=field(t('Energía','Enerxía'),prefs.energia39??'equilibrado','select',[['equilibrado',t('Equilibrado','Equilibrado')],['eficiencia',t('Ahorro · menos calor y batería','Aforro · menos calor e batería')],['maximo',t('Máximo rendimiento','Máximo rendemento')]])
 ene.dataset.id='energia39';ene.onchange=()=>{prefs.energia39=ene.value;aplicar()}
 const cam=field(t('Cámara','Cámara'),prefs.camara38==='calle'?'tercera':prefs.camara38??'iso','select',[['iso',t('Isométrica (gestión)','Isométrica (xestión)')],['persp',t('Ciudad en perspectiva','Cidade en perspectiva')],['tercera',t('Tercera persona (explorar a pie)','Terceira persoa (explorar a pé)')]])
 cam.dataset.id='camara38';cam.onchange=()=>{prefs.camara38=cam.value;settings();game.camara(cam.value);open(id)}
 // 0.39 · ajustes de la tercera persona. Se guardan con el resto de preferencias, aparte de la partida.
 const v=k=>prefs['t41_'+k]??AJUSTES41[k],pon=(k,n)=>{prefs['t41_'+k]=n;game.tercera?.ajustar?.(k,n);settings()}
 const lista=(k,titulo,valores)=>{const s=field(titulo,v(k),'select',valores.some(([n])=>n===v(k))?valores:[[v(k),String(Math.round(v(k)*100)/100)],...valores]);s.dataset.id='t41-'+k;s.onchange=()=>pon(k,Number(s.value))}
 lista('fov',t('A pie · campo de visión','A pé · campo de visión'),[[50,'50°'],[56,'56°'],[62,'62°'],[70,'70°'],[80,'80°'],[90,'90°']])
 lista('distancia',t('A pie · distancia','A pé · distancia'),[[2,t('Cerca','Preto')],[3.6,t('Normal','Normal')],[5.2,t('Lejos','Lonxe')],[7.5,t('Muy lejos','Moi lonxe')]])
 lista('altura',t('A pie · altura de la cámara','A pé · altura da cámara'),[[1.3,t('Baja','Baixa')],[1.52,t('Normal','Normal')],[1.8,t('Alta','Alta')]])
 lista('hombro',t('A pie · lado','A pé · lado'),[[.32,t('Hombro derecho','Ombro dereito')],[0,t('Centrada','Centrada')],[-.32,t('Hombro izquierdo','Ombro esquerdo')]])
 lista('sensibilidad',t('A pie · sensibilidad','A pé · sensibilidade'),[[.5,t('Lenta','Lenta')],[1,t('Normal','Normal')],[1.5,t('Rápida','Rápida')],[2.2,t('Muy rápida','Moi rápida')]])
 lista('invertir',t('A pie · invertir eje vertical','A pé · inverter eixe vertical'),[[0,t('No','Non')],[1,t('Sí','Si')]])
 lista('captura',t('A pie · ratón','A pé · rato'),[[1,t('Capturar al hacer clic','Capturar ao premer')],[0,t('Arrastrar para mirar','Arrastrar para mirar')]])
}
