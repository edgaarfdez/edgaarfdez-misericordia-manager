// Viveiro al milímetro (0.48): microdetalle que se aprecia andando. Solo dibuja: sin colisión, sin navegación y sin lógica.
// Datos: sitios48.json y verde48.bin (milimetro48/fuente/colocar48.mjs) y piezas48.bin (milimetro48/fuente/piezas48.mjs).
// La villa se reparte en celdas. Cada celda se funde en una sola malla por capa cuando el jugador se acerca, unas pocas por fotograma,
// y se libera al alejarse: una orden de dibujo por celda y capa, sin materiales repetidos y con la memoria acotada.
import * as T from 'three'
import {inflateSync} from 'fflate'
import binario from './piezas48.bin'
import verde from './verde48.bin'
import D from './sitios48.json' with {type:'json'}
import {U,calidad} from '../grafico/comun.js'
const LADO=32,LADO_V=12
// Capa y alcance a pie, en metros
const LEJANA=/^(ROCA|BOLA|JARDINERA|TIESTO|SOTERRADO|CONT_|PROTECTOR|BUZON_CORREOS|PAPELERA|AIRE|BAJANTE|ESCALA)/
const CAPAS={lejana:{r:105,sombra:true},menuda:{r:44,sombra:false},sucia:{r:62,sombra:false}}
const PRADO=[0,13,21,30],MATAS=['CESPED_A','CESPED_B','CESPED_A','CESPED_B','CESPED_A','TREBOL','CESPED_B','HIERBA_B','CESPED_A','CESPED_B','CESPED_A','MARGARITA']
const azar=n=>{n=Math.imul(n^n>>>15,2246822519);n=Math.imul(n^n>>>13,3266489917);return ((n^n>>>16)>>>0)/4294967296}
function leerFormas(){
 const z=inflateSync(binario),dv=new DataView(z.buffer,z.byteOffset),n=dv.getUint32(0,true),cab=JSON.parse(new TextDecoder().decode(z.subarray(4,4+n))),F={};let k=4+n
 for(const [id,nv,ni] of cab.indice){
  const toma=l=>{const b=z.slice(k,k+l).buffer;k+=l;return b},d=new Int16Array(toma(nv*6)),p=new Float32Array(nv*3),s=[0,0,0]
  for(let i=0;i<d.length;i++)p[i]=(s[i%3]=(s[i%3]+d[i])<<16>>16)/4e3
  F[id]={nv,ni,p,n:new Int8Array(toma(nv*3)),c:new Uint8Array(toma(nv*3)),a:new Uint8Array(toma(nv*4)),i:new Uint16Array(toma(ni*2))}
 }
 return F
}
function leerVerde(){
 const q=inflateSync(verde),n=q.length/6,o=new Int16Array(n*3),u=new Uint8Array(o.buffer)
 for(let i=0;i<o.length;i++){u[i*2]=q[i];u[i*2+1]=q[o.length+i]}
 for(let c=0;c<3;c++)for(let i=1;i<n;i++)o[c*n+i]+=o[c*n+i-1]
 const M=new Map();for(let i=0;i<n;i++){const x=o[i]/60,z=o[n+i]/30,k=Math.floor(x/LADO_V)+'|'+Math.floor(z/LADO_V);let l=M.get(k);if(!l)M.set(k,l=[]);l.push(x,o[2*n+i]/200,z)}
 return M
}
// ——— Mallas que crecen: se llenan y se cierran una vez ———
class Lote{
 constructor(nv,ni){this.p=new Float32Array(nv*3);this.n=new Int8Array(nv*4);this.c=new Uint8Array(nv*4);this.a=new Uint8Array(nv*4);this.i=nv>65535?new Uint32Array(ni):new Uint16Array(ni);this.v=this.k=0}
 pieza(f,x,y,z,g,t,e,sx,sz,ex=e){
  const c=Math.cos(g),s=Math.sin(g),b=this.v,{p,n,c:col,a}=f,r=t>>16&255,ve=t>>8&255,az=t&255
  for(let j=0;j<f.nv;j++){const J=j*3,K=(b+j)*3,Q=(b+j)*4,px=p[J]*ex,pz=p[J+2]*e,dx=px*c+pz*s,dz=pz*c-px*s
   this.p[K]=x+dx;this.p[K+1]=y+p[J+1]*e+sx*dx+sz*dz;this.p[K+2]=z+dz
   this.n[Q]=n[J]*c+n[J+2]*s;this.n[Q+1]=n[J+1];this.n[Q+2]=n[J+2]*c-n[J]*s
   const q=j*4,tin=a[q];this.c[Q]=tin?col[J]*r/255:col[J];this.c[Q+1]=tin?col[J+1]*ve/255:col[J+1];this.c[Q+2]=tin?col[J+2]*az/255:col[J+2]
   this.a[Q]=a[q+1];this.a[Q+1]=a[q+2];this.a[Q+2]=a[q+3]}
  for(let j=0;j<f.ni;j++)this.i[this.k++]=b+f.i[j]
  this.v+=f.nv
 }
 // Cable de tres caras entre dos puntos
 hilo(A,B,r,k){const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],l=Math.hypot(dx,dz)||1,ux=-dz/l,uz=dx/l,b=this.v
  for(const P of [A,B])for(const [o,h] of [[1,-.5],[-1,-.5],[0,1]]){const K=this.v*3,Q=this.v*4;this.p[K]=P[0]+ux*o*r;this.p[K+1]=P[1]+h*r;this.p[K+2]=P[2]+uz*o*r;this.n[Q]=ux*o*100;this.n[Q+1]=h*127;this.n[Q+2]=uz*o*100;this.c[Q]=k>>16;this.c[Q+1]=k>>8&255;this.c[Q+2]=k&255;this.a[Q]=180;this.v++}
  for(let j=0;j<3;j++){const q=(j+1)%3;this.i[this.k++]=b+j;this.i[this.k++]=b+q;this.i[this.k++]=b+3+j;this.i[this.k++]=b+q;this.i[this.k++]=b+3+q;this.i[this.k++]=b+3+j}}
 cerrar(){const g=new T.BufferGeometry(),f=(a,m,u)=>new T.BufferAttribute(a,m,u);g.setAttribute('position',f(this.p,3));g.setAttribute('normal',f(this.n,4,true));g.setAttribute('pinta48',f(this.c,4,true));g.setAttribute('acaba48',f(this.a,4,true));g.setIndex(new T.BufferAttribute(this.i,1));g.computeBoundingSphere();return g}
}
// Suciedad: malla que multiplica lo que hay debajo. 1 = no cambia nada, así que vale igual de día, de noche y bajo las farolas.
class Mancha{
 constructor(){this.p=[];this.c=[];this.i=[]}
 v(x,y,z,r,g,b){this.p.push(x,y,z);this.c.push(r,g,b);return this.p.length/3-1}
 q(a,b,c,d){this.i.push(a,b,c,a,c,d)}
 cerrar(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('tizne',new T.Uint8BufferAttribute(this.c.map(v=>Math.round(255*v)),3,true));g.setIndex(this.i);g.computeBoundingSphere();return g}
}
const baja=(f,k)=>1-(1-f)*k
function cintas(M,m){
 const [nx,nz,e,...P]=m,n=P.length/3;let a=null
 for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],s=azar(Math.round(x*31+z*57)),k=Math.min(1,.25+e*(.6+.6*s)),h=.28+.75*azar(Math.round(x*17-z*23))*e,d=.2+.5*s,x0=x+nx*.006,z0=z+nz*.006
  const R=baja(.40,k),G=baja(.43,k),B=baja(.33,k),r=baja(.68,k),g=baja(.70,k),b=baja(.64,k),q=(t,j)=>1-(1-t)*j
  const f=[M.v(x0,y+h,z0,1,1,1),M.v(x0,y+h*.35,z0,q(r,.55),q(g,.5),q(b,.62)),M.v(x0,y-.02,z0,R,G,B),
   M.v(x+nx*.012,y+.01,z+nz*.012,R*.82,G*.84,B*.8),M.v(x+nx*.055,y+.01,z+nz*.055,r,g,b),M.v(x+nx*d*.5,y+.01,z+nz*d*.5,q(r,.42),q(g,.42),q(b,.45)),M.v(x+nx*d,y+.01,z+nz*d,1,1,1)]
  if(a)for(const j of [0,1,3,4,5])M.q(a[j],a[j+1],f[j+1],f[j]);a=f}
}
function chorro(M,[x,y,z,g,w,h,e]){
 const ux=Math.cos(g),uz=-Math.sin(g),k=[baja(.42,e),baja(.42,e),baja(.36,e)],F=[]
 for(const [v,q] of [[0,.85],[.1,1],[.5,.62],[1,0]])F.push([-1,0,1].map(s=>{const f=s?0:q,W=w*(1-.45*v)*s;return M.v(x+ux*W,y-h*v,z+uz*W,1-(1-k[0])*f,1-(1-k[1])*f,1-(1-k[2])*f)}))
 for(let j=1;j<4;j++)for(let i=0;i<2;i++)M.q(F[j-1][i],F[j-1][i+1],F[j][i+1],F[j][i])
}
function mancha(M,[t,x,y,z,g,a,b,e,sx=0,sz=0]){
 const c=Math.cos(g),s=Math.sin(g),n=t===3?8:12,K=[[.50,.50,.47],[.44,.46,.37],[.30,.29,.30],[.60,.60,.62]][t].map(v=>baja(v,e)),P=(u,v)=>{const X=u*c+v*s,Z=v*c-u*s;return [x+X,y+.011+sx*X+sz*Z,z+Z]}
 const o=M.v(...P(0,0),...K),A=[],B=[]
 for(let i=0;i<n;i++){const q=i/n*6.2832,r=.78+.4*azar(Math.round(x*91+i*37+z*13)),u=Math.cos(q)*a*r,v=Math.sin(q)*b*r
  if(t===3){const d=K.map(w=>w*.72);A.push(M.v(...P(u*.95,v*.95),...K));B.push(M.v(...P(u*.955,v*.955),...d),M.v(...P(u,v),...d))}
  else{A.push(M.v(...P(u*.45,v*.45),...K.map(w=>(w*2+1)/3)));B.push(M.v(...P(u,v),1,1,1))}}
 for(let i=0;i<n;i++){const j=(i+1)%n;M.i.push(o,A[j],A[i]);if(t===3)M.q(B[i*2],B[j*2],B[j*2+1],B[i*2+1]);else M.q(A[i],A[j],B[j],B[i])}
}
function materiales(){
 const m=new T.MeshStandardMaterial({roughness:1,metalness:1,side:T.DoubleSide})
 m.name='micro48'
 m.onBeforeCompile=s=>{
  s.uniforms.tiempo48=U.tiempo38;s.uniforms.clima48=U.clima38
  s.vertexShader=s.vertexShader.replace('void main() {','attribute vec4 pinta48;attribute vec4 acaba48;uniform float tiempo48;uniform vec4 clima48;varying vec3 vPinta48;varying vec2 vAcaba48;\nvoid main() {')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 k48=pinta48.rgb;vPinta48=mix(k48/12.92,pow((k48+.055)/1.055,vec3(2.4)),step(.04045,k48));vAcaba48=acaba48.xy;\nif(acaba48.z>.0){float f48=tiempo48*1.9+position.x*.55+position.z*.4;transformed.xz+=vec2(sin(f48)+.4*sin(f48*2.7+1.),cos(f48*.83))*acaba48.z*(.02+.10*clima48.w);}')
  s.fragmentShader=s.fragmentShader.replace('void main() {','varying vec3 vPinta48;varying vec2 vAcaba48;\nvoid main() {')
   .replace('#include <color_fragment>','diffuseColor.rgb=vPinta48;')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=vAcaba48.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vAcaba48.y;')
 }
 m.customProgramCacheKey=()=>'micro48'
 const t=new T.ShaderMaterial({name:'tizne48',transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,
  blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
  uniforms:{ruido48:U.ruido38},
  vertexShader:'attribute vec3 tizne;varying vec3 vT;varying vec3 vP;void main(){vT=tizne;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  // El ruido del territorio rompe el borde: la mancha nunca enseña su geometría
  fragmentShader:'uniform sampler2D ruido48;varying vec3 vT;varying vec3 vP;void main(){vec2 u=vec2(vP.x+vP.z*.37,vP.z*.93+vP.y*.8-vP.x*.21);float n=texture2D(ruido48,u*.33).g*.6+texture2D(ruido48,u*1.37).b*.55;vec3 k=1.-(1.-vT)*clamp(n*1.7-.15,0.,1.3);gl_FragColor=vec4(max(k,vec3(.2)),1.);}'})
 return [m,t]
}
// Placas de calle: un solo lienzo con todos los nombres y una sola malla
function placas(){
 const N=[...new Set(D.placas.map(q=>q[0]))],C=8,F=Math.ceil(N.length/C),c=document.createElement('canvas');c.width=C*256;c.height=F*128;const x=c.getContext('2d');if(!x)return null
 N.forEach((n,i)=>{const X=i%C*256,Y=Math.floor(i/C)*128;x.fillStyle='#e6e3d9';x.fillRect(X,Y,256,128);x.strokeStyle='#3a4a63';x.lineWidth=5;x.strokeRect(X+9,Y+9,238,110);x.fillStyle='#26344c';x.textAlign='center';x.textBaseline='middle'
  const p=n.split(' '),t=/^(Rúa|Praza|Avenida|Travesía|Camiño|Escalinata)$/i.test(p[0])?p.shift():'',L=[];let s=30;const mide=()=>{L.length=0;x.font=`600 ${s}px Georgia,'Times New Roman',serif`;let l='';for(const w of p){const q=l?l+' '+w:w;if(x.measureText(q).width>216&&l){L.push(l);l=w}else l=q}L.push(l);return L.length<=2&&L.every(q=>x.measureText(q).width<=218)};while(!mide()&&s>14)s-=1.5
  const H=(t?22:0)+L.length*(s+3);let y=Y+64-H/2;if(t){x.font="500 19px Georgia,'Times New Roman',serif";x.fillText(t.toUpperCase(),X+128,y+10);y+=23;x.font=`600 ${s}px Georgia,'Times New Roman',serif`}for(const l of L){x.fillText(l,X+128,y+s/2+1);y+=s+3}})
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;tex.generateMipmaps=true
 const P=[],U=[],A=[],I=[];for(const [n,a,b,d,g] of D.placas){const i=N.indexOf(n),u=i%C/C,v=1-(Math.floor(i/C)+1)/F,c=Math.cos(g),s=Math.sin(g),k=P.length/3,q=(X,Y,Z)=>P.push(a+X*c+Z*s,b+Y,d-X*s+Z*c)
  for(const [X,Y] of [[-.3,-.15],[.3,-.15],[.3,.15],[-.3,.15]]){q(X,Y,.022);A.push(s,0,c);U.push(u+(X>0?1:0)/C,v+(Y>0?1:0)/F)}I.push(k,k+1,k+2,k,k+2,k+3)
  for(const [p,r] of [[[-.3,-.15],[.3,-.15]],[[.3,-.15],[.3,.15]],[[.3,.15],[-.3,.15]],[[-.3,.15],[-.3,-.15]]]){const j=P.length/3,nx=r[1]-p[1],ny=p[0]-r[0],l=Math.hypot(nx,ny);for(const [e,z] of [[p,0],[r,0],[r,.022],[p,.022]]){q(e[0],e[1],z);A.push(nx/l*c,ny/l,-nx/l*s);U.push(u+.01,v+.01)}I.push(j,j+1,j+2,j,j+2,j+3)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(A,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeBoundingSphere()
 return [g,new T.MeshStandardMaterial({name:'placas48',map:tex,roughness:.35})]
}
export function crearMicro48(){
 const F=leerFormas(),V=leerVerde(),[mat,tizne]=materiales(),grupo=new T.Group();grupo.name='Micro48'
 const nueva=(g,m,id)=>{const o=new T.Mesh(g,m);o.name='Micro48_'+id;o.userData.noColision=true;o.matrixAutoUpdate=false;o.receiveShadow=m===mat;grupo.add(o);return o}
 // Reparto por celdas
 const celdas=new Map(),en=(x,z)=>{const i=Math.floor(x/LADO),j=Math.floor(z/LADO),k=i+'|'+j;let c=celdas.get(k);if(!c)celdas.set(k,c={x:(i+.5)*LADO,z:(j+.5)*LADO,lejana:[],menuda:[],mazos:[],cruces:[],muros:[],chorros:[],manchas:[],malla:{}});return c}
 for(const q of D.piezas)en(q[1],q[3])[LEJANA.test(q[0])?'lejana':'menuda'].push(q)
 for(const q of D.mazos)en(q[3],q[5]).mazos.push(q);for(const q of D.cruces)en((q[0]+q[3])/2,(q[2]+q[5])/2).cruces.push(q)
 for(const q of D.muros)en(q[3],q[5]).muros.push(q);for(const q of D.chorros)en(q[0],q[2]).chorros.push(q);for(const q of D.manchas)en(q[1],q[3]).manchas.push(q)
 const lista=[...celdas.values()],prados=[...V].map(([k,l])=>{const [i,j]=k.split('|').map(Number);return {x:(i+.5)*LADO_V,z:(j+.5)*LADO_V,l,malla:null}})
 const AB=F.ABRAZADERA,cada=q=>q[0]==='BAJANTE_PIE'?Math.max(0,Math.floor((q[5]/10-3.1-.3)/2.3)+1):0
 const sagita=q=>{const L=Math.hypot(q[3]-q[0],q[5]-q[2]),P=[];for(let i=0;i<=8;i++){const t=i/8;P.push([q[0]+(q[3]-q[0])*t,q[1]+(q[4]-q[1])*t-L*.05*4*t*(1-t),q[2]+(q[5]-q[2])*t])}return P}
 function levantar(c,capa){
  if(capa==='sucia'){if(!c.muros.length&&!c.chorros.length&&!c.manchas.length)return null;const M=new Mancha();for(const q of c.muros)cintas(M,q);for(const q of c.chorros)chorro(M,q);for(const q of c.manchas)mancha(M,q);const o=nueva(M.cerrar(),tizne,capa);o.renderOrder=3;return o}
  const l=c[capa];let nv=0,ni=0;for(const q of l){const f=F[q[0]],k=cada(q);nv+=f.nv+k*AB.nv;ni+=f.ni+k*AB.ni}
  const hilos=capa==='menuda'?c.mazos.reduce((a,q)=>a+q[0]*((q.length-3)/3-1),0)+c.cruces.length*16:0;nv+=hilos*6;ni+=hilos*18
  if(!nv)return null
  const L=new Lote(nv,ni)
  for(const q of l){const [id,x,y,z,g,t,e=1,sx=0,sz=0]=q;if(id==='CHAPA')L.pieza(F[id],x,y,z,g,0,1,0,0,e);else L.pieza(F[id],x,y,z,g,t||0xffffff,e,sx,sz);for(let i=0,n=cada(q);i<n;i++)L.pieza(AB,x,y+3.1+i*2.3,z,g,0,1,0,0)}
  if(hilos){
   for(const [n,nx,nz,...P] of c.mazos)for(let s=0;s<n;s++)for(let i=1;i<P.length/3;i++){const q=j=>{const r=azar(Math.round(P[j*3]*77+P[j*3+2]*31)+s*13);return [P[j*3]+nx*.012*(s%2),P[j*3+1]-.028*s-.02*r,P[j*3+2]+nz*.012*(s%2)]};L.hilo(q(i-1),q(i),.011-.002*(s%3),s===2?0x2c4a35:s===3?0x8d8d86:0x1c1e20)}
   for(const q of c.cruces){const P=sagita(q);for(let s=0;s<2;s++)for(let i=1;i<P.length;i++)L.hilo([P[i-1][0],P[i-1][1]-s*.05,P[i-1][2]],[P[i][0],P[i][1]-s*.05,P[i][2]],.012,0x1c1e20)}
  }
  const o=nueva(L.cerrar(),mat,capa);o.castShadow=CAPAS[capa].sombra;return o
 }
 function sembrar(c){
  const l=c.l,n=l.length/3,id=i=>MATAS[Math.floor(azar(Math.round(l[i*3]*53+l[i*3+2]*97))*MATAS.length)];let nv=0,ni=0;for(let i=0;i<n;i++){const f=F[id(i)];nv+=f.nv;ni+=f.ni}
  const L=new Lote(nv,ni);for(let i=0;i<n;i++){const s=azar(Math.round(l[i*3]*131+l[i*3+2]*19));L.pieza(F[id(i)],l[i*3],l[i*3+1]-.006,l[i*3+2],s*6.283,0xffffff,.8+.55*s,0,0)}
  return nueva(L.cerrar(),mat,'prado')
 }
 // Una malla mínima por material desde el principio: los programas se compilan con el resto de la villa y no al doblar una esquina
 {const L=new Lote(3,3);L.i.set([0,0,0]);const a=nueva(L.cerrar(),mat,'semilla'),M=new Mancha();M.v(0,0,0,1,1,1);M.i.push(0,0,0);const b=nueva(M.cerrar(),tizne,'semilla');for(const o of [a,b])o.frustumCulled=false}
 const pl=placas(),rotulos=pl&&nueva(...pl,'placas')
 const quita=o=>{grupo.remove(o);o.geometry.dispose()}
 let ux=1e9,uz=1e9,uv=-1,pend=true,un=-1;const info={mallas:0,pendiente:0}
 /** x, z: cámara · v: metros que abarca la vista de gestión · pie: a pie o en perspectiva */
 function ver(x,z,v,pie){
  const quieto=Math.abs(x-ux)+Math.abs(z-uz)<2.5&&v===uv&&un===calidad.nivel;if(quieto&&!pend)return
  ux=x;uz=z;uv=v;un=calidad.nivel;const k=pie?[.55,.75,1,1.2][un]??1:v<60?.9:0,faltan=[]
  for(const c of lista){const d=Math.max(0,Math.hypot(c.x-x,c.z-z)-LADO*.5)
   for(const capa in CAPAS){const r=CAPAS[capa].r*k*(!pie&&capa!=='lejana'?0:1),m=c.malla[capa];if(d<r){if(m===undefined)faltan.push([d,c,capa]);else if(m)m.visible=true}else if(m){m.visible=false;if(d>CAPAS[capa].r*1.9+20){quita(m);delete c.malla[capa]}}}}
  if(rotulos)rotulos.visible=pie
  const rp=pie?PRADO[calidad.vegetacion??2]??21:0
  for(const c of prados){const d=Math.max(0,Math.hypot(c.x-x,c.z-z)-LADO_V*.5);if(d<rp){if(!c.malla)faltan.push([d,c,'prado']);else c.malla.visible=true}else if(c.malla){c.malla.visible=false;if(d>rp*1.8+10){quita(c.malla);c.malla=null}}}
  faltan.sort((a,b)=>a[0]-b[0]);const t0=performance.now();let n=0
  for(const [,c,capa] of faltan){if(n&&performance.now()-t0>1.6)break;n++;if(capa==='prado')c.malla=sembrar(c);else c.malla[capa]=levantar(c,capa)}
  pend=n<faltan.length;info.mallas=grupo.children.length;info.pendiente=faltan.length-n
 }
 return {grupo,ver,info}
}
