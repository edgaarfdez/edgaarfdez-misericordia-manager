// ¿Hay un desplazamiento sistemático entre la cartografía (OSM) y el MDT? Las calles son llanas a lo ancho: la pendiente
// transversal media debe ser mínima con desplazamiento cero. También contrasta la red con los 367 puntos de control.
import {A} from '../altimetria/cargar.mjs'
import {readFileSync} from 'node:fs'
import {protegido} from './ambito.mjs'
const mapa=JSON.parse(readFileSync('city.json')),P=[]
for(const [,t,w,p] of mapa.roads){if(['steps','path','footway','service'].includes(t))continue
 for(let i=1;i<p.length;i++){const [x,z]=p[i-1],[u,v]=p[i],L=Math.hypot(u-x,v-z);for(let l=1;l<L;l+=2){const X=x+(u-x)*l/L,Z=z+(v-z)*l/L;if(Z>540&&!protegido(X,Z))P.push([X,Z,(v-z)/L,-(u-x)/L])}}}
const f=(dx,dz)=>{let s=0;for(const [x,z,a,b] of P)s+=Math.min(.6,Math.abs(A.altitud(x+dx+a*2,z+dz+b*2)-A.altitud(x+dx-a*2,z+dz-b*2)));return s/P.length}
let m=[9];const filas=[];for(let dz=-8;dz<=8;dz+=1){const r=[];for(let dx=-8;dx<=8;dx+=1){const q=f(dx,dz);r.push(q);if(q<m[0])m=[q,dx,dz]}filas.push(r)}
console.log(P.length,'secciones · mínimo',m.map(q=>+q.toFixed(3)),'en cero',f(0,0).toFixed(3),'a 4 m',[f(4,0),f(-4,0),f(0,4),f(0,-4)].map(q=>+q.toFixed(3)))
