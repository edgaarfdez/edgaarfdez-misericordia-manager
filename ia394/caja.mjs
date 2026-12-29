// Cada sesión conserva eventos compactos, sin perfiles de jugadores ni datos de entrada.
export function cajaNegra(capacidad=512){
 const buffer=new Array(capacidad)
 let total=0,t=0,ultimoPico=-1000
 function registrar(tipo,id=0,detalle='',p){
  const k=total++%capacidad
  const e=buffer[k]??={}
  e.numero=total;e.t=Math.round(t*100)/100;e.tipo=tipo;e.id=id
  e.detalle=String(detalle).slice(0,128)
  e.x=Number.isFinite(p?.x)?Math.round(p.x*100)/100:null
  e.z=Number.isFinite(p?.z)?Math.round(p.z*100)/100:null
 }
 function leer(){
  return Array.from({length:Math.min(capacidad,total)},(_,i)=>({...buffer[(Math.max(0,total-capacidad)+i)%capacidad]}))
 }
 function pico(ms,ahora){
  if(ms>80&&ahora-ultimoPico>1000){ultimoPico=ahora;registrar('fotograma',0,Math.round(ms)+' ms')}
 }
 return {registrar,leer,pico,reloj:v=>{t=v}}
}
export function escuchar(c,win){
 const error=e=>c.registrar(e.error?'excepción':'carga',0,e.error?.message||e.target?.tagName||e.message)
 const promesa=e=>c.registrar('promesa',0,e.reason?.message||'rechazada')
 const accion=e=>{
  const id=e.target?.closest?.('[data-id]')?.dataset.id
  if(id)c.registrar('acción',0,id)
 }
 win.addEventListener('error',error,{capture:true})
 win.addEventListener('unhandledrejection',promesa)
 win.addEventListener('click',accion,{capture:true})
 return ()=>{
  win.removeEventListener('error',error,{capture:true})
  win.removeEventListener('unhandledrejection',promesa)
  win.removeEventListener('click',accion,{capture:true})
 }
}
export function exportar(datos){
 const url=URL.createObjectURL(new Blob([JSON.stringify(datos,null,2)],{type:'application/json'}))
 const a=document.createElement('a')
 a.download='Viveiro-diagnostico-0394.json';a.href=url;a.click()
 setTimeout(()=>URL.revokeObjectURL(url),1200)
}
