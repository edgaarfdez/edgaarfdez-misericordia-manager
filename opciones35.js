const perfiles={
 low:[50,25,24,36,180,0,0,.8,0],
 medium:[172,60,45,70,260,1,1,1,1],
 high:[300,120,67,92,350,1,1,1,1],
 ultra:[600,240,94,125,510,1,1,1,1]
}
const campos=['densidad','traficoMeta','detalle35','vehiculos35','distancia35','vegetacion35','reflejos35','resolucion35','sombras35']
export function opciones35({prefs,field,game,settings,open,t}){
 const perfil=field(t('Perfil de ciudad','Perfil de cidade'),prefs.perfil35||'auto','select',[
  ['auto','Auto'],['low','Reducido'],['medium','Normal'],['high','Alto'],['ultra','Ultra'],['custom','Personalizado']])
 perfil.dataset.id='perfil35'
 const aplicar=()=>{settings();game.quality(prefs.q,prefs)}
 perfil.onchange=()=>{
  const k=prefs.perfil35=perfil.value
  if(k!=='custom'){
   // 0.38: la calidad de imagen se elige aparte (opciones38.js); aquí solo población, tráfico y detalle
   campos.slice(2,5).forEach((v,i)=>{prefs[v]=(perfiles[k]||perfiles.medium)[i+2]})
  }
  aplicar();open('layers')
 }
 if(prefs.perfil35!=='custom')return
 const metros=arr=>arr.map(n=>[n,n+' m'])
 const lista=[
  [t('Población','Poboación'),[50,150,172,300,600,1000].map(n=>[n,n])],
  [t('Objetivo de tráfico','Obxectivo de tráfico'),[25,60,120,240].map(n=>[n,n])],
  [t('Detalle peatonal','Detalle peonil'),metros([24,45,67,94])],
  ['Detalle vial',metros([36,70,92,125])],
  ['Vista urbana',metros([180,260,350,510])]
  ]
 lista.forEach(([label,ops],i)=>{
  const k=campos[i],sel=field(label,prefs[k]??perfiles.medium[i],'select',ops)
  sel.dataset.id=k;sel.onchange=()=>{prefs[k]=Number(sel.value);aplicar()}
 })
}
