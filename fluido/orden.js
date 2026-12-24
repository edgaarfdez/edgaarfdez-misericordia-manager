// Orden de dibujo de lo opaco: primero lo que tapa (edificios, muros, puente), después el suelo que queda detrás, luego la ría y al
// final el cielo. No cambia la imagen: la profundidad decide igual. Solo evita sombrear píxeles que otro va a cubrir.
const SUELO=/^(base|aceras40|explanada40|praza40|praza|paseo12|mise41|atrio)$|^Huerta|^Xardins/
export function ordenar(scene){
 scene.traverse(o=>{
  if(!o.isMesh||o.renderOrder||o.userData.orden!==undefined||[].concat(o.material).some(m=>m?.transparent))return
  const r=o.name==='Cielo'?4:o.name==='Landro'?3:SUELO.test(o.userData.suelo??'')?(o.userData.suelo==='base'?2:1):0
  o.userData.orden=r;if(r)o.renderOrder=r
 })
}
