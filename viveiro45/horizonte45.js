// Paisaje real que rodea el mapa (0.45). Mismo relieve MDT25 de fase2/horizonte42.json, con ortofoto PNOA a 6 m/px, grano de arbolado,
// masas de árboles donde la ortofoto muestra bosque y caseríos donde muestra tejados (posición real, forma genérica).
// IGN, CC BY 4.0 scne.es · viveiro45/fuente/horizonte45.py. Solo a pie de calle, sin sombras ni colisión: tres lotes en total.
import * as T from 'three'
import D from '../fase2/horizonte42.json'
import O from './horizonte45_orto.json'
import P from './paisaje45.json'
const bytes=s=>typeof atob==='function'?Uint8Array.from(atob(s),c=>c.charCodeAt(0)):Uint8Array.from(Buffer.from(s,'base64'))
const lee=s=>new Int16Array(bytes(s).buffer),azar=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)}
const UV=(x,z)=>[D.u[0]*x+D.u[1]*z+D.u[2],D.v[0]*x+D.v[1]*z+D.v[2]]
const NAVEGADOR=typeof Image!=='undefined'&&typeof document!=='undefined'
const RUIDO=`float r45(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n45(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(r45(i),r45(i+vec2(1,0)),f.x),mix(r45(i+vec2(0,1)),r45(i+1.),f.x),f.y);}\n`
function relieve(mapa){
 const q=lee(D.p),n=q.length/3,p=new Float32Array(q.length),uv=new Float32Array(n*2)
 for(let i=0;i<n;i++){const x=q[i*3],z=q[i*3+2];p[i*3]=x;p[i*3+1]=q[i*3+1]/10;p[i*3+2]=z;[uv[i*2],uv[i*2+1]]=UV(x,z)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));
 // Las astillas del contorno exterior quedaban casi verticales y levantaban un muro sobre el mar abierto
 const I=new Uint16Array(bytes(D.i).buffer),J=[];for(let i=0;i<I.length;i+=3){const [a,b,c]=[I[i]*3,I[i+1]*3,I[i+2]*3],l=(m,n)=>Math.hypot(p[m]-p[n],p[m+2]-p[n+2]),L=Math.max(l(a,b),l(b,c),l(c,a)),A=Math.abs((p[b]-p[a])*(p[c+2]-p[a+2])-(p[c]-p[a])*(p[b+2]-p[a+2]));if(!(L>250&&A/L<14))J.push(I[i],I[i+1],I[i+2])}
 g.setIndex(J);g.computeVertexNormals()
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
   float s45=max(1.-smoothstep(-4.4,-3.6,vM45.y),1.-smoothstep(.3,.7,diffuseColor.a));diffuseColor.a=1.;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.135,.150)*(.9+.2*n45(vM45.xz*.004)*e45),s45);}`)}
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
export function horizonte45(){
 let mapa=null;if(NAVEGADOR){mapa=new T.TextureLoader().load(O.img);mapa.colorSpace=T.SRGBColorSpace;mapa.anisotropy=8}
 const o=relieve(mapa);o.name='Horizonte_IGN';o.visible=false
 o.add(arbolado(mapa),caserios())
 o.traverse(q=>{q.userData.altimetria=q.userData.noColision=true;q.receiveShadow=q.castShadow=false;q.matrixAutoUpdate=false})
 return o
}
