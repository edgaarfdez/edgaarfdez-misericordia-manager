// Resaltes de más de 25 cm en 6 m junto a calzadas: distingue desnivel real de error de la red. node audit/urbano/resaltes.mjs salida.json
import {suelo,transitable,mapData} from '../escena29.mjs'
import {ALT0} from './mdt.mjs'
import {protegido} from './ambito.mjs'
import {ocupante} from './auditar.mjs'
import {celda} from '../../atlas31.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const mdt=(x,z)=>ALT0.altitud(x,z)-4.37,esc=mapData.roads.filter(r=>r[1]==='steps').flatMap(r=>r[3]),mur=JSON.parse(readFileSync('muros_doc.json')).flatMap(m=>m.p)
const control=readFileSync('altimetria/puntos_control.csv','utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(',')).map(q=>[+q[2],+q[3]])
const near=(l,x,z,r)=>l.some(q=>Math.hypot(q[0]-x,q[1]-z)<r)
let n=0;const R=[]
for(const [id,type,w,p,name] of mapData.roads){
 if(type==='steps')continue
 for(let i=1;i<p.length;i++){
  const [x,z]=p[i-1],[u,v]=p[i],L=Math.hypot(u-x,v-z);if(L<8)continue
  const C=(u-x)/L,D=(v-z)/L
  for(const s of [-1,0,1]){const o=s*(w/2+.7)
   for(let l=4;l<L-4;l+=1){
    const P=t=>[x+C*(l+t)-D*o,z+D*(l+t)+C*o],X=x+C*l,Z=z+D*l;if(protegido(X,Z)||Z<500)continue
    const g=f=>f(...P(0))-(f(...P(-3))+f(...P(3)))/2,d=g(suelo);n++;if(Math.abs(d)<=.25)continue
    const [px,pz]=P(0),m=g(mdt),sup=g((a,b)=>transitable(a,b).y)
    const causa=near(esc,px,pz,7)?'escalinata contigua':near(mur,px,pz,6)?'muro contiguo':near(control,px,pz,5)?'punto de control topográfico':ocupante(px,pz)?'bajo un edificio':Math.sign(m)===Math.sign(d)&&Math.abs(m)>.18?(s?'borde con desnivel real (MDT)':'cambio de rasante real (MDT)'):'red de 3 m'
    R.push({via:name||id,tipo:type,celda:celda(X,Z),lado:s,x:+px.toFixed(1),z:+pz.toFixed(1),d:+d.toFixed(3),mdt:+m.toFixed(3),causa,eje:[+C.toFixed(4),+D.toFixed(4)]})
   }}
 }
}
writeFileSync(process.argv[2]||'resaltes.json',JSON.stringify(R));const c={};for(const r of R){const k=r.causa+(r.lado?' · borde':' · eje');c[k]=(c[k]||0)+1};console.log(n,'muestras',R.length,c)
// Los errores de la red se guardan como refuerzo para calles.mjs (se acumulan: una vez corregidos ya no aparecen aquí).
if(process.argv[3]==='refuerzo'){const f='audit/urbano/resaltes_red.json',a=JSON.parse(readFileSync(f)),k=q=>q.x+','+q.z,t=new Map(a.map(q=>[k(q),q]));for(const r of R)if(r.causa==='red de 3 m')t.set(k(r),{x:r.x,z:r.z,eje:r.eje});writeFileSync(f,JSON.stringify([...t.values()]))}
for(const r of R.filter(r=>r.causa==='red de 3 m'))console.log(JSON.stringify(r))
