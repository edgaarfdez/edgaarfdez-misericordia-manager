// Dormir de verdad: ropa de cama que se abre, cubre el cuerpo y respira; almohada que cede bajo la cabeza; y la secuencia de acostarse y levantarse.
// No hay tela simulada durante la noche: al cambiar de postura se resuelve una vez la forma de la manta sobre la malla real del cuerpo (vale para
// cualquier talla y cama) y queda como geometría fija. La respiración es un desplazamiento en el sombreador. Sin nadie dentro, la cama hecha es la de siempre.
import * as T from 'three'
import {material45} from './material45.js'
const LARGO=2.05,ALTO=.50,GRUESO=.030,NX=44,NZ=54,CAE=.25          // cama de salto/taller/muebles.py: colchón a 0,50 m
const lim=(v,a,b)=>Math.min(b,Math.max(a,v)),suave=t=>t*t*(3-2*t),corto=a=>Math.atan2(Math.sin(a),Math.cos(a)),rampa=(t,a,b)=>suave(lim((t-a)/(b-a),0,1))
/** Camas de un interior a partir de sus plazas: centro, ancho y plazas ordenadas de izquierda a derecha. */
export function camas47(sitios){
 const L=[];for(const s of sitios)if(s.tipo==='cama'){const c=L.find(c=>c.planta===s.planta&&Math.abs(c.sitios[0].y-s.y)<.05&&Math.abs(c.sitios[0].x-s.x)<1.1);if(c)c.sitios.push(s);else L.push({planta:s.planta,sitios:[s]})}
 return L.map((c,i)=>{c.sitios.sort((a,b)=>a.x-b.x);const [a,b]=c.sitios;return {id:i,planta:c.planta,sitios:c.sitios,x:b?(a.x+b.x)/2:a.x,y:a.y,w:b?(b.x-a.x)/.48:1.0}})
}
/** Aparta de la malla horneada la ropa de cada cama (edredón, embozo, almohadas, manta y cojín) y anota su luz. V: 32 bytes por vértice. Devuelve el índice sin ella. */
export function separa47(camas,p,V,idx,alto){
 if(p.planta!==camas[0]?.planta||!['algodon','lana','terciopelo'].includes(p.mat))return idx
 const u=new Uint16Array(V.buffer,V.byteOffset,V.byteLength/2),i8=new Int8Array(V.buffer,V.byteOffset),y0=p.planta*alto,q=(i,k)=>u[i*16+k]/65535*p.ex[k]+p.min[k],resto=[]
 for(let t=0;t<idx.length;t+=3){let c=null
  for(const b of camas){let dentro=true,colchon=true;for(let k=0;k<3;k++){const i=idx[t+k],x=q(i,0)-b.x,y=-q(i,2)-b.y,h=q(i,1)-y0;if(Math.abs(x)>b.w/2+.13||y<-LARGO/2-.11||y>LARGO/2-.005||h<.2||h>1.1){dentro=false;break}if(Math.abs(x)>b.w/2+.004||Math.abs(y+.01)>(LARGO-.04)/2+.004||h>ALTO+.003)colchon=false}
   if(dentro&&!(p.mat==='algodon'&&colchon)){c=b;break}}
  if(!c){resto.push(idx[t],idx[t+1],idx[t+2]);continue}
  (c.ropa??={});(c.ropa[p.mat]??=[]).push(idx[t],idx[t+1],idx[t+2])
  if(p.mat==='algodon'){c.luz??=[];const i=idx[t];if(i8[i*32+9]>70){const l=k=>(V[i*32+k]/255)**3;c.luz.push([q(i,0)-c.x,q(i,2)+c.y,l(24),l(25),l(26),l(28),l(29),l(30)]);const y=-q(i,2)-c.y;if(y<-.45&&!c.color)c.color=[20,21,22].map(k=>2*(V[i*32+k]/255)**2)}}
  if(p.mat==='lana'&&!c.colorManta){const i=idx[t];c.colorManta=[20,21,22].map(k=>2*(V[i*32+k]/255)**2)}
 }
 return Uint32Array.from(resto)
}
/** Clip reflejado izquierda-derecha: el esqueleto es simétrico, así que basta con cambiar de lado los huesos y dar la vuelta al giro. */
export function espejo47(R,de,a){
 if(R.clips[a]||!R.clips[de])return;const c=R.clips[de].clone();c.name=a
 for(const t of c.tracks){t.name=t.name.replace(/_(l|r)\./,(m,s)=>s==='l'?'_r.':'_l.');const v=t.values=t.values.slice();if(/quaternion$/.test(t.name))for(let i=0;i<v.length;i+=4){v[i+1]*=-1;v[i+2]*=-1}else if(/position$/.test(t.name))for(let i=0;i<v.length;i+=3)v[i]*=-1}
 R.clips[a]=c;R.fichas[a]={...R.fichas[de]}
}
const IZQ='dormir_de_lado_izq',DER='dormir_de_lado',SUP='dormir_boca_arriba'   // DER mira hacia −x local
/** Posturas de una noche para quien duerme en una plaza. lado: −1 plaza izquierda, 1 derecha, 0 cama individual. */
export function posturas47(semilla,lado){const fuera=lado<0?DER:IZQ,L=lado?[fuera,SUP,fuera]:[DER,SUP,IZQ];const n=Math.abs(semilla)%3;return [...L.slice(n),...L.slice(0,n)]}
const v=new T.Vector3(),w=new T.Vector3()
function malla(nu,nv,mat){                                       // rejilla con los atributos de material45
 const n=nu*nv,g=new T.BufferGeometry(),A=(k,s)=>{const a=new T.BufferAttribute(new Float32Array(n*s),s);g.setAttribute(k,a);return a.array},I=[]
 const P=A('posicion',4),N=A('normal',3),U=A('uv',2);A('uvLuz',2);const Ti=A('tinte',3),D=A('luzD',3),E=A('luzN',3),O=A('onda',1)
 for(let j=0;j<nv-1;j++)for(let i=0;i<nu-1;i++){const k=j*nu+i;I.push(k,k+nu,k+1,k+1,k+nu,k+nu+1)}
 g.setIndex(I);g.boundingSphere=new T.Sphere(new T.Vector3(0,.2,0),1.7);const m=new T.Mesh(g,mat);m.matrixAutoUpdate=false;return {m,g,P,N,U,Ti,D,E,O,nu,nv,sube(){for(const k in g.attributes)g.attributes[k].needsUpdate=true}}
}
function normales({P,N,nu,nv}){
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=(j*nu+Math.max(0,i-1))*4,b=(j*nu+Math.min(nu-1,i+1))*4,c=(Math.max(0,j-1)*nu+i)*4,d=(Math.min(nv-1,j+1)*nu+i)*4,x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],r=P[d]-P[c],s=P[d+1]-P[c+1],t=P[d+2]-P[c+2]
  let e=t*y-s*z,f=r*z-t*x,g=s*x-r*y;const l=Math.hypot(e,f,g)||1,k=(j*nu+i)*3;N[k]=e/l;N[k+1]=f/l;N[k+2]=g/l}
}
const ruido=(x,z,s)=>Math.sin(x*7.3+z*3.1+s)*.5+Math.sin(x*13.7-z*9.2+s*2.1)*.3+Math.sin(x*3.1+z*17.3+s*.7)*.35
/** Ropa de una cama en uso. */
export class Ropa47{
 constructor(c,{M,scene,C}){
  this.c=c;this.g=new T.Group();this.g.name='Cama47_'+c.id;this.g.position.set(c.x,c.planta*M.plano.alto+ALTO,-c.y);this.g.updateMatrixWorld(true);this.g.visible=false;scene.add(this.g)
  this.hecha=c.mallas??[];this.a=c.w/2+.014;this.z1=LARGO/2-.01;this.z0=-LARGO/2+.03;this.bordes=c.sitios.map(()=>.62);this.metas=c.sitios.map(()=>.62);   // hasta dónde llega la manta, plaza por plaza: cada uno abre su lado
  this.gente=new Map();this.H=new Float32Array(NX*NZ);this.obs=new Float32Array(NX*NZ);this.sucio=true;this.t=0;this.reloj=0;this.libre=0
  this.resp={value:new T.Vector2()};const mat=(k)=>{const m=material45(k,C,M.tex);m.side=T.DoubleSide;m.vertexShader=m.vertexShader.replace('in vec4 posicion;','in vec4 posicion;in vec2 onda;uniform vec2 resp47;').replace('vec4 w=modelMatrix*vec4(posicion.xyz,1.);','vec4 w=modelMatrix*vec4(posicion.xyz+vec3(0.,dot(onda,resp47),0.),1.);');m.uniforms.resp47=this.resp;return m}
  this.mats=[mat('algodon'),mat('lana')];const nu=NX+12
  this.edredon=malla(nu,NZ+8,this.mats[0]);this.embozo=malla(nu,10,this.mats[0]);this.manta=malla(nu,20,this.mats[1]);this.almohadas=c.sitios.map(()=>malla(23,30,this.mats[0]));this.bajera=malla(NX+2,NZ+2,this.mats[0])
  for(const q of [this.edredon,this.embozo,this.manta,this.bajera,...this.almohadas]){q.g.setAttribute('onda',new T.BufferAttribute(new Float32Array(q.nu*q.nv*2),2));q.O=q.g.attributes.onda.array;this.g.add(q.m);q.m.updateMatrix()}
  this.luzRejilla();this.pinta(this.edredon,c.color??[.8,.8,.76]);this.pinta(this.embozo,[.95,.94,.91]);this.pinta(this.manta,c.colorManta??[.5,.5,.45]);for(const q of [this.bajera,...this.almohadas])this.pinta(q,[.95,.94,.91])
  // Sábana bajera: el colchón se horneó tapado y al abrir la cama salía negro
  {const q=this.bajera;for(let j=0;j<q.nv;j++)for(let i=0;i<q.nu;i++){const k=j*q.nu+i,b=i===0||j===0||i===q.nu-1||j===q.nv-1,x=lim(this.X(lim(i-1,0,NX-1)),-c.w/2-.003,c.w/2+.003),z=this.Z(lim(j-1,0,NZ-1));q.P[k*4]=x;q.P[k*4+1]=b?-.17:.004+.0016*ruido(x*2,z*2,c.id);q.P[k*4+2]=z;q.U[k*2]=x*1000;q.U[k*2+1]=(z-(b?.17:0))*1000}normales(q);this.alumbra(q);q.sube()}
 }
 pinta(q,k){for(let i=0;i<q.Ti.length;i++)q.Ti[i]=Math.sqrt(k[i%3]/2)}
 /** Luz horneada de la cama hecha, llevada a una rejilla: la ropa nueva queda iluminada igual que la que sustituye. */
 luzRejilla(){
  const L=this.c.luz??[],G=this.L=new Float32Array(NX*NZ*6);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=this.X(i),z=this.Z(j);let W=1e-9;const s=[0,0,0,0,0,0];for(let k=0;k<L.length;k+=1+(L.length>1400?1:0)){const e=L[k],d=(e[0]-x)**2+(e[1]-z)**2;if(d>.09)continue;const p=1/(.0012+d);W+=p;for(let c=0;c<6;c++)s[c]+=e[c+2]*p}for(let c=0;c<6;c++)G[(j*NX+i)*6+c]=s[c]/W}
  // De dónde viene la luz de noche y de día: hacia donde crece
  this.dir=[0,3].map(o=>{let gx=0,gz=0,m=0;for(let j=2;j<NZ-2;j++)for(let i=2;i<NX-2;i++){const l=(a,b)=>G[(b*NX+a)*6+o+1];gx+=l(i+2,j)-l(i-2,j);gz+=l(i,j+2)-l(i,j-2);m+=l(i,j)}const k=Math.hypot(gx,gz)||1,f=Math.min(1,k/(m+1e-6)*9);return [gx/k*f,gz/k*f]})
 }
 /** Borde de la manta en x. En cama de dos, cada lado el suyo, con la transición en el centro. */
 bordeEn(x){const B=this.bordes;if(B.length<2)return B[0];const t=lim((x+.24)/.48,0,1),k=t*t*(3-2*t);return B[0]+(B[1]-B[0])*k}
 get borde(){return Math.max(...this.bordes)}
 X(i){return -this.a+2*this.a*i/(NX-1)}
 Z(j){return this.z1-(this.z1-this.z0)*j/(NZ-1)}                  // j=0 a los pies, j=NZ−1 en la cabecera
 mira(A,s,x,z,o=0){const u=lim((x+this.a)/(2*this.a)*(NX-1),0,NX-1.001),t=lim((this.z1-z)/(this.z1-this.z0)*(NZ-1),0,NZ-1.001),i=u|0,j=t|0,f=u-i,g=t-j,q=(a,b)=>A[(b*NX+a)*s+o];return (q(i,j)*(1-f)+q(i+1,j)*f)*(1-g)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*g}
 /** Altura del cuerpo sobre el colchón, leída de su malla en la postura actual. */
 cuerpo(){
  const O=this.obs;O.fill(0);const inv=this.g.matrixWorld,ox=inv.elements[12],oy=inv.elements[13],oz=inv.elements[14]
  for(const p of this.gente.values()){const c=p.c;c.grupo.updateMatrixWorld(true);const cab=p.cabeza;cab.n=0;cab.S??=new Float32Array(9000)
   if(p.sentado)continue   // sentado en el borde no levanta la manta: está apartada de su lado
   c.malla.traverse(o=>{if(!o.isSkinnedMesh||/^(OJOS|PESTANAS|CEJAS|DIENTES|ENCIAS|LENGUA|FONDO_BOCA)$/.test(o.material.name))return;const pelo=o.material.name==='PELO',P=o.geometry.attributes.position,n=P.count,paso=Math.max(1,Math.floor(n/2600))
    for(let i=0;i<n;i+=paso){o.getVertexPosition(i,v);v.applyMatrix4(o.matrixWorld);const x=v.x-ox,y=v.y-oy,z=v.z-oz;if(z<this.cuello(p)-.02){if(!pelo&&cab.n<2990){cab.S.set([x,y,z],cab.n*3);cab.n++}if(z<this.cuello(p)-.10)continue}if(pelo||y<=0||Math.abs(x)>this.a+.02||z>this.z1+.05)continue
     const a=Math.round((x+this.a)/(2*this.a)*(NX-1)),b=Math.round((this.z1-z)/(this.z1-this.z0)*(NZ-1));for(let e=-1;e<=1;e++)for(let f=-1;f<=1;f++){const X=a+e,Z=b+f;if(X<0||Z<0||X>=NX||Z>=NZ)continue;const k=Z*NX+X;if(O[k]<y)O[k]=y}}})}
 }
 cuello(p){const h=p.c.huesos.neck_01;h.getWorldPosition(w);return w.z-this.g.matrixWorld.elements[14]}
 /** Forma de reposo de la tela: la membrana más tensa que pasa por encima del cuerpo, con algo de caída. */
 resuelve(n=70){
  const O=this.obs,H=this.H,B=this.B??=new Float32Array(NX*NZ);for(let k=0;k<B.length;k++)B[k]=(O[k]>0?O[k]:0)+GRUESO;for(let k=0;k<H.length;k++)H[k]=Math.max(B[k],H[k]*.55)
  for(let r=0;r<n;r++){const s=r&1;for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){if((i+j&1)!==s)continue;const k=j*NX+i,a=H[i?k-1:k],b=H[i<NX-1?k+1:k],c=H[j?k-NX:k],d=H[j<NZ-1?k+NX:k];H[k]=Math.max(B[k],(a+b+c+d)*.25-.0012)}}
 }
 /** Escribe las mallas a partir de la altura H y del borde superior. */
 dibuja(){
  const {edredon:q,a}=this,z0=this.z1,sem=this.c.id*3.7,bi=i=>this.bordeEn(lim(i-6<0?-a:i-6>NX-1?a:this.X(i-6),-a,a))   // borde medido hacia la cabecera
  const alt=(x,z)=>this.mira(this.H,1,lim(x,-a,a),lim(z,this.z0,this.z1)),fuera=[0,.008,.022,.034,.040,.044,.046],cae=[0,.012,.05,.10,.155,.205,CAE]
  const punto=(i,z)=>{const n=i-6,m=n<0?-n:n>NX-1?n-NX+1:0,s=n<0?-1:1,x=m?s*(a+fuera[m]+.010*Math.sin(z*11+sem)*m/6):this.X(n),h=alt(x,z);return [x,m?h*(1-m/6)**1.5-cae[m]+.012*Math.sin(z*13+sem*2)*(m/6):h+.0042*ruido(x*1.6,z*1.6,sem)*Math.min(1,.4+h*6),m]}
  const pon=(Q,k,x,y,z,ox=0)=>{Q.P[k*4]=x;Q.P[k*4+1]=y;Q.P[k*4+2]=z;Q.P[k*4+3]=0;Q.U[k*2]=(x+ox)*1000;Q.U[k*2+1]=(z-y*.8)*1000}
  const N=NZ+8;for(let j=0;j<N;j++)for(let i=0;i<q.nu;i++){const k=j*q.nu+i,b=bi(i),dz=(z0+b)/(NZ-1),f=j<6?6-j:0,l=j>N-3?j-(N-3):0,z=f?z0+fuera[f]:l?-b+(l===1?-.012:.004):z0-dz*(j-6)*(NZ-1)/(NZ-1);let [x,y,m]=punto(i,Math.min(z,z0));if(f)y=y*(1-f/6)**1.5-cae[f]*(m?1:1)-(m?0:0);if(l)y-=l===1?.010:.030;pon(q,k,x,m&&f?Math.min(y,-cae[Math.max(m,f)]):y,z)}
  // Embozo: la sábana vuelta sobre el borde
  const em=this.embozo;for(let j=0;j<em.nv;j++)for(let i=0;i<em.nu;i++){const b=bi(i),t=j/(em.nv-2),z=j===em.nv-1?-b+.006:-b-.016+(1-t)*.21,[x,y,m]=punto(i,z);pon(em,j*em.nu+i,x+(m?Math.sign(x)*.008:0),y+(j===em.nv-1?-.026:.010+.004*Math.sin(t*3)),z)}
  // Manta a los pies de la cama: sigue la misma forma
  const ma=this.manta,zm=Math.max(-Math.min(...this.bordes)+.30,z0-.62);for(let j=0;j<ma.nv;j++)for(let i=0;i<ma.nu;i++){const t=j/(ma.nv-1),z=Math.min(z0-.06,zm+.46*(1-t)),[x,y,m]=punto(i,z);pon(ma,j*ma.nu+i,x+(m?Math.sign(x)*.012:0),y+(j===0||j===ma.nv-1?.002:.020),z)}
  this.manta.m.visible=Math.min(...this.bordes)>-.35
  for(const Q of [q,em,ma]){normales(Q);this.alumbra(Q);this.ondea(Q);Q.sube()}
 }
 alumbra(Q,extra){
  const [D,E]=this.dir;for(let k=0;k<Q.P.length/4;k++){const x=Q.P[k*4],y=Q.P[k*4+1],z=Q.P[k*4+2],nx=Q.N[k*3],ny=Q.N[k*3+1],nz=Q.N[k*3+2],cu=y>-.02?lim(1-(this.mira(this.H,1,lim(x,-this.a,this.a),z+.05)+this.mira(this.H,1,lim(x,-this.a,this.a),z-.05)+this.mira(this.H,1,lim(x+.05,-this.a,this.a),z)+this.mira(this.H,1,lim(x-.05,-this.a,this.a),z)-4*this.mira(this.H,1,lim(x,-this.a,this.a),z))*3.2,.55,1.12):lim(1+y*1.7,.45,1),b=(.30+.70*Math.max(0,ny))*cu*(extra?extra(k,x,y,z):1)
   for(let c=0;c<6;c++){const d=c<3?D:E,l=this.mira(this.L,6,lim(x,-this.a,this.a),lim(z,this.z0,this.z1),c)*Math.max(.12,b+.62*(nx*d[0]+nz*d[1]));(c<3?Q.D:Q.E)[k*3+c%3]=Math.cbrt(l)}}
 }
 /** Dónde sube y baja la tela al respirar: sobre el pecho y el vientre de cada uno. */
 ondea(Q){Q.O.fill(0);const L=[...this.gente.values()];for(let s=0;s<Math.min(2,L.length);s++){const p=L[s];p.canal=s;p.c.huesos.spine_03.getWorldPosition(w).sub(this.g.position);const px=w.x,pz=w.z+.06;for(let k=0;k<Q.P.length/4;k++){const d=((Q.P[k*4]-px)/.24)**2+((Q.P[k*4+2]-pz)/.30)**2;if(d<4&&Q.P[k*4+1]>.03)Q.O[k*2+s]=Math.exp(-d)}}}
 /** Almohada: cojín bajo que cede donde apoya la cabeza. */
 almohada(n){
  const Q=this.almohadas[n],s=this.c.sitios[n],p=[...this.gente.values()].find(p=>p.plaza===n),cx=s.x-this.c.x,W=Math.min(.70,this.c.w/this.c.sitios.length-.06),F=.43,cz=-LARGO/2+.275;let S=null,m=0,alto=.115,hx=cx
  if(p&&p.apoya>.02&&p.cabeza.n){S=p.cabeza.S;m=p.cabeza.n;let mn=9,sx=0;for(let i=0;i<m;i++){mn=Math.min(mn,S[i*3+1]);sx+=S[i*3]}hx=sx/m;alto=lim(mn+.055,.085,.185)}
  const ex=lim(hx-cx,-.12,.12)*(this.c.sitios.length>1?.5:.8),nu=Q.nu,nv=Q.nv,mitad=nv/2|0
  // Envolvente inferior de la cabeza, en una rejilla propia de 2,5 cm
  const g=this.gA??=new Float32Array(40*28);g.fill(9);for(let i=0;i<m;i++){const a=Math.round((S[i*3]-cx-ex)/.025+20),b=Math.round((S[i*3+2]-cz)/.025+14),y=S[i*3+1];for(let e=-1;e<=1;e++)for(let f=-1;f<=1;f++){const A=a+e,B=b+f;if(A<0||B<0||A>=40||B>=28)continue;const k=B*40+A;if(y<g[k])g[k]=y}}
  const hueco=(x,z)=>{const a=lim((x-cx-ex)/.025+20,0,38.99),b=lim((z-cz)/.025+14,0,26.99),i=a|0,j=b|0,q=(u,t)=>Math.min(.3,g[t*40+u]),f=a-i,h=b-j;return Math.min(q(i,j),q(i+1,j),q(i,j+1),q(i+1,j+1))*.6+.4*((q(i,j)*(1-f)+q(i+1,j)*f)*(1-h)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*h)}
  const k0=p?p.apoya:0;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const cara=j<mitad?1:-1,t=cara>0?j/(mitad-1):(nv-1-j)/(nv-1-mitad),x=(i/(nu-1)*2-1),y=1-2*t,r=(1-Math.abs(x)**3.4)**.5*(1-Math.abs(y)**3.4)**.5,pin=1-.05*(Math.abs(x*y)**5)*2,X=cx+ex+x*W/2*pin,Z=cz-y*F/2*pin;let h
   if(cara>0){h=.022+(alto-.022)*r+.004*ruido(x*1.4+n,y*1.7,n*5)*r;if(S){const u=hueco(X,Z)-.006;if(u<h)h=h+(Math.max(.012,u)-h)*k0}}else h=.022-.018*r
   const k=j*nu+i;Q.P[k*4]=X;Q.P[k*4+1]=h;Q.P[k*4+2]=Z;Q.U[k*2]=X*1000;Q.U[k*2+1]=Z*1000}
  normales(Q);for(let k=1;k<Q.N.length;k+=3)if((k/3/nu>=mitad)===(Q.N[k]>0)){Q.N[k-1]*=-1;Q.N[k]*=-1;Q.N[k+1]*=-1}
  this.alumbra(Q,(k,x,y,z)=>S?1-.42*k0*lim(1-(hueco(x,z)-y)/.05,0,1):1);Q.sube()
 }
 /** Ocupa una plaza. c: persona. Devuelve la ficha del durmiente. */
 mete(id,c,plaza){const p={id,c,plaza,cabeza:{n:0},apoya:0,fase:(plaza*.37+this.c.id*.21)%1};this.gente.set(id,p);this.g.visible=true;for(const m of this.hecha)m.visible=false;this.sucio=true;return p}
 saca(id){this.gente.delete(id);this.sucio=true;this.libre=0}
 /** ver: false si no se puede ver desde donde está el jugador. cerca: metros hasta él. */
 avanza(dt,ver,cerca){
  this.reloj+=dt;if(!this.gente.size&&this.g.visible&&(this.libre+=dt)>6&&!ver){this.g.visible=false;for(const m of this.hecha)m.visible=true;return}   // se rehace cuando nadie mira
  if(!this.g.visible)return;this.g.traverse(()=>{});for(const o of this.g.children)o.visible=ver&&(o!==this.manta.m||Math.min(...this.bordes)>-.35)
  let mueve=false;this.bordes.forEach((b,k)=>{const mv=this.metas[k]-b;if(Math.abs(mv)>.002){mueve=true;this.bordes[k]=b+Math.sign(mv)*Math.min(Math.abs(mv),dt*.74)}})
  let vivo=false;for(const p of this.gente.values()){const m=p.enCama?1:0;if(p.apoya!==m){p.apoya+=Math.sign(m-p.apoya)*Math.min(Math.abs(m-p.apoya),dt*3);vivo=true}vivo||=p.mueve}
  if((this.t-=dt)<=0&&(mueve||vivo||this.sucio)&&ver){this.t=cerca<5?.05:.14;this.sucio=vivo||mueve;this.cuerpo();this.resuelve(vivo||mueve?26:110);this.dibuja();this.almohadas.forEach((_,n)=>this.almohada(n))}
  if(cerca<7){const L=[...this.gente.values()],r=p=>p?.enCama?.0085*Math.max(0,Math.sin((this.reloj/4.4+p.fase)*Math.PI*2)*.5+.5):0;this.resp.value.set(r(L[0]),r(L[1]))}
 }
 destruir(){this.g.removeFromParent();for(const o of this.g.children)o.geometry.dispose();for(const m of this.mats)m.dispose();for(const m of this.hecha)m.visible=true}
}
/** Secuencia de una persona con su cama: sentarse en el borde, subir las piernas, tumbarse, dormir y volver. Mueve el cuerpo llevando la pelvis a su sitio. */
export class Durmiente47{
 /** directo: ya estaba durmiendo cuando se mira. semilla: de ella salen las posturas. */
 constructor({cama,ropa,sitio,c,id,P,semilla=1,directo=false}){
  Object.assign(this,{cama,ropa,c,id,P});this.s=c.grupo.scale.y;this.plaza=cama.sitios.indexOf(sitio);const n=cama.sitios.length,x=sitio.x;this.lado=n>1?(this.plaza?1:-1):0
  for(const [a,b] of [[DER,IZQ]])espejo47(c.R,a,b)
  this.pos=posturas47(semilla,this.lado).filter(k=>c.R.clips[k]);this.k=0;this.sd=lado47(cama,sitio,P);this.pie=pie47(cama,sitio,P);this.y0=cama.planta*P.alto;this.top=this.y0+ALTO-.012
  this.X=n>1?cama.x+(x-cama.x)*.98:x;this.zCab=-cama.y-LARGO/2+.285;this.p={x:this.pie.x,y:this.y0,z:this.pie.z,giro:this.pie.giro};this.t=0;this.quieto=0;this.dura=26+(semilla*7919%31);this.fuera=false;this.r=ropa.mete(id,c,this.plaza)
  if(directo){this.fase='duerme';this.r.enCama=true;this.r.apoya=1;this.pon(this.pos[0],0);this.tumbado(1)}else{this.fase='abre';this.pon('espera',.3)}
 }
 pon(k,fundido=.4,o={}){const c=this.c;this.clip=k;this.fundido=fundido;c.prio=0;c.pon(k,{fundido,prioridad:'forzado',...o});c.prio=0}
 /** Mueve el borde de la manta en su lado de la cama. */
 pide(v){this.ropa.metas[Math.max(0,this.plaza)]=v}
 get durmiendo(){return this.fase==='duerme'}
 salir(){if(this.fase==='duerme')this.ir('incorpora');else if(['abre','sienta'].includes(this.fase)&&this.t<.2)this.fuera=true;else this.quiere=true}
 ir(f){
  this.fase=f;this.t=0
  if(f==='sienta')this.pon('sentarse',.25);if(f==='sube'){this.de=this.pelvis();this.pon('acostarse',.95,{ritmo:.0001})}if(f==='tumba'){this.c.ritmo=1;this.de=this.pelvis()}
  if(f==='duerme'){this.r.enCama=true;this.pide(this.alto());this.pon(this.pos[this.k],1.2)}
  if(f==='incorpora'){this.pide(-.30);this.r.enCama=false;this.pon('incorporarse',this.pos[this.k]===SUP?.5:1.0)}
  if(f==='baja'){this.de=this.pelvis();this.giro0=this.p.giro}if(f==='levanta')this.pon('levantarse',.25)
 }
 /** Borde de la manta: justo por debajo de la barbilla, según la talla. */
 alto(){const h=this.c.huesos.neck_01.getWorldPosition(w);return lim(-(h.z+this.cama.y)-.075*this.s,.25,.62)}
 pelvis(){const g=this.c.grupo;g.updateMatrixWorld(true);const h=this.c.huesos.pelvis.getWorldPosition(v);return {x:h.x-g.position.x+this.p.x,y:h.y-g.position.y+this.p.y,z:h.z-g.position.z+this.p.z}}
 lleva(x,y,z){const q=this.pelvis();this.p.x+=x-q.x;this.p.y+=y-q.y;this.p.z+=z-q.z}
 /** Cuerpo tendido: la cabeza manda sobre la almohada y el resto se alinea con la cama. */
 tumbado(k){
  const g=this.c.grupo;g.rotation.y=0;this.p.giro=0;g.updateMatrixWorld(true);const h=this.c.huesos.head.getWorldPosition(v);const hx=h.x-g.position.x,hz=h.z-g.position.z,dx=this.pos[this.k]===SUP?0:-hx*.35
  const X=this.X+dx,Z=this.zCab+.062*this.s-hz;this.p.x+=(X-this.p.x)*k;this.p.z+=(Z-this.p.z)*k;this.p.y+=(this.top-this.p.y)*k
 }
 /** Se llama después de avanzar la animación del cuerpo. Devuelve {x,y,z,giro} para el grupo. */
 avanza(dt){
  const c=this.c,p=this.p;this.t+=dt;const t=this.t,R=this.ropa,sd=this.sd,f=this.fase;this.r.mueve=f!=='duerme'||t<2.2;this.r.sentado=f==='abre'||f==='sienta'||f==='levanta'||f==='sube'&&t<.4||f==='baja'&&t>.75
  if(f==='abre'){this.pide(-.42);const k=1-Math.exp(-9*dt);p.x+=(this.pie.x-p.x)*k;p.z+=(this.pie.z-p.z)*k;p.giro+=corto(this.pie.giro-p.giro)*k;if(t>.75){p.giro=this.pie.giro;this.ir('sienta')}}
  else if(f==='sienta'){const h=this.pelvisClip();p.y=this.y0+rampa(t,.7,1.5)*Math.max(-.12,ALTO+.10*this.s-h);if(c.acabado||t>2.2){p.y=this.y0+Math.max(-.12,ALTO+.10*this.s-this.pelvisClip());this.ir(this.quiere?'levanta':'sube')}}
  else if(f==='sube'){const d=1.25,g=rampa(t,.28,d),m=rampa(t,.1,d);p.giro=this.pie.giro*(1-g);c.grupo.rotation.y=p.giro;const z=this.zCab+.062*this.s+.65*this.s;this.lleva(this.de.x+(this.X-this.de.x)*m,this.de.y+(this.top+.105*this.s-this.de.y)*m+.05*Math.sin(Math.PI*m),this.de.z+(z-this.de.z)*m);if(t>=d)this.ir('tumba')}
  else if(f==='tumba'){this.pide(-.42+rampa(t,.9,2.3)*.5);this.tumbado(rampa(t,0,2.1)*.16+.01);if(t>1.5)this.r.enCama=true;if(c.acabado||t>2.9)this.ir(this.quiere?'incorpora':'duerme')}
  else if(f==='duerme'){this.tumbado(1-Math.exp(-3.2*dt));if(t<2.4)this.pide(this.alto());if(this.quiere){this.quiere=false;this.ir('incorpora')}else if((this.quieto+=dt)>this.dura){this.quieto=0;this.dura=38+(this.dura*31%47);this.k=(this.k+1)%this.pos.length;this.t=0;this.pon(this.pos[this.k],1.7)}}
  else if(f==='incorpora'){this.tumbado(.02);this.pide(-.42);if(c.acabado||t>2.7)this.ir('baja')}
  else if(f==='baja'){const d=1.25,g=rampa(t,0,.95),m=rampa(t,.15,d);if(t>.38&&this.clip!=='sentado_mirando'){this.pon(c.tiene('sentado_mirando')?'sentado_mirando':'sentado',.8)}p.giro=this.pie.giro*g;c.grupo.rotation.y=p.giro;const X=this.cama.x+sd*(this.cama.w/2-.10);this.lleva(this.de.x+(X-this.de.x)*m,this.de.y+(this.y0+ALTO+.10*this.s-this.de.y)*m+.05*Math.sin(Math.PI*m),this.de.z+(this.pie.z-this.de.z)*m);if(t>=d+.15)this.ir('levanta')}
  else if(f==='levanta'){p.y=this.y0+(p.y-this.y0)*(1-rampa(t,.2,1.1)*.25);if(t>1.2)p.y=this.y0;const k=1-Math.exp(-5*dt);p.x+=(this.pie.x-p.x)*k;p.z+=(this.pie.z-p.z)*k;if(c.acabado||t>2.1){p.y=this.y0;this.fuera=true;R.saca(this.id)}}
  // Pecho que sube y baja, al mismo ritmo que la tela
  if(f==='duerme'){const b=c.huesos.spine_03,k=1+.022*(Math.sin((R.reloj/4.4+this.r.fase)*Math.PI*2)*.5+.5);b.scale.set(1,1,k)}else c.huesos.spine_03.scale.set(1,1,1)
  return p
 }
 pelvisClip(){const g=this.c.grupo;g.updateMatrixWorld(true);return this.c.huesos.pelvis.getWorldPosition(v).y-g.position.y}
 corta(){if(!this.fuera){this.fuera=true;this.ropa.saca(this.id)}this.c.huesos.spine_03.scale.set(1,1,1)}
}
export function lado47(c,s,P){if(c.sitios.length>1)return s.x>c.x?1:-1;for(const d of [1,-1])if(P.libre(c.x+d*(c.w/2+.29),-c.y+.02,c.planta,.20))return d;return 1}
/** Dónde se pone de pie para acostarse: al costado de su plaza y de espaldas a la cama. */
export function pie47(c,s,P){const d=lado47(c,s,P);let z=-c.y+.02;for(const e of [0,.12,.25,.4,-.12])if(P.libre(c.x+d*(c.w/2+.29),-c.y+.02+e,c.planta,.20)){z=-c.y+.02+e;break}return {x:c.x+d*(c.w/2+.29),z,planta:c.planta,giro:d*Math.PI/2}}
