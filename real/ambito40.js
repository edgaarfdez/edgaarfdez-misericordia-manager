// Ámbito de la reconstrucción de aceras: la villa. La orilla de la Misericordia (z<330) y el puente con sus
// estribos (rectángulo) conservan su geometría. Mismo límite que audit/urbano/ambito.json.
import zonas from './zonas40.json' with {type:'json'}
export const CAIDA=.137          // altura de bordillo: de la acera (198) a la calzada (61)
const R=[-135,-28,497]           // x0, x1, z1 del corredor del puente
export const EXPLANADA=[[-145.5,474],[-70.45,474],[-70.45,491.6],[-71.1,494.1],[-72.2,496.5],[-73.7,498.75],[-75.5,500.75],[-77.6,502.4],[-79.9,503.75],[-82.4,504.8],[-85.2,505.5],[-88.5,505.85],[-92,505.95],[-100.6,505.75],[-120,505.75],[-145.5,506]]
export const JARDIN=[[-232.22,518.08],[-222.44,514.09],[-209.36,509.92],[-189.79,508.25],[-145.4,506.65],[-145.4,478.23],[-188.78,476.69],[-219.24,480.95],[-238.28,487.15],[-257.28,495.47],[-261.16,499.1],[-260.45,500.7],[-256.83,508.87],[-250.01,524.25],[-249.54,525.32],[-246.14,523.88],[-233.66,518.55]]   // resto del parque (contorno OSM)
const FRENTE=[[-145.5,505.8],[-92,505.8],[-72,497],[-69,491],[-60,491],[-60,512],[-145.5,512]]
export function dentroPoligono(P,x,z){
 let ok=false
 for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[c,d]=P[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)ok=!ok}
 return ok
}
export const fueraExplanada=(x,z)=>!dentroPoligono(EXPLANADA,x,z)&&!dentroPoligono(JARDIN,x,z)
export const enFrente=(x,z)=>dentroPoligono(FRENTE,x,z)
// Patio de la estación y entorno del supermercado: el firme se rehace entero, sin césped ni bordillos antiguos
const ZONAS=zonas.map(p=>[p,Math.min(...p.map(a=>a[0])),Math.max(...p.map(a=>a[0])),Math.min(...p.map(a=>a[1])),Math.max(...p.map(a=>a[1]))])
export const enPatio=(x,z)=>ZONAS.some(([p,a,b,c,d])=>x>a&&x<b&&z>c&&z<d&&dentroPoligono(p,x,z))
function corta(p,f){
 const o=[]
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length],u=f(a),v=f(b)
  if(u<=0)o.push(a)
  if(u*v<0){const t=u/(u-v);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}
 }
 return o.length>2?o:[]
}
// Parte del triángulo que sigue siendo del viario original (zona protegida)
export function resto40(p){
 const r=[],sur=corta(p,([,z])=>z-330);if(sur.length)r.push(sur)
 let q=corta(p,([,z])=>330-z)
 for(const f of [([x])=>R[0]-x,([x])=>x-R[1],([,z])=>z-R[2]]){if(!q.length)break;q=corta(q,f)}
 if(q.length&&fueraExplanada(q.reduce((s,a)=>s+a[0],0)/q.length,q.reduce((s,a)=>s+a[1],0)/q.length))r.push(q)
 return r
}
resto40.dentro=(x,z)=>z<330||x>R[0]&&x<R[1]&&z<R[2]&&fueraExplanada(x,z)
