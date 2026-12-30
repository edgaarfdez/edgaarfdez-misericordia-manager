// node --max-old-space-size=5000 cero/prueba/ruta.mjs salida.json → recorrido a pie por las zonas de Punto Cero, sacado de la red peatonal.
// Se recorre después con el controlador real en 3ª persona: node audit/mise41/recorrido.mjs salida.json carpeta
import {city,suelo} from '../../audit/escena29.mjs'
import {validar} from '../../rutas32.mjs'
import {escalinata} from '../../portales36.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const HITOS=[['muelle_paso',88,474],['muelle_rampa',45,470],['estacion',44,515],['cervantes_norte',62,532],['pescaderia',68,556],['cervantes_medio',58,585],['sf_pie',60,606],['sf_atrio',72,606],['cervantes_sur',72,690],['praza_maior',-51,575],
 ['casco',-31,640],['carlos_v',-75,520],['ribeira',-150,508],['puente_norte',-66,470],['puente_sur',-59,305],['casa_jugador',-70,14],['capilla',0,14]],
HITOS2=[['supermercado',200,545],['praza_lugo',-329,600],['parque_infantil',150,650],['chamorro',-222,826],['concepcionistas',-88,790],['constanza',-18,790],['e8_portal',84,757],['galceran',440,652]]
const red=validar(city.redPeatonal(),JSON.parse(readFileSync('pasos32.json')));escalinata(red,suelo)
// La red de los vecinos tiene tramos sueltos; el jugador pasa de uno a otro si están a menos de 3 m y a la misma cota
const N=new Map([...red.nodos].map(([k,n])=>[k,{...n,salidas:n.salidas.slice()}])),L0=[...N.values()].filter(n=>n.nivel!=='inferior'),casilla=new Map(),K=(x,z)=>Math.floor(x/3)+','+Math.floor(z/3)
for(const n of L0){const k=K(n.x,n.z);casilla.get(k)?.push(n)??casilla.set(k,[n])}
for(const n of L0)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const m of casilla.get(K(n.x+i*3,n.z+j*3))??[]){const d=Math.hypot(m.x-n.x,m.z-n.z);if(m!==n&&d<3&&Math.abs(m.y-n.y)<.35)n.salidas.push([m.id,d*1.6+1])}
const cerca=(x,z)=>L0.slice().sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0]
function ruta(a,b){const d=new Map([[a.id,0]]),p=new Map(),q=[[0,a.id]],v=new Set();while(q.length){q.sort((m,n)=>m[0]-n[0]);const [,k]=q.shift();if(v.has(k))continue;v.add(k);if(k===b.id)break;for(const [s,l] of N.get(k).salidas){const e=d.get(k)+l;if(e<(d.get(s)??1e9)){d.set(s,e);p.set(s,k);q.push([e,s])}}}
 const o=[];for(let k=b.id;k;k=p.get(k))o.push(N.get(k));return o.reverse()}
for(const [H,s] of [[HITOS,''],[HITOS2,'2']]){
 const P=H.map(([n,x,z])=>[n,cerca(x,z)]),R=[[P[0][0],+P[0][1].x.toFixed(2),+P[0][1].z.toFixed(2)]];let L=0
 for(let i=1;i<P.length;i++){const c=ruta(P[i-1][1],P[i][1]);let u=c[0];for(let j=1;j<c.length;j++){L+=Math.hypot(c[j].x-c[j-1].x,c[j].z-c[j-1].z);const fin=j===c.length-1;if(fin||Math.hypot(c[j].x-u.x,c[j].z-u.z)>2.6){R.push([fin?P[i][0]:P[i][0]+'·'+j,+c[j].x.toFixed(2),+c[j].z.toFixed(2)]);u=c[j]}}if(c.length<2)console.log('sin ruta a',P[i][0])}
 writeFileSync(process.argv[2].replace('.json',s+'.json'),JSON.stringify(R));console.log(R.length,'puntos',Math.round(L),'m',P.map(([n,q],i)=>n+' '+Math.hypot(q.x-H[i][1],q.z-H[i][2]).toFixed(1)).join(', '))
}
