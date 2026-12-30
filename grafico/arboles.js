// Arbolado: tronco y ramas con volumen y follaje de tarjetas de hojas recortadas, instanciado por zonas de 96 m.
// Luz a través de la hoja, oclusión interior, viento y densidad según estación y calidad.
import * as T from 'three'
import {U,repartir,calidad} from './comun.js'
import {calidadLuz} from './global.js'
import {material38} from './material.js'
import {vestir} from './superficies.js'
import {copas,troncos} from './copas.mjs'
let tex
function hojas(){
 if(tex)return tex
 const n=512,c=document.createElement('canvas');c.width=c.height=n
 const g=c.getContext('2d');let s=4177
 const az=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
 g.lineCap='round'
 const hoja=(x,y,a,l,luz)=>{g.save();g.translate(x,y);g.rotate(a)
  const q=g.createLinearGradient(0,-l*.3,0,l*.3);q.addColorStop(0,`hsl(${78+az()*26},${26+az()*16}%,${luz+12}%)`);q.addColorStop(1,`hsl(${82+az()*26},${28+az()*14}%,${luz-10}%)`)
  g.fillStyle=q;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(l*.25,-l*.42,l*.75,-l*.36,l,0);g.bezierCurveTo(l*.75,l*.36,l*.25,l*.42,0,0);g.fill()
  g.strokeStyle=`rgba(225,232,190,.28)`;g.lineWidth=1.3;g.beginPath();g.moveTo(l*.05,0);g.lineTo(l*.92,0);g.stroke();g.restore()}
 for(let r=0;r<15;r++){ // ramillas desde el centro
  const a=r*2.399+az()*.5,L=n*(.27+.20*az());let x=n/2+az()*26-13,y=n/2+az()*26-13,d=a
  for(let k=0;k<11;k++){
   const u=x+Math.cos(d)*L/11,v=y+Math.sin(d)*L/11
   g.strokeStyle='#5c4c38';g.lineWidth=3.2*(1-k/13);g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
   for(const e of [-1,1])if(az()<.94)hoja(u,v,d+e*(.55+.6*az()),n*(.054+.034*az()),40+34*az())
   x=u;y=v;d+=(az()-.5)*.5
  }
  hoja(x,y,d,n*.075,62)
 }
 const im=g.getImageData(0,0,n,n),d=im.data;let R=0,G=0,B=0,m=0
 for(let i=0;i<d.length;i+=4)if(d[i+3]>200){R+=d[i];G+=d[i+1];B+=d[i+2];m++}
 R/=m;G/=m;B/=m
 for(let i=0;i<d.length;i+=4)if(d[i+3]<200){const a=d[i+3]/200;d[i]=d[i]*a+R*(1-a);d[i+1]=d[i+1]*a+G*(1-a);d[i+2]=d[i+2]*a+B*(1-a)}
 tex=new T.DataTexture(new Uint8Array(d.buffer),n,n);Object.assign(tex,{colorSpace:T.SRGBColorSpace,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,anisotropy:4,needsUpdate:true})
 tex.userData.media=[R/255,G/255,B/255]
 return tex
}
const vivos=new Set()
export function materialHoja(){
 const m=new T.MeshStandardMaterial({map:hojas(),alphaTest:.42,side:T.DoubleSide,roughness:.72,metalness:0});m.name='hoja38';m.userData.g38=true
 const definir=()=>{m.defines={...m.defines,STANDARD:'',GRAFICO38:'',AO38:'vHoja.w',FAROLES38:Math.min(2,calidadLuz.faroles),MUESTRAS38:Math.min(8,calidadLuz.muestras)};m.alphaToCoverage=calidad.post>1};definir()
 m.userData.definir=()=>{definir();m.needsUpdate=true};vivos.add(m)
 const med=tex.userData.media.map(v=>Math.max(.02,v**2.2).toFixed(4))
 m.onBeforeCompile=s=>{
  repartir(s)
  s.vertexShader='attribute vec4 copa38;varying vec4 vHoja;varying vec2 vHoja2;uniform float tiempo38;uniform vec4 clima38,vista38;\n'+s.vertexShader
   .replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\ntransformedNormal=normalize(mat3(viewMatrix)*normalize(copa38.xyz+vec3(0.,.12,0.)));vHoja=vec4(copa38.xyz,copa38.w);')
   .replace('#include <begin_vertex>',`#include <begin_vertex>
    {mat3 im=mat3(instanceMatrix);vec3 c=instanceMatrix[3].xyz;float e=dot(im[0],im[0]);
     float f=tiempo38*1.5+c.x*.21+c.z*.17,v=clima38.w*vista38.z;
     vec3 w=vec3(sin(f)+.45*sin(f*2.7+c.y),.35*sin(f*1.9+c.x),.7*cos(f*.83+c.z))*.052*v*(.3+copa38.w);
     w+=vec3(sin(tiempo38*7.+c.z*9.+position.x*5.),cos(tiempo38*6.1+c.x*7.),0.)*.016*v*length(position.xy);
     transformed+=transpose(im)*w/e;vHoja2=vec2(fract(c.x*3.7+c.z*5.3),c.y);}`)
  s.fragmentShader='varying vec4 vHoja;varying vec2 vHoja2;\n'+s.fragmentShader
   .replace('#include <map_fragment>',`{vec4 q=texture2D(map,vMapUv);vec2 px=fwidth(vMapUv)*512.;float mip=max(0.,log2(max(px.x,px.y)));
     q.a*=1.+.30*min(mip,4.);diffuseColor.rgb*=q.rgb/vec3(${med});diffuseColor.a*=min(1.,q.a);}`)
   .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(vec3(1.),estacion38,.85)*(.80+.42*vHoja2.x);diffuseColor.rgb*=1.-.16*clima38.x;')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.74,.42,clima38.x);')
   .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    {float tr=max(0.,.55-dot(normalM38,solDir38));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.05,1.12,.42)*solCol38*tr*tr*.10*(.35+.65*solar38f)*step(0.,solDir38.y);reflectedLight.directDiffuse*=mix(.45,1.,vHoja.w);}`)
 }
 m.customProgramCacheKey=()=>'hoja38'
 return m
}
// Tronco normalizado: altura 1 hasta el centro de la copa, ramas hasta radio 1
function geometriaTronco(){
 const pos=[],rgb=[];const c=new T.Color(0x6d5d4b)
 const tubo=(a,b,r0,r1,n=7)=>{
  const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A).normalize(),u=new T.Vector3(1,0,.3).cross(d).normalize(),v=d.clone().cross(u)
  const p=(j,P,r)=>{const t=j*2*Math.PI/n;return P.clone().addScaledVector(u,r*Math.cos(t)).addScaledVector(v,r*Math.sin(t)).toArray()}
  for(let j=0;j<n;j++){const q=[p(j,A,r0),p(j+1,A,r0),p(j+1,B,r1),p(j,B,r1)];for(const k of [0,1,2,0,2,3])pos.push(...q[k])}
 }
 // Radio en unidades de tronco (×r de la instancia); las ramas se escalan aparte con la copa
 tubo([0,-.03,0],[.02,.10,0],.62,.40,9);tubo([.02,.10,0],[-.02,.42,.02],.40,.33,9);tubo([-.02,.42,.02],[.03,.78,-.02],.33,.24,8);tubo([.03,.78,-.02],[0,1.18,0],.24,.08,6)
 return pos
}
const RAMAS=Array.from({length:8},(_,i)=>{const a=i*2.399+.4,h=.50+.055*i;return [[0,h,0],[Math.cos(a)*.62,h+.30+.05*(i%3),Math.sin(a)*.62],.13-.007*i]})
const base=new T.Color(),hsl={}
export function crearArbolado(scene){
 const grupo=new T.Group();grupo.name='Arbolado38';scene.add(grupo)
 let version=-1,hoja,corteza,lotes=[],est=-1,firma=''
 const uno=new T.PlaneGeometry(1,1)
 // Las copas y los troncos solo se añaden. Cada cuadro de 96 m guarda los suyos y se rehace solo él cuando recibe alguno nuevo:
 // antes, cada manzana que se cargaba rehacía el arbolado de toda la villa (100–270 ms de golpe sin GPU).
 const celdas=new Map(),sucias=new Set();let ic=0,it=0
 const celda=(x,z)=>{const k=Math.floor(x/96)+','+Math.floor(z/96);let q=celdas.get(k);if(!q)celdas.set(k,q={c:[],t:[],l:[]});sucias.add(q);return q}
 function recibir(){for(;ic<copas.length;ic++)celda(copas[ic].x,copas[ic].z).c.push(copas[ic]);for(;it<troncos.length;it++)celda(troncos[it].x,troncos[it].z).t.push(troncos[it]);version=copas.version}
 /** Rehace cuadros pendientes durante unos `ms`; al menos uno. */
 function construir(ms=3){
  const fin=performance.now()+ms
  for(const q of sucias){sucias.delete(q);levantar(q);if(performance.now()>=fin)break}
  firma=''
 }
 function levantar(q){
  hoja??=materialHoja();corteza??=material38()
  for(const l of q.l){grupo.remove(l);l.geometry.dispose();l.dispose()}
  if(q.l.length)lotes=lotes.filter(l=>!q.l.includes(l));q.l=[]
  const {c:cs,t:ts}=q,poner=m=>{grupo.add(m);lotes.push(m);q.l.push(m)}
  const o=new T.Object3D(),n=new T.Vector3(),col=new T.Color()
  {
   const fichas=[]
   for(const c of cs){
    let s=Math.abs(Math.round(c.x*131)*7919^Math.round(c.z*131)*104729)+1
    const az=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
    const R=(c.rx+c.rz+c.ry)/3,lado=T.MathUtils.clamp(R*.74,.42,1.75),ralo=c.ralo??1,N=Math.round(T.MathUtils.clamp(15*(R/lado)**2*2.6,18,120)*ralo)
    base.set(c.color);base.getHSL(hsl)
    for(let i=0;i<N;i++){
     const h=1-2*(i+.5)/N,a=i*2.39996+az(),q=Math.sqrt(1-h*h);n.set(q*Math.cos(a),h,q*Math.sin(a))
     const f=.52+.44*Math.sqrt(az())
     fichas.push({p:[c.x+n.x*c.rx*f,c.y+n.y*c.ry*f,c.z+n.z*c.rz*f],n:n.toArray(),ao:T.MathUtils.clamp(.18+.62*((f-.5)/.46)+.26*(h*.5+.5),.16,1),s:lado*(ralo<1?1.4:1)*(.8+.5*az()),r:[az()*6.28,az()*6.28,az()*6.28],
      c:[hsl.h+(az()-.5)*.035,Math.min(.55,hsl.s*(.92+.3*az())),hsl.l*(.78+.42*az())],k:az()})
    }
   }
   fichas.sort((a,b)=>a.k-b.k) // orden aleatorio: cualquier prefijo es una copa menos densa, no media copa
   if(fichas.length){
    const g=uno.clone(),m=new T.InstancedMesh(g,hoja,fichas.length),at=new Float32Array(fichas.length*4)
    fichas.forEach((f,i)=>{o.position.set(...f.p);n.set(...f.n);o.lookAt(f.p[0]+f.n[0]+Math.sin(f.r[0])*.9,f.p[1]+f.n[1]*.6+Math.cos(f.r[1])*.8,f.p[2]+f.n[2]+Math.sin(f.r[2])*.9);o.rotateZ(f.r[0]);o.scale.setScalar(f.s);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,col.setHSL(...f.c));at.set([...f.n,f.ao],i*4)})
    g.setAttribute('copa38',new T.InstancedBufferAttribute(at,4))
    m.name='Follaje38';m.castShadow=m.receiveShadow=true;m.userData.total=fichas.length;m.computeBoundingSphere();poner(m)
   }
   if(ts.length){
    const P=geometriaTronco(),pos=[],ramas=[]
    for(const t of ts){
     const h=t.y1-t.y0,R=Math.max(.8,t.copa),g=Math.abs(Math.sin(t.x*12.9+t.z*7.7))*6.28,co=Math.cos(g),si=Math.sin(g)
     const mete=(x,y,z)=>pos.push(t.x+x*co-z*si,t.y0+y*h,t.z+x*si+z*co)
     for(let i=0;i<P.length;i+=3)mete(P[i]*t.r*1.9+Math.sin(P[i+1]*3)*.10*h*.2,P[i+1],P[i+2]*t.r*1.9)
     for(const [a,b,r] of RAMAS){
      const A=new T.Vector3(0,a[1]*h,0),B=new T.Vector3(b[0]*R,b[1]*h,b[2]*R),d=B.clone().sub(A),u=new T.Vector3(0,1,.2).cross(d).normalize(),v=d.clone().normalize().cross(u),w=r*t.r*4.2
      const p=(j,C,q)=>C.clone().addScaledVector(u,q*Math.cos(j*2*Math.PI/5)).addScaledVector(v,q*Math.sin(j*2*Math.PI/5))
      for(let j=0;j<5;j++){const q=[p(j,A,w),p(j+1,A,w),p(j+1,B,w*.3),p(j,B,w*.3)];for(const k of [0,1,2,0,2,3])mete(q[k].x,q[k].y/h,q[k].z)}
     }
    }
    const g=new T.BufferGeometry(),c=new T.Color(0x7a6a57),rgb=new Float32Array(pos.length);for(let i=0;i<rgb.length;i+=3)rgb.set([c.r,c.g,c.b],i)
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(rgb,3));g.computeVertexNormals();vestir(g,{contexto:'verde',id:'tronco'})
    const cap=g.attributes.capa38.array;for(let i=0;i<cap.length;i+=4)cap[i]=15
    const m=new T.Mesh(g,corteza);m.name='Troncos38';m.castShadow=m.receiveShadow=true;m.dispose=()=>{};poner(m)
   }
  }
 }
 return {grupo,
  actualizar({estacion=2,v=60,ojo=null}){
   if(copas.version!==version)recibir()
   if(sucias.size)construir()
   // Densidad: calidad, estación (caduco en invierno) y zoom. Lo que se quita en número se compensa en tamaño.
   const q=[.34,.6,1,1][calidad.vegetacion],e=[.42,.92,1,.86][estacion]??1,z=calidad.vegetacion>2?1:v>420?.45:v>200?.7:1,f=[calidad.vegetacion,estacion,z,ojo?Math.round(ojo.x/8)+','+Math.round(ojo.z/8):''].join()
   if(f!==firma){firma=f;for(const l of lotes){
     // 0.44: a pie, los cuadros lejanos dibujan parte de sus hojas y, muy lejos, no dibujan los troncos
     if(ojo&&!l.boundingSphere&&!l.geometry.boundingSphere)l.geometry.computeBoundingSphere()
     const s=ojo&&(l.boundingSphere??l.geometry.boundingSphere),d=s?s.center.distanceTo(ojo)-s.radius:0
     if(l.isInstancedMesh)l.count=Math.max(6,Math.round(l.userData.total*q*e*z*(d>170?.4:d>85?.7:1)));else l.visible=d<230
    }}
  },
  /** Termina todo lo pendiente (arranque y capturas). Generador: un cuadro por paso. */
  *completar(){recibir();while(sucias.size){construir(0);yield}},
  recompilar(){for(const m of vivos)m.userData.definir()},
  get total(){return {copas:copas.length,troncos:troncos.length,tarjetas:lotes.reduce((s,l)=>s+(l.isInstancedMesh?l.count:0),0)}}}
}
