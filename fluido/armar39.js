// Deja un tejado listo para abrirse sin parones usando solo la interfaz pública de tejados.js, que está protegido por firma.
// Lo abre una millonésima (sus materiales reciben los planos de corte y la cubierta pasa a medio desvanecer), ensaya la
// cubierta en ese estado, y lo vuelve a cerrar en el acto. Los muros se ensayan después, uno por turno.
const mallas=l=>{const r=[];for(const o of l)o?.traverse(m=>{if(m.isMesh)r.push(m)});return r}
export function armar(roofs,id,{tapas,cortadas},ensayar,cam){
 if(roofs.abierto(id)||roofs.activo(id))return []
 roofs.toggle(id,true);roofs.update(1e-6,cam);ensayar(mallas(tapas()));roofs.toggle(id,false);roofs.update(1,cam)
 return [()=>ensayar(mallas(tapas())),...mallas(cortadas()).map(m=>()=>ensayar([m]))]
}
export const enMarcha=roofs=>roofs.lista().some(e=>roofs.progreso(e.id)!==(e.abierto?1:0))
