export function personalidad(n){
 n.rasgo??=['Sociable','Deportista','Reservado','Curioso'][n.id%4]
 n.preferencia??=n.rol==='cofrade'?'Culto':n.corre?'Ejercicio':['Terraza','Jardines','Lectura','Paseo'][n.id%4]
 n.relaciones??={}
 n.historial??=[]
}
export function anotar(n,t,evento){
 n.historial.push([Math.round(t),evento])
 if(n.historial.length>10)n.historial.shift()
}
export function vinculo(a,b){
 if(a.mundo?.familia?.[b.id])return a.mundo.familia[b.id].parentesco
 if(a.grupo==='pareja'&&a.pareja===b.id)return 'Pareja'
 if(a.familia&&a.familia===b.familia)return 'Familia'
 const v=a.relaciones[b.id]?.valor??0
 if(v<0)return 'Tensión'
 if(v>=75)return 'Mejor amistad'
 if(v>=32||a.amigos?.includes(b.id)&&a.pareja===b.id)return 'Amistad'
 if(v)return 'Conocido'
 if(a.trabajo&&a.trabajo===b.trabajo)return 'Compañero'
 if(a.hogar===b.hogar)return 'Vecino'
 return 'Desconocido'
}
export function encuentro(a,b,t,valor=10){
 for(const [u,v] of [[a,b],[b,a]]){
  const r=u.relaciones[v.id]??={valor:0,veces:0}
  r.valor=Math.max(-60,Math.min(100,r.valor+valor));r.veces++;r.ultimo=t
  u.afecto=valor<0?-1:1;u.hasta=t+55
  if(u.necesidades)u.necesidades.Social=Math.min(100,u.necesidades.Social+Math.max(1,valor))
  anotar(u,t,(valor<0?'Desacuerdo con ':'Charla con ')+v.nombre)
 }
}
