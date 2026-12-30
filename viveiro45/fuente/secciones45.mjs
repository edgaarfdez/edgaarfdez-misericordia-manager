// Sección transversal de las calles en ladera (0.45). Se empaqueta con esbuild (ver generar_secciones.mjs).
// En C8, G8 y H8 el MDT hace volcar la calle de lado. TODOS los nodos de 3 m del corredor (calzada, aceras y un nodo de margen) toman la cota del eje más
// cercano, con bombeo máximo del 5 %: si se dejan nodos sueltos de la red anterior entre medias, aparecen escalones. El eje conserva su perfil, suavizado a 15 m.
import {writeFileSync,readFileSync} from 'node:fs'
import {suelo} from '../../altimetria.js'
import ciudad from '../../city.json' with {type:'json'}
import {alBorde} from '../limites45.mjs'
const CALLES=new Set(['Rúa Rego das Flores','Camiño ao Real','Rúa Jesús Noya','253107912','909970835','1395772812'])
const vias=ciudad.roads.filter(([id,,,,n])=>CALLES.has(n)||CALLES.has(id)),clave=([x,z])=>Math.round(x*10)+':'+Math.round(z*10)
const otras=ciudad.roads.filter(r=>!vias.includes(r)&&!/footway|path|steps|cycleway/.test(r[1]))
// distancia de un punto al eje de otra vía rodada: ahí manda la otra calle y la nuestra se le une
const aOtra=(x,z)=>{let m=1e9;for(const r of otras){const P=r[3];for(let i=1;i<P.length;i++){const [a,b]=P[i-1],[c,d]=P[i],u=c-a,w=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*w)/(u*u+w*w||1)));m=Math.min(m,Math.hypot(x-a-u*t,z-b-w*t)-r[2]/2)}}return m}
// Los 367 puntos de control altimétrico no se mueven: los tres nodos de su triángulo conservan la cota y la corrección crece desde ahí en 5 m
const control=readFileSync('altimetria/puntos_control.csv','utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(',')).filter(q=>q[15]).map(q=>[+q[2],+q[3]])
const fijos=new Set();for(const [x,z] of control){const i=Math.floor(x/3)*3,j=Math.floor(z/3)*3,alto=(x-i+z-j)/3>1;for(const [a,b] of [[i+3,j],[i,j+3],alto?[i+3,j+3]:[i,j]])fijos.add(a+4096*b)}
// El inmueble 196865779 se asienta con la cota de su fachada larga: si la nivelación la baja, pierde una fila de huecos y deja 3 m de muro ciego (prueba de cimientos)
{const P=ciudad.buildings.find(b=>b[0]==='196865779')[1];P.forEach(([x,z],i)=>{const [u,w]=P[(i+1)%P.length],n=Math.ceil(Math.hypot(u-x,w-z));for(let k=0;k<n;k++){const a=x+(u-x)*k/n,c=z+(w-z)*k/n,X=Math.floor(a/3)*3,Z=Math.floor(c/3)*3;for(const d of [0,3])for(const e of [0,3])fijos.add(X+d+4096*(Z+e))}})}
const libre=(x,z)=>{if(fijos.has(x+4096*z))return 0;let m=1e9;for(const [a,b] of control)m=Math.min(m,Math.hypot(a-x,b-z));return Math.max(0,Math.min(1,(m-1)/5))}
// 1. perfil de eje: una cota por punto de muestreo; los cruces entre estas calles comparten cota porque se promedian por posición
const M=[]
for(const [id,tipo,ancho,P] of vias){const S=[];let s0=0
 for(let i=1;i<P.length;i++){const [x,z]=P[i-1],[u,w]=P[i],L=Math.hypot(u-x,w-z);if(L<.1)continue;const n=Math.max(1,Math.round(L));for(let k=0;k<n;k++){const t=k/n;S.push({x:x+(u-x)*t,z:z+(w-z)*t,nx:-(w-z)/L,nz:(u-x)/L})}}
 const [ux,uz]=P.at(-1),q=S.at(-1);if(!q)continue;S.push({x:ux,z:uz,nx:q.nx,nz:q.nz})
 for(const s of S){s.b=suelo(s.x,s.z);s.m=ancho/2+(/footway|path|pedestrian/.test(tipo)?.4:2.4);s.id=id}
 S.forEach((s,i)=>{let a=0,b=0;for(let k=-7;k<=7;k++){const j=i+k;if(j<0||j>=S.length)continue;const p=8-Math.abs(k);a+=S[j].b*p;b+=p}s.y=a/b})
 S.forEach(s=>{const c=(suelo(s.x+s.nx*s.m,s.z+s.nz*s.m)-suelo(s.x-s.nx*s.m,s.z-s.nz*s.m))/(2*s.m);s.c=Math.max(-.05,Math.min(.05,c))})
 M.push(...S)}
// 2. nodos del corredor: media ponderada de los puntos de eje cercanos (continua en curvas y cruces)
const N=new Map()
for(const s of M)for(let x=Math.ceil((s.x-s.m-6)/3)*3;x<=s.x+s.m+6;x+=3)for(let z=Math.ceil((s.z-s.m-6)/3)*3;z<=s.z+s.m+6;z+=3)N.set(x+4096*z,[x,z])
const sal=[];let max=0
for(const [x,z] of N.values()){if(alBorde(x,z)<4)continue
 let a=0,b=0,dm=1e9,lim=0;for(const s of M){const d=Math.hypot(x-s.x,z-s.z);if(d>s.m+5)continue;if(d<dm){dm=d;lim=s.m+4.25}}
 if(dm>lim)continue
 for(const s of M){const d=Math.hypot(x-s.x,z-s.z);if(d>dm+3)continue;const p=Math.exp(-((d-dm)**2)/1.2),l=(x-s.x)*s.nx+(z-s.z)*s.nz;a+=(s.y+s.c*Math.max(-s.m,Math.min(s.m,l)))*p;b+=p}
 const h0=suelo(x,z),o=aOtra(x,z),k=Math.max(0,Math.min(1,(o-.5)/5))*libre(x,z),h=h0+(a/b-h0)*k*k*(3-2*k);if(Math.abs(h-h0)<.015)continue
 max=Math.max(max,Math.abs(h-h0));sal.push([x,z,+h.toFixed(3)])}
writeFileSync(process.argv[2],JSON.stringify(sal));console.log(sal.length,'nodos · corrección máxima',max.toFixed(2),'m')
