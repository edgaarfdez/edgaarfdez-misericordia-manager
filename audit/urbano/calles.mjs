// Regulariza los resaltes del MDT en el corredor de las calles autorizadas. Genera calles.json: nodos de la red de 3 m.
// Solo promedia A LO LARGO del eje, a la misma distancia lateral: conserva la pendiente real, los muros y los bordes entre calles.
import {readFileSync,writeFileSync} from 'node:fs'
import {A} from '../altimetria/cargar.mjs'
import {construir} from '../../rasantes292.mjs'
import {protegido} from './ambito.mjs'
const mapa=JSON.parse(readFileSync('city.json')),B=construir(A),nodos=new Map()
const controles=readFileSync('altimetria/puntos_control.csv','utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(',')).map(q=>[+q[2],+q[3]])
const suave=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
for(const [id,tipo,w,p] of mapa.roads){
 if(tipo==='steps')continue
 const acum=[0];for(let i=1;i<p.length;i++)acum.push(acum[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))
 const total=acum.at(-1);if(total<9)continue
 const en=s=>{s=Math.max(0,Math.min(total,s));let i=1;while(i<p.length-1&&acum[i]<s)i++;const t=(s-acum[i-1])/(acum[i]-acum[i-1]||1),[a,b]=p[i-1],[c,d]=p[i],L=acum[i]-acum[i-1]||1;return [a+(c-a)*t,b+(d-b)*t,(c-a)/L,(d-b)/L]}
 const R=w/2+3.2
 for(let i=1;i<p.length;i++){
  const [a,b]=p[i-1],[c,d]=p[i],L=acum[i]-acum[i-1];if(L<.5)continue
  const C=(c-a)/L,S=(d-b)/L
  for(let x=Math.floor((Math.min(a,c)-R)/3)*3;x<=Math.max(a,c)+R;x+=3)for(let z=Math.floor((Math.min(b,d)-R)/3)*3;z<=Math.max(b,d)+R;z+=3){
   if(z<515||protegido(x,z)||z<540&&x>-20&&x<120)continue               // muelle, estación y Carlos V: rasantes propias
   if(Math.hypot(x-66,z-603)<26)continue                                  // escalinata de San Francisco
   const t=(x-a)*C+(z-b)*S;if(t<0||t>L)continue
   const o=-(x-a)*S+(z-b)*C;if(Math.abs(o)>R)continue
   const s=acum[i-1]+t;let suma=0,peso=0
   for(let k=-5;k<=5;k++){
    const q=s+k*1.5;if(q<0||q>total)continue
    const [X,Z,c1,s1]=en(q),w1=6-Math.abs(k)
    suma+=w1*B.suelo(X-s1*o,Z+c1*o);peso+=w1
   }
   const actual=B.suelo(x,z);let dif=suma/peso-actual
   if(Math.abs(dif)<.07)continue
   const f=suave((R-Math.abs(o))/2)*suave((Math.abs(dif)-.07)/.08)*Math.min(1,Math.min(...controles.map(([u,v])=>suave((Math.hypot(x-u,z-v)-4.3)/3))))
   dif=Math.max(-.7,Math.min(.7,dif))*f
   if(Math.abs(dif)<.02)continue
   const k=x+','+z;if(!nodos.has(k)||Math.abs(o)<nodos.get(k)[1])nodos.set(k,[+(actual+dif).toFixed(3),Math.abs(o),dif])
  }
 }
}
// Refuerzo: puntos donde el resalte es de la red y no del MDT (audit/urbano/resaltes.mjs). Recta entre los apoyos sanos a ±6 m.
const red=(x,z)=>{const n=(i,j)=>nodos.get(i+','+j)?.[0]??B.suelo(i,j),i=Math.floor(x/3)*3,j=Math.floor(z/3)*3,u=(x-i)/3,v=(z-j)/3
 return u+v<=1?(1-u-v)*n(i,j)+u*n(i+3,j)+v*n(i,j+3):(u+v-1)*n(i+3,j+3)+(1-u)*n(i,j+3)+(1-v)*n(i+3,j)}
for(let vuelta=0;vuelta<2;vuelta++){
 const nuevos=new Map()
 for(const {x,z,eje:[C,S]} of JSON.parse(readFileSync('audit/urbano/resaltes_red.json')))
  for(let i=Math.floor(x/3)*3-3;i<=x+4;i+=3)for(let j=Math.floor(z/3)*3-3;j<=z+4;j+=3){
   if(Math.hypot(i-x,j-z)>3.4||protegido(i,j)||controles.some(([u,v])=>Math.hypot(i-u,j-v)<4.3))continue
   const a=red(i-C*6,j-S*6),b=red(i+C*6,j+S*6),y=red(i,j)
   nuevos.set(i+','+j,y+((a+b)/2-y)*.75)
  }
 for(const [k,y] of nuevos)nodos.set(k,[+y.toFixed(3),0,0])
}
const l=[...nodos].map(([k,[y]])=>[...k.split(',').map(Number),y])
writeFileSync('calles.json',JSON.stringify(l))
console.log(l.length,'nodos; ajuste medio',[...nodos.values()].reduce((s,q)=>s+Math.abs(q[2]),0)/l.length,'máximo',Math.max(...[...nodos.values()].map(q=>Math.abs(q[2]))))
