// El gentío (0.48): todos los vecinos, de pie de calle a vista de pájaro, con la misma biblioteca de cuerpos, rostros y ropa.
// · Cada prenda, peinado o cabeza es una malla; quien la lleva es una instancia. Cuarenta rostros distintos salen en una sola llamada de dibujo.
// · Postura, clip y colores viajan en dos texturas: a la tarjeta solo se sube una fila por persona.
// · Cinco niveles de detalle con los mismos vértices. El nivel sale del tamaño en pantalla, igual a pie que en la vista de gestión.
// Solo dibuja. Dónde está cada vecino y qué hace lo decide la simulación.
import * as T from 'three'
import {abrir48,base48,ajusta48,textura48,mapaBits,PEINADOS,CORTE,irisDe,pielDe,multPiel,Z,GRIS} from './cuerpo48.js'
import {comprimida46} from '../texturas46/comprime46.js'
import {PATRON} from './persona48.js'
import {faseMarcha} from '../mise41/avatar/mm-animacion.js'
import {equipar} from '../grafico/global.js'
const ANCHO=1024,CAMPOS=8,f32=Math.fround,PIELES=['hj','hj2','hm','ha','mj','mj2','mm','ma','ah','am','sh','sm']
/** Alto en píxeles a partir del cual se usa cada nivel: 1 cerca, 2 medio, 3 lejos, 4 mínimo. */
export const NIVELES48=[330,120,44]
const VERT=`
in float aVert;in vec4 aHueso,aPeso;in vec2 aZona;in vec2 aQuien;
uniform highp isampler2D uForma;uniform highp sampler2D uGente;uniform highp sampler2DArray uHuesos;uniform float uReloj,uCalz;
flat out int vZ;out vec2 vU;out vec3 vRep;flat out vec4 vTinte;flat out vec4 vPiel;flat out vec4 vPelo;flat out vec4 vMas;out float vCuero;
vec3 desem(float v){vec3 c=vec3(mod(v,256.),mod(floor(v/256.),256.),floor(v/65536.))/255.;return c*(c*(c*.305306011+.682171111)+.012522878);}
mat4 fila_(int h,int f,int t){vec4 a=texelFetch(uHuesos,ivec3(h*3,f,t),0),b=texelFetch(uHuesos,ivec3(h*3+1,f,t),0),c=texelFetch(uHuesos,ivec3(h*3+2,f,t),0);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
mat4 pose_(vec4 k,float ini,vec4 hu,vec4 pe,int ta){float n=abs(k.y),t=(uReloj-ini)*k.z+k.w,f=k.y>0.?fract(t)*n:clamp(t,0.,1.)*(n-1.);
#ifdef LEJOS48
 return fila_(int(hu.x+.5),int(k.x+floor(f)),ta)*pe.x+(pe.y>0.?fila_(int(hu.y+.5),int(k.x+floor(f)),ta)*pe.y:mat4(0.));
#else
 float i=floor(f),e=f-i;int a=int(k.x+i),b=int(k.x+(k.y>0.?mod(i+1.,n):min(i+1.,n-1.)));mat4 m=mat4(0.);for(int q=0;q<4;q++){if(pe[q]<.004)continue;int h=int(hu[q]+.5);m+=(fila_(h,a,ta)*(1.-e)+fila_(h,b,ta)*e)*pe[q];}return m;
#endif
}
vec3 pos48,nor48;
void persona48(){
 int q=int(aQuien.x+.5),i=int(aQuien.y+aVert+.5);ivec4 F=texelFetch(uForma,ivec2(i%${ANCHO},i/${ANCHO}),0);vec3 p=vec3(F.xyz)/15000.;
 vec4 g0=texelFetch(uGente,ivec2(0,q),0),g1=texelFetch(uGente,ivec2(1,q),0),A=texelFetch(uGente,ivec2(2,q),0),M=texelFetch(uGente,ivec2(4,q),0);int ta=int(g1.y+.5);vec4 pe=aPeso;
#ifdef LEJOS48
 pe.zw=vec2(0.);pe/=max(pe.x+pe.y,.001);mat4 m=pose_(A,M.x,aHueso,pe,ta);
#else
 float w=clamp((uReloj-M.x)/max(M.y,.001),0.,1.);w=w*w*(3.-2.*w);mat4 m=pose_(A,M.x,aHueso,pe,ta);if(w<.999)m=pose_(texelFetch(uGente,ivec2(3,q),0),M.z,aHueso,pe,ta)*(1.-w)+m*w;
#endif
 int w0=F.w&65535;vec2 o=vec2(float(w0&255),float(w0>>8))/127.5-1.;vec3 n=vec3(o,1.-abs(o.x)-abs(o.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);
 vec3 P=(m*vec4(p,1.)).xyz*g1.x*vec3(g1.z,1.,g1.z),N=mat3(m)*normalize(n);float c=cos(g0.w),s=sin(g0.w);mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c);pos48=R*P+g0.xyz;nor48=normalize(R*N);vRep=p;
#ifndef SOMBRA48
 int z=int(aZona.x+.5);vZ=z;vU=uv;vCuero=aZona.y;vec4 C=texelFetch(uGente,ivec2(5,q),0),D=texelFetch(uGente,ivec2(6,q),0),E=texelFetch(uGente,ivec2(7,q),0);
 vPiel=vec4(desem(C.x)*1.3,E.x);vPelo=vec4(desem(C.y),D.w);vTinte=vec4(z==1?desem(C.z):z==2?desem(C.w):z==3?(uCalz>.5?desem(g1.w):desem(D.x)):z==5?desem(D.y):z==6?desem(C.y):vec3(${GRIS}),z==1?E.y:0.);vMas=vec4(desem(D.z),E.z);
 if(z==7){float k=E.w;vU=(uv+vec2(mod(k,4.),floor(k/4.)))/vec2(4.,2.);}
#else
 vU=uv;
#endif
}
`
const FRAG=`
flat in int vZ;in vec2 vU;in vec3 vRep;flat in vec4 vTinte;flat in vec4 vPiel;flat in vec4 vPelo;flat in vec4 vMas;in float vCuero;
uniform sampler2D uHoja;uniform mediump sampler2DArray uPieles;
#ifdef CABEZA48
uniform sampler2D uVello,uPestana;uniform vec4 uCelda;
#endif
${PATRON}
`
function octa(x,y,z){const s=1/(Math.abs(x)+Math.abs(y)+Math.abs(z)||1);let a=x*s,b=y*s;if(z<0){const u=(1-Math.abs(b))*(a>=0?1:-1),v=(1-Math.abs(a))*(b>=0?1:-1);a=u;b=v}const q=Math.round((a+1)*127.5)|Math.round((b+1)*127.5)<<8;return q<<16>>16}
const _c=new T.Color(),empaca=h=>{_c.set(h);const r=Math.round(_c.convertLinearToSRGB().r*255),g=Math.round(_c.g*255),b=Math.round(_c.b*255);return r|g<<8|b<<16}
/** H: movimientos horneados por talla (hornear39.js). tallas: orden de las capas. */
export async function crearGentio(grupo,{H,fichas,tallas,max=448,cede=async()=>{}}){
 const A=await abrir48(),filas=Math.max(...tallas.map(t=>H[t].filas)),nb=H[tallas[0]].huesos,an=nb*3
 const TH=new Uint16Array(an*filas*4*tallas.length);tallas.forEach((t,i)=>{TH.set(H[t].textura.image.data,i*an*filas*4)})
 const tex=new T.DataArrayTexture(TH,an,filas,tallas.length);tex.format=T.RGBAFormat;tex.type=T.HalfFloatType;tex.minFilter=tex.magFilter=T.NearestFilter;tex.needsUpdate=true;tex.onUpdate=()=>{tex.image.data=null;tex.onUpdate=null}
 const G=new Float32Array(CAMPOS*max*4),gente=new T.DataTexture(G,CAMPOS,max,T.RGBAFormat,T.FloatType);gente.minFilter=gente.magFilter=T.NearestFilter;gente.needsUpdate=true
 const gris=new T.DataTexture(new Uint8Array([188,188,188,255]),1,1);gris.colorSpace=T.SRGBColorSpace;gris.needsUpdate=true
 const comun={uGente:{value:gente},uHuesos:{value:tex},uReloj:{value:0},uPieles:{value:null},uVello:{value:null},uPestana:{value:null},uCelda:{value:new T.Vector4(...A.c.celda)}}
 comun.uPieles.value=await pieles(A);[comun.uVello.value,comun.uPestana.value]=await Promise.all([textura48(A,'vello',{srgb:false}),textura48(A,'pestana',{srgb:false})]);await cede()
 const mancha=contacto(gente,max);grupo.add(mancha)
 const piezas=new Map(),vivos=new Map(),libres=Array.from({length:max},(_,i)=>max-1-i),E=[];let t=0,cola=[],ocupado=false,cuenta={personas:0,niveles:[0,0,0,0,0]}
 // --- piezas ---------------------------------------------------------------------------------
 function pieza(nombre){
  let p=piezas.get(nombre);if(p)return p;const q=A.c.piezas[nombre],t1=A.dato(`p/${nombre}/t1`);let n=0;for(const v of t1)if(v>=n)n=v+1
  const cabeza=nombre==='cabeza',pelo=nombre.startsWith('pelo_'),geos=[],g0={},B=(a,k,C,norma)=>new T.BufferAttribute(new C(a.subarray(0,n*k)),k,norma),u=A.dato(`p/${nombre}/u`),uv=new Float32Array(n*2);for(let i=0;i<n*2;i++)uv[i]=u[i]/16384
  const z=A.dato(`p/${nombre}/z`),zo=new Float32Array(n*2);for(let i=0;i<n;i++){zo[i*2]=z[i*2];zo[i*2+1]=z[i*2+1]/255}
  Object.assign(g0,{uv:new T.BufferAttribute(uv,2),aHueso:B(A.dato(`p/${nombre}/h`),4,Uint8Array,false),aPeso:B(A.dato(`p/${nombre}/p`),4,Uint8Array,true),aZona:new T.BufferAttribute(zo,2),aVert:new T.BufferAttribute(Float32Array.from({length:n},(_,i)=>i),1),position:new T.BufferAttribute(new Float32Array(n*3),3)})
  p={nombre,n,q,variantes:new Map(),forma:null,datos:null,sucia:false,niveles:[],cabeza,pelo,uForma:{value:null},uHoja:{value:gris},normal:null,lista:false};piezas.set(nombre,p)
  const base={uForma:p.uForma,uHoja:p.uHoja,uCalz:{value:/^(zapato|vestir|deportiva)$/.test(nombre)?1:0},...comun}
  const hazlo=(lejos)=>{
   const m=new T.MeshStandardMaterial({roughness:.9,side:pelo||!cabeza?T.DoubleSide:T.FrontSide});m.name='Gente48_'+nombre;if(pelo||cabeza)m.alphaTest=.36;m.defines={...m.defines,...(lejos?{LEJOS48:''}:{}),...(cabeza?{CABEZA48:''}:{}),...(pelo?{PELO48:''}:{})}
   if(p.normal&&!lejos){m.normalMap=p.normal;m.normalScale.setScalar(cabeza?.5:.9)}
   m.onBeforeCompile=s=>{Object.assign(s.uniforms,base);s.vertexShader=(/\bUSE_UV\b|attribute vec2 uv/.test(s.vertexShader)?'':'')+VERT.replace(/^/,'')+s.vertexShader.replace('#include <uv_vertex>','persona48();\n#include <uv_vertex>').replace('#include <beginnormal_vertex>','vec3 objectNormal=nor48;').replace('#include <begin_vertex>','vec3 transformed=pos48;')
    s.fragmentShader=FRAG+s.fragmentShader.replace('#include <map_fragment>',`
 vec2 dx48=dFdx(vU),dy48=dFdy(vU);float op48=1.;vec3 c48;float ro48=.9;
 if(vZ==0){c48=textureGrad(uPieles,vec3(vU,vPiel.w),dx48,dy48).rgb*vPiel.rgb;ro48=.56;
  #ifdef CABEZA48
   c48=mix(c48,vPelo.rgb*.8,vCuero*vPelo.w);
   #ifndef LEJOS48
   vec2 q48=(vU-uCelda.xy)/uCelda.zw;if(q48.x>0.&&q48.x<1.&&q48.y>0.&&q48.y<1.){vec3 ce=texture(uVello,vec2(q48.x*.5,q48.y)).rgb,ba=texture(uVello,vec2(q48.x*.5+.5,q48.y)).rgb;float k=vMas.w,es=floor(k/10.),fu=fract(k),ti=mod(floor(k),10.);float a=ti<.5?ba.r:ti<1.5?ba.g:ba.b;c48=mix(c48,vPelo.rgb*.55,1.-(1.-min(.92,(es<.5?ce.r:es<1.5?ce.g:ce.b)))*(1.-min(.9,a*fu)));}
   #endif
  #endif
 }
 #ifdef CABEZA48
 else if(vZ==7){c48=textureGrad(uHoja,vU,dx48,dy48).rgb;ro48=.12;}
 else{op48=texture(uPestana,vU).r;c48=vec3(.012,.008,.006);}
 #else
 else{vec4 h48=textureGrad(uHoja,vU,dx48,dy48);c48=h48.rgb/${GRIS.toFixed(6)}*vTinte.rgb;
  #ifdef PELO48
   op48=h48.a;ro48=.55;
  #else
   if(vTinte.w>.5)c48=mix(c48,vMas.rgb*h48.g/${GRIS.toFixed(6)},patron48(vRep,vTinte.w)*.85);if(vZ==5)ro48=.55;
  #endif
 }
 #endif
 diffuseColor=vec4(c48,op48);`).replace('#include <roughnessmap_fragment>','float roughnessFactor=ro48;').replace('#include <aomap_fragment>',`#include <aomap_fragment>
 #ifndef LEJOS48
 if(vZ==0){float nv=clamp(dot(geometryNormal,geometryViewDir),0.,1.);float b=pow(1.-nv,2.6);vec3 t=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;reflectedLight.indirectDiffuse+=t*vec3(.55,.16,.08)*b*.5;reflectedLight.directSpecular*=.55;reflectedLight.indirectSpecular*=.6;}
 #endif`)
    if(m.normalMap&&!cabeza)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','if(vZ!=0){\n#include <normal_fragment_maps>\n}')
   }
   m.customProgramCacheKey=()=>'gente48'+(lejos?'L':'')+(cabeza?'C':'')+(pelo?'P':'')+(m.normalMap?'N':'');return equipar(m)}
  const sombra=(()=>{const m=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide});m.allowOverride=false;m.name='Sombra48';m.defines={SOMBRA48:'',LEJOS48:''};const al=pelo;m.onBeforeCompile=s=>{Object.assign(s.uniforms,base);s.vertexShader=VERT.replace(/flat out [^;]+;|out vec3 vRep;|out float vCuero;/g,x=>x)+s.vertexShader.replace('#include <uv_vertex>','persona48();\n#include <uv_vertex>').replace('#include <begin_vertex>','vec3 transformed=pos48;');if(al)s.fragmentShader='in vec2 vU;uniform sampler2D uHoja;\n'+s.fragmentShader.replace('#include <map_fragment>','if(texture(uHoja,vU).a<.36)discard;')};m.customProgramCacheKey=()=>'sombra48'+(al?'P':'');return m})()
  for(let k=1;k<5;k++){const ix=A.dato(`p/${nombre}/t${k}`),g=new T.InstancedBufferGeometry();for(const a in g0)g.setAttribute(a,g0[a]);g.setIndex(new T.BufferAttribute(new Uint16Array(ix),1));const quien=new T.InstancedBufferAttribute(new Float32Array(32*2),2);quien.setUsage(T.DynamicDrawUsage);g.setAttribute('aQuien',quien);g.instanceCount=0;g.boundingSphere=new T.Sphere(new T.Vector3(),1e9)
   const m=new T.Mesh(g,hazlo(k>2));m.name=`Gente48_${nombre}_${k}`;m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;m.visible=false;m.raycast=()=>{};Object.assign(m.userData,{noColision:true,gente48:true,sombra48:sombra});grupo.add(m);p.niveles[k]={m,g,quien,n:0}}
  p.rehaz=()=>{for(let k=1;k<5;k++){const a=p.niveles[k].m;if(k<3&&p.normal){a.material.dispose();a.material=hazlo(false)}}}
  if(q.tex)(async()=>{p.uHoja.value=await textura48(A,q.tex,{alfa:pelo});const nn=cabeza?'pieln_hm':q.tex+'_n';if(A.hay(nn)){p.normal=await textura48(A,nn,{srgb:false});p.rehaz()}p.lista=true})().catch(e=>console.warn('Gente:',e))
  return p
 }
 /** Una variante: la pieza puesta en una talla o en un rostro. Se ajusta una vez y se queda en la textura de la pieza. */
 function variante(p,cara,talla){
  const k=cara?cara.id:talla;let v=p.variantes.get(k);if(v!=null)return v
  v=p.variantes.size*p.n;p.variantes.set(k,v);const {V,N}=ajusta48(A,p.nombre,base48(A,cara,talla),p.n,1),total=v+p.n,alto=Math.ceil(total/ANCHO);if(!p.datos||p.datos.length<alto*ANCHO*4){const d=new Int16Array(Math.ceil(alto*1.6)*ANCHO*4);if(p.datos)d.set(p.datos);p.datos=d;p.forma?.dispose();p.forma=new T.DataTexture(d,ANCHO,d.length/ANCHO/4,T.RGBAIntegerFormat,T.ShortType);p.forma.internalFormat='RGBA16I';p.forma.minFilter=p.forma.magFilter=T.NearestFilter;p.uForma.value=p.forma}
  const D=p.datos;for(let i=0,j=v*4;i<p.n;i++,j+=4){D[j]=V[i*3]*15000;D[j+1]=V[i*3+1]*15000;D[j+2]=V[i*3+2]*15000;D[j+3]=octa(N[i*3],N[i*3+1],N[i*3+2])}p.forma.needsUpdate=true;return v
 }
 // --- personas -------------------------------------------------------------------------------
 /** s: {talla,cara,peinado,arriba,abajo,pies,col:{piel,pelo,a,b,s,p,t},patron,escala,ancho}. Devuelve el número de plaza o -1 si no cabe. */
 function crea(n,s,{clip='espera',fase=0}={}){
  if(!libres.length)return -1;const i=libres.pop(),c=A.cara.get(s.cara),ta=tallas.indexOf(s.talla),e=E[i]={n,s,i,ta,clip,ritmo:1,ini:t,P:[],ver:false,px:0,nivel:0}
  viste(i,s);const o=i*CAMPOS*4;G[o+4]=s.escala;G[o+5]=ta;G[o+6]=s.ancho||1;_pon(o+8,ta,clip,1,fase);_pon(o+12,ta,clip,1,fase);G[o+16]=t;G[o+17]=.001;G[o+18]=t;vivos.set(i,e);void c;return i
 }
 function viste(i,s){
  const e=E[i],c=A.cara.get(s.cara),o=i*CAMPOS*4,m=multPiel(A,c);e.s=s;_c.setRGB(...m.map(v=>v/1.3));const pi=empaca('#'+_c.getHexString())
  e.P=[[pieza('cabeza'),variante(pieza('cabeza'),c)]];if(s.peinado){const p=pieza('pelo_'+s.peinado);e.P.push([p,variante(p,c)])}for(const k of [s.arriba,s.abajo,s.pies])if(k){const p=pieza(k);e.P.push([p,variante(p,null,s.talla)])}
  G[o+7]=empaca(s.col.m??'#d5d3cc')
  const q=s.col,b=c.genero>=.5&&c.edad>.45?c.barba>.5?[1,Math.min(.9,.45+c.barba*.5)]:c.barba>0?[c.barba>.42?2:0,.6]:[0,.25]:[0,0],ce=c.genero<.5?0:c.id.charCodeAt(5)%2?2:0
  G.set([pi,empaca(q.pelo),empaca(q.a),empaca(q.b??q.a)],o+20);G.set([empaca(q.s??'#dedad0'),empaca(q.p??'#2b221d'),empaca(q.t??'#2b3038'),s.peinado?.85:c.corte==='rapado'?.58:c.corte==='corona'?.45:.05],o+24);G.set([PIELES.indexOf(pielDe(c)),s.patron||0,ce*10+b[0]+b[1],irisDe(c)],o+28)
 }
 function _pon(o,ta,clip,ritmo,fase){const c=H[tallas[ta]].clips[clip];if(!c)throw Error('Clip sin hornear: '+clip);G[o]=c.fila;G[o+1]=c.ciclo?c.n:-c.n;G[o+2]=ritmo/c.dur;G[o+3]=fase}
 return {
  A,E,piezas,vivos,cuenta,tallas,H,get t(){return t},crea,viste,
  tieneClip:(ta,c)=>!!H[ta].clips[c],
  libera(i){vivos.delete(i);E[i]=null;libres.push(i)},
  lleva(i,x,y,z,giro){const o=i*CAMPOS*4;G[o]=x;G[o+1]=y;G[o+2]=z;G[o+3]=giro},
  /** Cambia de clip con fundido. fase null: entre marchas se iguala el paso. */
  cambia(i,clip,{fundido=.3,fase=null,ritmo=1}={}){const e=E[i],o=i*CAMPOS*4,F=fichas[e.s.talla],a=H[e.s.talla].clips[e.clip],u=(((t-e.ini)*G[o+10]+G[o+11])%1+1)%1;let f=fase;if(f==null)f=F[clip].velocidad_m_s&&F[e.clip].velocidad_m_s?faseMarcha(F[e.clip],F[clip],u*a.dur)/F[clip].duracion_s%1:0
   for(let k=0;k<4;k++)G[o+12+k]=G[o+8+k];G[o+16]=t;G[o+17]=fundido;G[o+18]=e.ini;_pon(o+8,e.ta,clip,ritmo,f);e.clip=clip;e.ritmo=ritmo;e.ini=t},
  /** Reparte a las personas visibles entre niveles y prepara el dibujo. tamano(x,y,z): alto en píxeles de una persona ahí. */
  avanza(dt,tamano,ligero=1){
   t+=dt;if(t>3600){for(const e of vivos.values()){const o=e.i*CAMPOS*4;for(const k of [8,12]){const ini=k===8?e.ini:G[o+18];G[o+k+3]=((t-ini)*G[o+k+2]+G[o+k+3])%1}G[o+16]=-9;G[o+17]=.001;G[o+18]=0;e.ini=0}t=0;for(const e of vivos.values())G[e.i*CAMPOS*4+16]=0}
   comun.uReloj.value=t;for(const p of piezas.values())for(let k=1;k<5;k++)p.niveles[k].n=0
   cuenta.personas=0;cuenta.niveles.fill(0);const QM=mancha.geometry.attributes.aQuien;let nm=0
   for(const e of vivos.values()){if(!e.ver)continue;const o=e.i*CAMPOS*4,px=tamano(G[o],G[o+1],G[o+2])/ligero,h=e.nivel;if(px<4.5)continue;let k=px>NIVELES48[0]*(h===1?.88:1)?1:px>NIVELES48[1]*(h&&h<=2?.88:1)?2:px>NIVELES48[2]*(h&&h<=3?.88:1)?3:4;e.nivel=k;e.px=px;cuenta.personas++;cuenta.niveles[k]++;if(px>14&&!e.sinMancha)QM.array[nm++]=e.i
    for(const [p,v] of e.P){const L=p.niveles[k],n=L.n++;if(n*2>=L.quien.array.length){const a=new Float32Array(L.quien.array.length*2);a.set(L.quien.array);const q=new T.InstancedBufferAttribute(a,2);q.setUsage(T.DynamicDrawUsage);L.g.dispose();L.g.setAttribute('aQuien',q);L.quien=q}L.quien.array[n*2]=e.i;L.quien.array[n*2+1]=v}}
   for(const p of piezas.values())for(let k=1;k<5;k++){const L=p.niveles[k];L.m.visible=L.n>0;L.g.instanceCount=L.n;if(L.n){L.quien.clearUpdateRanges();L.quien.addUpdateRange(0,L.n*2);L.quien.needsUpdate=true}}
   mancha.visible=nm>0;mancha.geometry.instanceCount=nm;if(nm){QM.clearUpdateRanges();QM.addUpdateRange(0,nm);QM.needsUpdate=true}
   if(cuenta.personas)gente.needsUpdate=true
  },
  /** Persona bajo un rayo, para elegirla con el ratón: cilindro de su tamaño. */
  toca(rayo){let m=null,d=1e9;const a=new T.Vector3(),b=new T.Vector3(),p=new T.Vector3(),cerca=new T.Vector3();for(const e of vivos.values()){if(!e.ver)continue;const o=e.i*CAMPOS*4;a.set(G[o],G[o+1]+.1,G[o+2]);b.set(G[o],G[o+1]+1.72*e.s.escala,G[o+2]);const q=rayo.distanceSqToSegment(a,b,p);if(q<.28**2){const k=p.distanceTo(rayo.origin);if(k<d){d=k;m=e;cerca.copy(p)}}}return m&&{e:m,distance:d,point:cerca}},
  destruye(){for(const p of piezas.values()){for(let k=1;k<5;k++){const L=p.niveles[k];L.m.removeFromParent();L.g.dispose();L.m.material.dispose()}p.forma?.dispose()}mancha.removeFromParent();mancha.geometry.dispose();mancha.material.dispose();tex.dispose();gente.dispose()}
 }
}
/** Oscurecimiento bajo los pies: una sola llamada para toda la calle. Sin él, a la sombra de las casas la gente parece flotar. */
/** La misma mancha para una persona suelta (protagonista y familia). */
export function mancha48(){const m=new T.Mesh(new T.PlaneGeometry(.68,.8).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;vec4 v=modelViewMatrix*vec4(position.x,.02,position.z,1.);if(isOrthographic)v.z+=.09;else v.xyz*=1.-min(.3,.09/length(v.xyz));gl_Position=projectionMatrix*v;}',fragmentShader:'varying vec2 q;void main(){float d=1.-min(1.,dot(q,q));gl_FragColor=vec4(0.,0.,0.,d*d*.5);}'}));m.name='Contacto';m.renderOrder=1;m.raycast=()=>{};m.userData.noColision=true;return m}
function contacto(gente,max){
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,0,-1,-1,0,1,1,0,1,1,0,-1]),3));g.setIndex([0,1,2,0,2,3])
 const q=new T.InstancedBufferAttribute(new Float32Array(max),1);q.setUsage(T.DynamicDrawUsage);g.setAttribute('aQuien',q);g.instanceCount=0;g.boundingSphere=new T.Sphere(new T.Vector3(),1e9)
 const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{uGente:{value:gente}},
  vertexShader:`in float aQuien;uniform highp sampler2D uGente;out vec2 vQ;void main(){int q=int(aQuien+.5);vec4 a=texelFetch(uGente,ivec2(0,q),0),b=texelFetch(uGente,ivec2(1,q),0);vQ=position.xz;float c=cos(a.w),s=sin(a.w);vec2 r=position.xz*vec2(.34,.40)*b.x;vec4 v=viewMatrix*vec4(a.x+c*r.x+s*r.y,a.y+.02,a.z-s*r.x+c*r.y,1.);if(isOrthographic)v.z+=.09;else v.xyz*=1.-min(.3,.09/length(v.xyz));gl_Position=projectionMatrix*v;}`,
  fragmentShader:`in vec2 vQ;void main(){float d=1.-min(1.,dot(vQ,vQ));gl_FragColor=vec4(0.,0.,0.,d*d*.5);}`}))
 m.name='Mancha48';m.frustumCulled=false;m.visible=false;m.renderOrder=1;m.raycast=()=>{};m.userData.noColision=true;return m
}
async function pieles(A){
 const L=await Promise.all(PIELES.map(k=>comprimida46(A.imagen('piel_'+k),{conAlfa:false})))
 if(L.every(t=>t)){const a=L[0],mm=a.mipmaps.map((m,i)=>{const d=new Uint8Array(m.data.byteLength*L.length);L.forEach((t,k)=>{const q=t.mipmaps[i].data;d.set(new Uint8Array(q.buffer,q.byteOffset,q.byteLength),k*m.data.byteLength)});return {data:d,width:m.width,height:m.height}})
  const t=new T.CompressedArrayTexture(mm,a.image.width,a.image.height,L.length,a.format,a.type);t.colorSpace=T.SRGBColorSpace;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=false;t.anisotropy=4;t.needsUpdate=true;t.onUpdate=()=>{for(const m of t.mipmaps)m.data=null;t.onUpdate=null};for(const q of L)q.dispose();return t}
 for(const t of L)t?.dispose();const n=512,d=new Uint8Array(n*n*4*PIELES.length),c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true})
 for(let k=0;k<PIELES.length;k++){x.drawImage(await mapaBits(A.imagen('piel_'+PIELES[k])),0,0,n,n);d.set(x.getImageData(0,0,n,n).data,k*n*n*4)}
 const t=new T.DataArrayTexture(d,n,n,PIELES.length);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};return t
}
void f32;void CORTE;void Z
export {PEINADOS}
