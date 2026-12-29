// Unidades del motor: metros, segundos de marcha, hora local decimal.
export function recordar(n,t){
 const lista=n.memoria391??=[]
 if(lista.at(-1)?.nodo===n.nodo&&lista.at(-1).accion===n.actividad)return
 lista.push({nodo:n.nodo,accion:n.actividad??null,t})
 if(lista.length>8)lista.shift()
}
export function ocio(n,j,locales){
 if(n.conductor||j.hora<9||j.hora>=20||!locales.length)return
 const dia=j.fecha?.getUTCDate()??0
 const turno=Math.floor(j.hora/3)
 const recientes=n.memoria391?.slice(-3)??[]
 const afinidad=(n.id*17+dia*7+turno)%10
 if(j.lluvia<.5&&afinidad>=(j.festivo?5:2))return
 const opciones=locales.filter(p=>!recientes.some(m=>m.nodo===p.q.id))
 if(!opciones.length)return
 return opciones.find(p=>p.tipo==='cap'&&n.rol==='cofrade')??opciones[(n.id+dia+turno)%opciones.length]
}
export function velocidad(libre,maximo,reaccion){
 // v*t + v²/(2a) <= espacio disponible
 const a=2.7,b=a*reaccion
 return Math.min(maximo,Math.sqrt(b*b+2*a*Math.max(0,libre))-b)
}
export function giro(dif){
 const x=Math.min(1,Math.max(0,(Math.abs(dif)-.65)/1.8))
 return 1-x*x*(3-2*x)
}
export function expedicion(h){
 return h>=7&&h<21&&Math.floor(h)%2===1&&h%1<.5?Math.floor(h):null
}
