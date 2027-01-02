// Plano navegable de un interior: colisiones, alturas, escalera, rutas y cámara. Sin three.js: se prueba en Node.
// Coordenadas del interior: x a lo largo de la fachada, z negativa hacia el fondo (z = −y del plano), y arriba.
export const RADIO=.22
export function plano({muros,topes,ancho,fondo,alto,techo=2.72},{escalera=null}={}){
 const cajas=[[],[]],altas=[[],[]]
 const mete=(pl,x0,y0,x1,y1,b,t,a)=>{const c={x0,x1,z0:-y1,z1:-y0,b,t};if(b<1.7)cajas[pl].push(c);if(t>1.45)altas[pl].push(c)}
 for(const [p,a,b,c,d,z0,z1] of muros)mete(p,a,b,c,d,z0,z1)
 for(const [p,a,b,c,d,h] of topes)mete(p,a,b,c,d,0,h)
 const E=escalera,enEsc=(x,z,m=0)=>E&&x>E.x0-m&&x<E.x1+m&&-z>E.y0&&-z<E.y1
 const cota=(x,z,pl)=>enEsc(x,z)?Math.min(alto,Math.max(0,(-z-E.y0)/(E.y1-E.y0)*alto)):pl*alto
 /** Cota del peldaño (para apoyar los pies). */
 const pisa=(x,z,pl)=>enEsc(x,z)?Math.min(E.n,Math.floor((-z-E.y0)/(E.y1-E.y0)*(E.n-1))+1)*alto/E.n:pl*alto
 function libre(x,z,pl,r=RADIO){for(const c of cajas[pl]){const dx=x-Math.min(c.x1,Math.max(c.x0,x)),dz=z-Math.min(c.z1,Math.max(c.z0,z));if(dx*dx+dz*dz<r*r)return false}return x>r&&x<ancho-r&&-z>r&&-z<fondo-r}
 function empuja(p,r=RADIO,otros=[]){
  for(let k=0;k<3;k++){let toca=false
   for(const c of cajas[p.planta]){
    const cx=Math.min(c.x1,Math.max(c.x0,p.x)),cz=Math.min(c.z1,Math.max(c.z0,p.z));let dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz);if(d>=r)continue;toca=true
    if(d>1e-6){p.x=cx+dx/d*r;p.z=cz+dz/d*r}
    else{const s=[[c.x0-r-p.x,0],[c.x1+r-p.x,0],[0,c.z0-r-p.z],[0,c.z1+r-p.z]].sort((a,b)=>Math.abs(a[0]+a[1])-Math.abs(b[0]+b[1]))[0];p.x+=s[0];p.z+=s[1]}}
   for(const o of otros){const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz),m=r+.2;if(d<m&&d>1e-4&&Math.abs((o.y??0)-(p.y??0))<1){p.x+=dx/d*(m-d)*.5;p.z+=dz/d*(m-d)*.5;toca=true}}
   if(!toca)break}
 }
 /** Mueve a p={x,z,y,planta} resbalando por las paredes. Devuelve los metros avanzados. */
 function mueve(p,dx,dz,otros){
  const a=p.x,b=p.z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08))
  for(let i=0;i<n;i++){p.x+=dx/n;p.z+=dz/n;empuja(p,RADIO,otros);situa(p)}
  return Math.hypot(p.x-a,p.z-b)
 }
 function situa(p){if(enEsc(p.x,p.z)){p.y=cota(p.x,p.z,p.planta);p.planta=p.y>alto/2?1:0}else p.y=p.planta*alto;return p}
 /** Distancia libre desde (x,y,z) en la dirección dada, contra muros y muebles altos. */
 function rayo(x,y,z,dx,dy,dz,max,pl){
  let m=max
  for(const c of altas[pl]){const y0=pl*alto+c.b,y1=c.t>=8?1e9:pl*alto+c.t;let t0=0,t1=m
   for(const [o,d,a,b] of [[x,dx,c.x0-.02,c.x1+.02],[z,dz,c.z0-.02,c.z1+.02],[y,dy,y0,y1]]){if(Math.abs(d)<1e-7){if(o<a||o>b){t1=-1;break}continue}let u=(a-o)/d,v=(b-o)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)break}
   if(t1>=t0&&t0<m)m=t0}
  const lim=(o,d,a,b)=>{if(d>1e-7)m=Math.min(m,(b-o)/d);else if(d<-1e-7)m=Math.min(m,(a-o)/d)};lim(x,dx,.32,ancho-.32);lim(z,dz,-fondo+.32,-.32)
  return Math.max(0,m)
 }
 // 0.47: el margen de mejora es 1e-3. Con 1e-6 el redondeo de Float32 daba por mejor el mismo camino una y otra vez, y en rutas largas la búsqueda no acababa nunca
 // --- Rutas: A* sobre rejilla de 20 cm por planta, con la escalera como enlace ---
 const G=.2,nx=Math.ceil(ancho/G),nz=Math.ceil(fondo/G),rej=[null,null]
 const rejilla=pl=>rej[pl]??=(()=>{const a=new Uint8Array(nx*nz);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=(i+.5)*G,z=-(j+.5)*G;a[j*nx+i]=!enEsc(x,z)&&libre(x,z,pl,.23)?1:0}return a})()
 const cerca=(x,z,pl)=>{const a=rejilla(pl),I=Math.floor(x/G),J=Math.floor(-z/G);let m=-1,d=1e9;for(let r=0;r<9&&m<0;r++)for(let j=J-r;j<=J+r;j++)for(let i=I-r;i<=I+r;i++)if(i>=0&&j>=0&&i<nx&&j<nz&&a[j*nx+i]){const q=(i-I)**2+(j-J)**2;if(q<d){d=q;m=j*nx+i}}return m}
 function tramo(x0,z0,x1,z1,pl){
  const a=rejilla(pl),s=cerca(x0,z0,pl),f=cerca(x1,z1,pl);if(s<0||f<0)return null
  const g=new Float32Array(nx*nz).fill(1e9),de=new Int32Array(nx*nz).fill(-1),cola=[[0,s]],fx=f%nx,fz=Math.floor(f/nx);g[s]=0
  const saca=()=>{const r=cola[0],u=cola.pop();if(cola.length){cola[0]=u;let i=0;for(;;){let k=2*i+1;if(k>=cola.length)break;if(k+1<cola.length&&cola[k+1][0]<cola[k][0])k++;if(cola[k][0]>=cola[i][0])break;[cola[k],cola[i]]=[cola[i],cola[k]];i=k}}return r}
  const pon=e=>{cola.push(e);let i=cola.length-1;while(i){const k=i-1>>1;if(cola[k][0]<=cola[i][0])break;[cola[k],cola[i]]=[cola[i],cola[k]];i=k}}
  while(cola.length){const [,c]=saca();if(c===f)break;const i=c%nx,j=Math.floor(c/nx)
   for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const u=i+dx,v=j+dz;if(u<0||v<0||u>=nx||v>=nz)continue;const n=v*nx+u;if(!a[n]||dx&&dz&&(!a[j*nx+u]||!a[v*nx+i]))continue;const w=g[c]+Math.hypot(dx,dz);if(w<g[n]-1e-3){g[n]=w;de[n]=c;pon([w+Math.hypot(u-fx,v-fz),n])}}}
  if(g[f]>1e8)return null
  const r=[];for(let c=f;c>=0;c=de[c])r.push([(c%nx+.5)*G,-(Math.floor(c/nx)+.5)*G]);r.reverse()
  // endereza: quita puntos si el tramo directo está libre
  const visto=(p,q)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.ceil(d/.1);for(let i=0;i<=n;i++){const x=p[0]+(q[0]-p[0])*i/n,z=p[1]+(q[1]-p[1])*i/n;if(!libre(x,z,pl,.225)||enEsc(x,z))return false}return true}
  const o=[r[0]];let k=0;while(k<r.length-1){let j=r.length-1;while(j>k+1&&!visto(r[k],r[j]))j--;o.push(r[j]);k=j}
  return o.map(([x,z])=>({x,z,planta:pl}))
 }
 function ruta(a,b){
  if(enEsc(a.x,a.z)){const xm=(E.x0+E.x1)/2,r=ruta(b.planta?{x:xm,z:-E.y1-.3,planta:1}:{x:xm,z:-E.y0+.3,planta:0},b);return r}
  if(a.planta===b.planta)return tramo(a.x,a.z,b.x,b.z,a.planta)
  if(!E)return null
  const xm=(E.x0+E.x1)/2,pie={x:xm,z:-E.y0+.3},alto_={x:xm,z:-E.y1-.3},[s,l]=a.planta?[alto_,pie]:[pie,alto_],u=tramo(a.x,a.z,s.x,s.z,a.planta),v=tramo(l.x,l.z,b.x,b.z,b.planta)
  return u&&v?[...u,{...s,planta:a.planta},{...l,planta:b.planta},...v]:null
 }
 return {libre,empuja,mueve,situa,cota,pisa,rayo,ruta,enEsc,ancho,fondo,alto,techo,cajas,altas,escalera:E}
}
/** Escalera de la vivienda (salto/taller/casa.py): 17 contrahuellas entre y=2,45 e y=6,75. */
export const ESCALERA_CASA={x0:4.95,x1:5.92,y0:2.45,y1:6.75,n:17}
