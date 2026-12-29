import {acceso,horarios} from './lugares.mjs'
import {empezar} from './vida.mjs'
export const precios={Agua:100,Pan:140,Café:180,Bocadillo:350,Jabón:260,Revista:320,Menú:1150,Provisiones:470,Entrada:680,Taller:300}
export const oferta={bar:['Bocadillo','Agua','Café'],café:['Café','Agua','Pan'],restaurante:['Menú','Agua'],súper:['Provisiones','Bocadillo','Agua','Jabón'],tienda:['Revista','Agua'],farmacia:['Jabón','Agua'],panadería:['Pan','Bocadillo'],cine:['Entrada','Agua'],colegio:['Taller'],estación:['Revista','Agua'],oficina:['Revista']}
export const euros=c=>(c/100).toFixed(2).replace('.',',')+' €'
export function caja(u,l,j){
 const dia=j.fecha.toISOString().slice(0,10),m=u.mundo
 const a=m.locales[l.id]??={visitas:0,ventas:0}
 if(a.dia!==dia){a.dia=dia;a.stock={}}
 return a
}
export function comprar(u,l,j,id){
 const m=u.mundo,precio=precios[id]
 if(m.interior!==l.id||!oferta[l.uso]?.includes(id))return 'No disponible'
 if(acceso(l,j,u))return 'Establecimiento cerrado'
 if(m.actividad)return 'Termina tu actividad'
 if(m.dinero<precio)return 'Saldo insuficiente'
 const a=caja(u,l,j)
 if((a.stock[id]??6)<1)return 'Agotado por hoy'
 const tarea={Entrada:'sesión',Taller:'clase'}[id]
 if(tarea){const error=empezar(u,tarea);if(error)return error}
 else if(id==='Provisiones')u.provisiones+=3
 else m.bolsa[id]=(m.bolsa[id]||0)+1
 a.stock[id]=(a.stock[id]??6)-1;a.ventas+=precio;m.dinero-=precio
 return ''
}
export function trabajar(u,l,j){
 if(!oferta[l.uso]||l.id!==u.mundo.interior||acceso(l,j,u)||j.min+30>horarios[l.uso][1]*60)return 'No queda un turno completo'
 return empezar(u,'turno',{local:l.id})
}
