const perfiles={
 low:[50,25,24,36,180,0,0,.8,0],
 medium:[172,60,45,70,260,1,1,1,1],
 high:[300,120,67,92,350,1,1,1,1],
 ultra:[600,240,94,125,510,1,1,1,1]
}
const campos=['densidad','traficoMeta','detalle35','vehiculos35','distancia35','vegetacion35','reflejos35','resolucion35','sombras35']
export function opciones35({prefs,field,game,settings,open,t}){
 const perfil=field(t('Perfil de ciudad','Perfil de cidade'),prefs.perfil35||prefs.q,'select',[
  ['auto','Auto'],['low','Reducido'],['medium','Normal'],['high','Alto'],['ultra','Ultra'],['custom','Personalizado']])
 perfil.dataset.id='perfil35'
 const aplicar=()=>{settings();game.quality(prefs.q,prefs)}
 perfil.onchange=()=>{
  const k=prefs.perfil35=perfil.value
  if(k!=='custom'){
   prefs.q=k
   campos.slice(2).forEach((v,i)=>{prefs[v]=(perfiles[k]||perfiles.medium)[i+2]})
   if(k==='auto')delete prefs.sombras35
  }
  aplicar();open('layers')
 }
 if(prefs.perfil35!=='custom')return
 const si=[[1,t('Sí','Si')],[0,'No']]
 const metros=arr=>arr.map(n=>[n,n+' m'])
 const lista=[
  [t('Población','Poboación'),[50,150,172,300,600].map(n=>[n,n])],
  [t('Objetivo de tráfico','Obxectivo de tráfico'),[25,60,120,240].map(n=>[n,n])],
  [t('Detalle peatonal','Detalle peonil'),metros([24,45,67,94])],
  ['Detalle vial',metros([36,70,92,125])],
  ['Vista urbana',metros([180,260,350,510])],
  [t('Vegetación dinámica','Vexetación dinámica'),si],[t('Reflejos','Reflexos'),si],
  [t('Resolución relativa','Resolución relativa'),[[.65,'65 %'],[.8,'80 %'],[1,'100 %']]],
  ['Sombras',si]]
 lista.forEach(([label,ops],i)=>{
  const k=campos[i],sel=field(label,prefs[k]??perfiles.medium[i],'select',ops)
  sel.dataset.id=k;sel.onchange=()=>{prefs[k]=Number(sel.value);aplicar()}
 })
}
