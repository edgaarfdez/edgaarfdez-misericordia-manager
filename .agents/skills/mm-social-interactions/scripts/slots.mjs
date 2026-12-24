// Reserva atómica de huecos de interacción con caducidad (evita solapes y bloqueos).
export function reservas(){
 const m=new Map()
 return {pedir(huecos,quienes,ahora,ttl=60){
   for(const [k,v] of m)if(v.hasta<=ahora)m.delete(k)
   if(quienes.some(q=>[...m.values()].some(v=>v.q===q)))return null
   const libres=huecos.filter(h=>!m.has(h)).slice(0,quienes.length);if(libres.length<quienes.length)return null
   libres.forEach((h,i)=>m.set(h,{q:quienes[i],hasta:ahora+ttl}));return libres},
  soltar(q){for(const [k,v] of m)if(v.q===q)m.delete(k)}}
}
if(process.argv[1]===import.meta.filename){
 const r=reservas(),h=['banco1a','banco1b']
 const ok=r.pedir(h,[1,2],0)&&r.pedir(h,[3,4],1)===null&&r.pedir(['x','y'],[1,5],1)===null&&r.pedir(h,[3,4],61)
 if(!ok)throw Error();console.log('OK sin reservas dobles; caducan')
}
