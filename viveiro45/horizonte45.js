// Paisaje real que rodea el mapa (0.45). Relieve MDT25 del IGN cosido al límite del mapa (relieve45.json), con ortofoto PNOA a 6 m/px, grano de arbolado,
// masas de árboles donde la ortofoto muestra bosque y caseríos donde muestra tejados (posición real, forma genérica).
// IGN, CC BY 4.0 scne.es · viveiro45/fuente/horizonte45.py. Solo a pie de calle, sin sombras ni colisión: tres lotes en total.
import * as T from 'three'
import D from './relieve45.json'
import O from './horizonte45_orto.json'
import P from './paisaje45.json'
import V from './limites45.json'
const bytes=s=>typeof atob==='function'?Uint8Array.from(atob(s),c=>c.charCodeAt(0)):Uint8Array.from(Buffer.from(s,'base64'))
const lee=s=>new Int16Array(bytes(s).buffer),azar=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)}
const UV=(x,z)=>[D.u[0]*x+D.u[1]*z+D.u[2],D.v[0]*x+D.v[1]*z+D.v[2]]
const NAVEGADOR=typeof Image!=='undefined'&&typeof document!=='undefined'
const RUIDO=`float r45(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n45(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(r45(i),r45(i+vec2(1,0)),f.x),mix(r45(i+vec2(0,1)),r45(i+1.),f.x),f.y);}\n`
function relieve(mapa){
 const p=new Float32Array(bytes(D.p).buffer),n=p.length/3,uv=new Float32Array(n*2);for(let i=0;i<n;i++)[uv[i*2],uv[i*2+1]]=UV(p[i*3],p[i*3+2])
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(D.i).buffer),1));g.computeVertexNormals()
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0,map:mapa})
 // Grano de copas en el bosque y de matas en el campo: se apaga con la distancia, cuando ya no cabe en un píxel
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 vM45;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vM45=position;')
  s.fragmentShader='varying vec3 vM45;\n'+RUIDO+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  {float l45=dot(diffuseColor.rgb,vec3(.3,.59,.11)),b45=1.-smoothstep(.05,.14,l45),w45=max(length(dFdx(vM45.xz)),length(dFdy(vM45.xz)));
   float a45=n45(vM45.xz*.13),c45=n45(vM45.xz*.031+7.),f45=1.-smoothstep(3.,16.,w45),e45=1.-smoothstep(14.,60.,w45);
   diffuseColor.rgb*=1.+b45*((a45-.5)*1.1*f45+(c45-.5)*.55*e45)+(1.-b45)*(a45-.5)*.22*f45;
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.80,.92,.74),b45*.8);diffuseColor.rgb*=mix(.84,1.,b45);
   // Ría y mar abierto: color de agua continuo con el del juego, sin las rayas de la foto a ras de vista
   float s45=1.-smoothstep(-4.42,-4.30,vM45.y);diffuseColor.a=1.;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.135,.150)*(.9+.2*n45(vM45.xz*.004)*e45)+vec3(.20,.27,.31)*pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),5.),s45);
   // Muro de muelle: cara casi vertical junto al agua
   vec3 g45=normalize(cross(dFdx(vM45),dFdy(vM45)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.275,.235)*(.75+.5*n45(vec2(vM45.x+vM45.z,vM45.y*2.2)*1.6)),(1.-smoothstep(.30,.42,abs(g45.y)))*(1.-smoothstep(1.,3.,vM45.y))*(1.-smoothstep(250.,500.,length(vViewPosition))));}`)}
 m.customProgramCacheKey=()=>'relieve45'
 return new T.Mesh(g,m)
}
// Silueta de una masa de árboles: gris con sombra propia; el color lo pone la ortofoto bajo cada masa
function siluetas(){
 const n=256,c=document.createElement('canvas');c.width=n*4;c.height=n;const g=c.getContext('2d')
 // Celdas 0 y 1: grupo cercano (eucalipto y pino). Celdas 2 y 3: franja lejana, con muchas copas pequeñas
 for(let k=0;k<4;k++){const lejos=k>1,N=lejos?34:k?8:10
  for(let i=0;i<N;i++){const fila=lejos?Math.floor(i/12):0,m=lejos?12:N
   const x=n*k+n*((i%m)+.5)/m*(lejos?.94:.80)+n*(lejos?.03:.10)+(azar(k*31+i)-.5)*n/m*.9,h=n*(lejos?.92-fila*.24:.95)*(.66+.34*azar(k*17+i*3)),w=n/m*(lejos?.62:k?.62:.50)
   for(let j=0;j<40;j++){const t=j/40,r=azar(k*997+i*91+j),pino=(k===1||lejos&&i%3===0),a=pino?w*(1.03-t)*(.75+.5*r):w*Math.sqrt(Math.max(.02,1-Math.pow(t*1.75-.78,2)))*(.75+.4*r)
    const l=52+128*t*(.55+.6*r)+fila*8;g.fillStyle=`rgb(${l},${l},${l})`;g.beginPath();g.ellipse(x+(r-.5)*a,n-h*t,Math.max(1.2,a),n*(lejos?.020:.026)*(.8+r*.6),(r-.5)*.8,0,7);g.fill()}
  }}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function arbolado(mapa){
 const q=lee(P.a),n=q.length/4,b=new T.PlaneGeometry(1,1);b.translate(0,.5,0)
 const g=new T.InstancedBufferGeometry();g.index=b.index;g.setAttribute('position',b.attributes.position);g.setAttribute('normal',b.attributes.normal);g.setAttribute('uv',b.attributes.uv)
 const p=new Float32Array(n*4),t=new Float32Array(n*3)
 for(let i=0;i<n;i++){const x=q[i*4],z=q[i*4+2];p.set([x,q[i*4+1]/10,z,q[i*4+3]],i*4);t.set([...UV(x,z),azar(i)],i*3)}
 g.setAttribute('p45',new T.InstancedBufferAttribute(p,4));g.setAttribute('t45',new T.InstancedBufferAttribute(t,3));g.instanceCount=n
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0,alphaTest:.45,map:NAVEGADOR?siluetas():null,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  s.uniforms.orto45={value:mapa};s.vertexShader='attribute vec4 p45;attribute vec3 t45;varying vec3 vT45;\n'+s.vertexShader
   .replace('#include <beginnormal_vertex>','vec3 d45=cameraPosition-p45.xyz;d45.y=0.;d45=normalize(d45+vec3(1e-4,0.,0.));vec3 objectNormal=normalize(d45*.45+vec3(0.,1.,0.));')
   .replace('#include <begin_vertex>','float e45=p45.w,g45=fract(t45.z*7.31);vec3 transformed=p45.xyz+vec3(d45.z,0.,-d45.x)*position.x*(e45*1.05+5.)*(g45<.5?1.:-1.)+vec3(0.,position.y*(e45>18.?8.+6.*t45.z:9.+7.*t45.z)*(e45>40.?1.25:1.)-1.2,0.);vT45=t45;')
   .replace('#include <uv_vertex>','#include <uv_vertex>\n vMapUv.x=(vMapUv.x*.98+.01+floor(fract(t45.z*3.77)*2.)+step(18.,p45.w)*2.)*.25;')
  s.fragmentShader='uniform sampler2D orto45;varying vec3 vT45;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec4 h45=texture2D(map,vMapUv);vec3 o45=texture2D(orto45,vT45.xy,2.).rgb;
  diffuseColor.a*=h45.a;diffuseColor.rgb*=(o45*vec3(.80,.95,.70)+vec3(.006,.012,.004))*(.42+2.5*h45.r)*(.8+.45*fract(vT45.z*13.7));`)}
 m.customProgramCacheKey=()=>'masas45'
 const o=new T.Mesh(g,m);o.name='Horizonte_arbolado45';o.frustumCulled=false;return o
}
const CAL=[0xe9e6dc,0xdfd8c6,0xf0eee8,0xd9c9a4,0xcfc8bb,0xe3d2b0,0xc7a98a],TEJA=[0x9c5b41,0x8a4d38,0xa96b4c],PIZARRA=[0x4b4f55,0x5b5e61,0x6d6a66]
function caserios(){
 const q=lee(P.c),n=q.length/5,p=[],c=[],u=[],k=new T.Color()
 const v=(x,y,z,a,b,t)=>{p.push(x,y,z);c.push(k.r*t,k.g*t,k.b*t);u.push(a,b)}
 for(let i=0;i<n;i++){
  const x=q[i*5],y=q[i*5+1]/10,z=q[i*5+2],s=q[i*5+3],r=azar(i),L=Math.min(30,Math.max(8.5,Math.sqrt(s*25)*1.15))/2,A=L*(s>30?.5:.72+.2*azar(i+.3)),h=s>34?8.6:5.2+2.6*azar(i+.7),f=h+(s>34?.9:1.7),b=-2.5
  const a=(Math.floor(Math.sin(x*.006)*3+Math.cos(z*.007)*3)*.37+(r<.3?Math.PI/2:0)+(azar(i+.9)-.5)*.3),C=Math.cos(a),S=Math.sin(a),e=(X,Z)=>[x+X*C-Z*S,z+X*S+Z*C]
  const E=[[-L,-A],[L,-A],[L,A],[-L,A]].map(([X,Z])=>e(X,Z)),M=[e(-L,0),e(L,0)]
  k.setHex(CAL[Math.floor(azar(i+.5)*CAL.length)])
  for(let j=0;j<4;j++){const [X,Z]=E[j],[U,W]=E[(j+1)%4],l=j%2?2*A:2*L,t=.94+.06*(j%2);v(U,y+b,W,l,b,t);v(X,y+b,Z,0,b,t);v(X,y+h,Z,0,h,t);v(U,y+b,W,l,b,t);v(X,y+h,Z,0,h,t);v(U,y+h,W,l,h,t)
   if(j%2){const m=M[j===1?1:0];v(U,y+h,W,-9,0,t);v(X,y+h,Z,-9,0,t);v(m[0],y+f,m[1],-9,0,t)}}
  k.setHex((q[i*5+4]?TEJA:PIZARRA)[Math.floor(r*3)])
  for(const [i0,i1,m0,m1] of [[0,1,0,1],[2,3,1,0]]){const [X,Z]=E[i0],[U,W]=E[i1],[m,o]=M[m0],[w,d]=M[m1];v(U,y+h,W,-9,0,1);v(X,y+h,Z,-9,0,1);v(m,y+f,o,-9,0,1);v(U,y+h,W,-9,0,1);v(m,y+f,o,-9,0,1);v(w,y+f,d,-9,0,1)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals()
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0,side:T.DoubleSide})
 m.defines={USE_UV:''}
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  if(vUv.x>-1.){vec2 q45=vec2(fract(vUv.x/2.9),fract(vUv.y/2.8)),w45=fwidth(vUv);float h45=smoothstep(.30,.34,q45.x)*smoothstep(.70,.66,q45.x)*smoothstep(.30,.34,q45.y)*smoothstep(.80,.76,q45.y);
   diffuseColor.rgb*=mix(1.-.72*h45*step(0.,vUv.y),.86,smoothstep(.7,2.2,max(w45.x,w45.y)));}`)}
 m.customProgramCacheKey=()=>'caserios45'
 const o=new T.Mesh(g,m);o.name='Horizonte_caserios45';return o
}
// Las carreteras que salen del mapa continúan sobre el relieve en vez de cortarse en el borde (viveiro45/fuente/limites45.py)
function salidas(){
 const p=[],u=[],I=[]
 for(const {p:L,h,w,c} of V){const n0=p.length/3,n=L.length;let l=0
  L.forEach(([x,z],i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(n-1,i+1)],m=Math.hypot(b[0]-a[0],b[1]-a[1])||1,k=[-(b[1]-a[1])/m,(b[0]-a[0])/m],y=h[i]+(i<3?.36:.24);if(i)l+=Math.hypot(x-a[0],z-a[1]);const W=w/2+.35
   for(const s of [-1,1]){p.push(x+k[0]*s*W,y,z+k[1]*s*W);u.push(s*(w/2+.35),l,c==='service'||w<6?0:1)}
   if(i){const q=n0+i*2;I.push(q-2,q-1,q,q-1,q+1,q)}})}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('via45',new T.Float32BufferAttribute(u,3));g.setIndex(I);g.computeVertexNormals()
 const m=new T.MeshStandardMaterial({color:0x5d5b58,roughness:1,metalness:0,side:T.FrontSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6})
 m.onBeforeCompile=s=>{s.vertexShader='attribute vec3 via45;varying vec3 vV45;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vV45=via45;')
  s.fragmentShader='varying vec3 vV45;\n'+RUIDO+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   diffuseColor.rgb*=.86+.26*n45(vV45.xy*vec2(2.1,.6));if(vV45.z>.5){float a45=abs(vV45.x),k45=fwidth(vV45.x)+.02,e45=smoothstep(.07+k45,.07,abs(a45-3.6)),c45=smoothstep(.06+k45,.06,a45)*step(fract(vV45.y/9.),.55);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.77,.72),max(e45,c45)*.85);}`)}
 m.customProgramCacheKey=()=>'salidas45'
 const o=new T.Mesh(g,m);o.name='Horizonte_salidas45';return o
}
// Puerto deportivo de Viveiro: dos pantalanes y su flota, situados sobre la ortofoto (fuera del mapa jugable). Barcos genéricos sin nombre ni matrícula.
const PANTALANES=[[[403.1,374.6],[415.4,442.7],[[.28,.97,1],[.32,.62,-1]]],[[436.8,356.4],[451.6,437.4],[[.10,.97,1],[.12,.97,-1]]]]
function marina(){
 const p=[],c=[],k=new T.Color(),tri=(a,b,d,h)=>{k.setHex(h);for(const v of [a,b,d]){p.push(...v);c.push(k.r,k.g,k.b)}},quad=(a,b,d,e,h)=>{tri(a,b,d,h);tri(a,d,e,h)},Y=-4.44
 const prisma=(P,y0,y1,h,tapa=h)=>{for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],h)}for(let i=2;i<P.length;i++)tri([P[0][0],y1,P[0][1]],[P[i-1][0],y1,P[i-1][1]],[P[i][0],y1,P[i][1]],tapa)}
 for(const [A,B,L] of PANTALANES){const l=Math.hypot(B[0]-A[0],B[1]-A[1]),t=[(B[0]-A[0])/l,(B[1]-A[1])/l],n=[t[1],-t[0]],q=(u,v)=>[A[0]+t[0]*u+n[0]*v,A[1]+t[1]*u+n[1]*v]
  prisma([q(0,-1.1),q(l,-1.1),q(l,1.1),q(0,1.1)],Y,Y+.62,0x9a9c99,0xb9b2a2)
  for(let u=3;u<l;u+=11)prisma([q(u,-1.35),q(u+.35,-1.35),q(u+.35,-1),q(u,-1)],Y,Y+3.1,0x5e6468)
  for(const [f0,f1,e] of L)for(let u=f0*l,i=0;u<f1*l;u+=4.1,i++){const s=azar(u*3.7+e*9+A[0]);if(s<.12)continue
   const E=7+4.2*azar(u+e),a=1.25+.3*azar(u*2),v0=e>0?1.6:-1.6,d=v=>v0+e*v,color=[0xe9ebea,0xf1f1ee,0xdfe3e4,0x2e4a66,0xe8e6df][Math.floor(azar(u*5.1)*5)],W=[q(u-a,d(0)),q(u+a,d(0)),q(u+a,d(E*.62)),q(u,d(E)),q(u-a,d(E*.62))]
   prisma(W,Y-.1,Y+1.15,color,0xd9d6cc);const m=.62*a,z=E*.2;prisma([q(u-m,d(z)),q(u+m,d(z)),q(u+m*.8,d(z+E*.34)),q(u-m*.8,d(z+E*.34))],Y+1.15,Y+1.15+(s>.5?.75:1.35),0xeef0ef,s>.8?0x35506e:0xe2e3e0)
   if(s>.62){const M=q(u,d(E*.5)),r=.07;prisma([[M[0]-r,M[1]-r],[M[0]+r,M[1]-r],[M[0]+r,M[1]+r],[M[0]-r,M[1]+r]],Y+1,Y+9+E*.45,0xc9cccd);const V=q(u,d(E*.12));quad([M[0],Y+2.5,M[1]],[V[0],Y+2.4,V[1]],[V[0],Y+2.75,V[1]],[M[0],Y+2.85,M[1]],0x3c5a86)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()
 const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:0,side:T.DoubleSide}));o.name='Horizonte_marina45';return o
}
export function horizonte45(){
 let mapa=null;if(NAVEGADOR){mapa=new T.TextureLoader().load(O.img);mapa.colorSpace=T.SRGBColorSpace;mapa.anisotropy=8}
 const o=relieve(mapa);o.name='Horizonte_IGN';o.visible=false
 o.add(arbolado(mapa),caserios(),salidas(),marina())
 o.traverse(q=>{q.userData.altimetria=q.userData.noColision=true;q.receiveShadow=q.castShadow=false;q.matrixAutoUpdate=false})
 return o
}
