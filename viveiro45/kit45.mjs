// Convivencia con el kit urbano del 0.44 (rescate44/calle44.json, situación provisional): donde esta operación ya puso la pieza documentada, no se repite.
// calle44.json no se toca; basta quitar esta condición para recuperarlo todo.
import A from './abaixo45.json' with {type:'json'}
import S from './secciones45.json' with {type:'json'}
const N=new Set(S.map(([x,z])=>x+4096*z)),cerca=(l,x,z,r)=>l.some(q=>Math.hypot(q[0]-x,q[1]-z)<r)
export function cabe45([id,x,,z]){
 if(id==='FAROL_PARED')return !cerca(A.faroles,x,z,14)
 if(id.startsWith('TAPA')){
  if(id!=='TAPA_ACOMETIDA'&&cerca(A.registros,x,z,9))return false
  // Tapas medidas sobre la rasante anterior de las calles que ahora están niveladas: quedarían en el aire o enterradas
  const i=Math.floor(x/3)*3,j=Math.floor(z/3)*3;for(const a of [0,3])for(const b of [0,3])if(N.has(i+a+4096*(j+b)))return false
 }
 return true
}
