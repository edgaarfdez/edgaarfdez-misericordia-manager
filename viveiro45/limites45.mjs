// Límite jugable (0.45). El mapa termina donde acaba el terreno propio; aquí solo se avisa con tiempo y se nombra la salida.
export const BORDE=[[169.4,-168.4],[-585.13,134.96],[-251.92,963.73],[502.62,660.36]]
const L=BORDE.map((a,i)=>{const b=BORDE[(i+1)%4],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [a,[(b[1]-a[1])/l,-(b[0]-a[0])/l]]}),C=[-41,398]
/** Metros que faltan hasta salir del mapa (negativo, fuera) */
export const alBorde=(x,z)=>Math.min(...L.map(([a,n])=>{const s=Math.sign((C[0]-a[0])*n[0]+(C[1]-a[1])*n[1]);return s*((x-a[0])*n[0]+(z-a[1])*n[1])}))
// Salidas con destino conocido; las demás solo dicen que la zona termina
const SALIDAS=[[214.7,-55.3,'Covas'],[267,74.8,'a praia de Covas'],[261.4,60.7,'a praia de Covas'],[443.9,514.7,'Celeiro'],[435.8,494.5,'o porto de Celeiro']]
/** Aviso discreto: una vez al acercarse a menos de 16 m; se rearma al alejarse 30 m. */
export function avisoLimite(noticia,t=(a)=>a){
 let dado=false
 return (x,z)=>{const d=alBorde(x,z);if(d>30)dado=false;if(dado||d>16)return false;dado=true
  const s=SALIDAS.map(q=>[Math.hypot(q[0]-x,q[1]-z),q[2]]).sort((a,b)=>a[0]-b[0])[0]
  noticia(s[0]<45?t(`Aquí termina la zona jugable · la carretera sigue hacia ${s[1].replace('a praia','la playa').replace('o porto','el puerto')}`,`Aquí remata a zona xogable · a estrada segue cara a ${s[1]}`):t('Aquí termina la zona jugable','Aquí remata a zona xogable'));return true}
}
