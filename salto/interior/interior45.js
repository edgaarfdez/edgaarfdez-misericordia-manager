// Interiores del Salto Generacional: vivienda del presidente y museo. Misma interfaz que mundo393/salas.js (p, l, mueve, pintar, presentes, destruir).
// Mientras se está dentro no se dibuja la ciudad; la simulación sigue. El modelo se prepara al acercarse a la puerta, no al entrar.
import * as T from 'three'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {plano,ESCALERA_CASA} from './plano45.mjs'
import {material45} from './material45.js'
import {gente45} from './gente45.js'
import {PUNTOS45,SALAS45} from './puntos45.mjs'
import * as mTex from './texturas45.bin.js'
import * as mCasa from './casa45.bin.js'
import * as mMuseo from './museo45.bin.js'
const FUENTE={casa:mCasa,museo:mMuseo},suave=(k,dt)=>1-Math.exp(-k*dt),lim=(v,a,b)=>Math.min(b,Math.max(a,v)),corto=a=>Math.atan2(Math.sin(a),Math.cos(a))
const abre=b=>{const n=new DataView(b.buffer,b.byteOffset).getUint32(0,true);return [JSON.parse(new TextDecoder().decode(b.subarray(4,4+n))),([o,l])=>b.subarray(4+n+o,4+n+o+l)]}
async function imagen(b,{srgb=true,repite=true,mip=true}={}){
 const i=await createImageBitmap(new Blob([b],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none'}),t=new T.Texture(i);t.flipY=false;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;if(repite)t.wrapS=t.wrapT=T.RepeatWrapping
 t.generateMipmaps=mip;t.minFilter=mip?T.LinearMipmapLinearFilter:T.LinearFilter;t.anisotropy=mip?6:1;t.needsUpdate=true;return t
}
let texturas
const cargarTexturas=()=>texturas??=(async()=>{const [c,z]=abre(await mTex.leer()),r={};await Promise.all(Object.entries(c).map(async([k,v])=>{r[k]={c:await imagen(z(v.c),{repite:!['laminas','vistas'].includes(k)}),n:v.n&&await imagen(z(v.n),{srgb:false})}}));return r})()
const listos={}
/** Lee y prepara un interior una sola vez. Se puede llamar por adelantado. */
export function preparar45(nom){
 return listos[nom]??=(async()=>{
  await MeshoptDecoder.ready;const [tex,b]=await Promise.all([cargarTexturas(),FUENTE[nom].leer()]),[d,z]=abre(b),plantas=[]
  const comunes={dia:{value:new T.Vector3(1,1,1)},noche:{value:new T.Vector3()},cielo:{value:new T.Vector3(1,1,1)},entorno:{value:null},hayEntorno:{value:0},cajaMin:{value:new T.Vector3()},cajaMax:{value:new T.Vector3()},centro:{value:new T.Vector3()},vistas:{value:tex.vistas.c},tiempo:{value:0},medio:{value:.2},origen:{value:new T.Vector3(d.ancho/2,1.8,-d.fondo/2)}}
  for(const n of new Set(d.piezas.map(p=>p.planta))){
   const [luzDia,luzNoche]=await Promise.all(['dia','noche'].map(m=>imagen(z(d.luz[n+'_'+m]),{srgb:false,repite:false,mip:false}))),U={...comunes,luzDia:{value:luzDia},luzNoche:{value:luzNoche}},g=new T.Group();g.name=`I45_${nom}_${n}`
   for(const p of d.piezas.filter(p=>p.planta===n)){
    const V=new Uint8Array(p.nv*32),I=new Uint8Array(p.ni*4);MeshoptDecoder.decodeVertexBuffer(V,p.nv,32,z(p.v));MeshoptDecoder.decodeIndexBuffer(I,p.ni,4,z(p.i))
    const G=new T.BufferGeometry(),u16=new T.InterleavedBuffer(new Uint16Array(V.buffer),16),i8=new T.InterleavedBuffer(new Int8Array(V.buffer),32),i16=new T.InterleavedBuffer(new Int16Array(V.buffer),16),u8=new T.InterleavedBuffer(V,32),A=(k,b,n,o,no)=>G.setAttribute(k,new T.InterleavedBufferAttribute(b,n,o,no))
    A('posicion',u16,4,0,true);A('normal',i8,3,8,true);A('uv',i16,2,6,false);A('uvLuz',u16,2,8,true);A('tinte',u8,3,20,true);A('luzD',u8,3,24,true);A('luzN',u8,3,28,true)
    const idx=new Uint32Array(I.buffer);G.setIndex(new T.BufferAttribute(p.nv<65536?Uint16Array.from(idx):idx,1));G.boundingSphere=new T.Sphere(new T.Vector3(.5,.5,.5),.9)
    const m=new T.Mesh(G,material45(p.mat,U,tex));m.name=p.mat;m.userData.zona=p.zona;m.position.fromArray(p.min);m.scale.fromArray(p.ex);m.updateMatrix();m.matrixAutoUpdate=false;m.renderOrder={vidrio:1,visillo:2,cristal:3}[p.mat]??0;g.add(m)
   }
   plantas.push(g)
  }
  const S={nx:d.sonda.nx,ny:d.sonda.ny};for(const k in d.sonda)if(k!=='nx'&&k!=='ny'){const a=z(d.sonda[k]);S[k]=new Float32Array(a.buffer.slice(a.byteOffset,a.byteOffset+a.length))}
  return {nom,d,tex,plantas,comunes,sonda:S,plano:plano({...d,techo:nom==='casa'?2.72:4.2},{escalera:nom==='casa'?ESCALERA_CASA:null}),cubos:new Map()}
 })().catch(e=>{delete listos[nom];throw e})
}
/** Luz del punto (x,z) a la altura del pecho: {ad,an: desde arriba de día y de noche; bd,bn: desde abajo}. */
function sondea(M,x,z,pl,r,otra){
 const {nx,ny}=M.sonda,u=lim(x/.5-.5,0,nx-1.001),v=lim(-z/.5-.5,0,ny-1.001),i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j
 for(const [k,m,c] of [['ad','dia',0],['an','noche',0],['bd','dia',1],['bn','noche',1]]){const S=M.sonda[pl+'_'+m],q=(a,b,e)=>S[((b*nx+a)*2+c)*3+e];r[k].set(...[0,1,2].map(e=>(q(i,j,e)*(1-f)+q(i+1,j,e)*f)*(1-g)+(q(i,j+1,e)*(1-f)+q(i+1,j+1,e)*f)*g))}
 // Dentro de los peldaños la sonda de abajo está a oscuras: en la escalera manda la más clara de las dos plantas
 if(!otra&&M.nom==='casa'&&x>4.9&&x<6&&z<-2.2&&z>-7){sondea(M,x,z,1-pl,E2,true);if(E2.ad.y+E2.an.y>r.ad.y+r.an.y)for(const k in r)r[k].copy(E2[k])}
 return r
}
const nueva=()=>({ad:new T.Vector3(),an:new T.Vector3(),bd:new T.Vector3(),bn:new T.Vector3()}),E2=nueva()
const caja=(w,h,g,x,y,z,k=[1,1,1])=>{const G=new T.BoxGeometry(w,h,g).translate(x,y,z).toNonIndexed(),n=G.attributes.position.count,p=G.attributes.position.array,P=new Float32Array(n*4),U=new Float32Array(n*2);for(let i=0;i<n;i++){P.set([p[i*3],p[i*3+1],p[i*3+2],0],i*4);const N=G.attributes.normal;U.set(Math.abs(N.getZ(i))>.5?[p[i*3+1],p[i*3]]:Math.abs(N.getX(i))>.5?[p[i*3+1],p[i*3+2]]:[p[i*3],p[i*3+2]],i*2)}
 const g2=new T.BufferGeometry();g2.setAttribute('posicion',new T.BufferAttribute(P,4));g2.setAttribute('normal',G.attributes.normal);g2.setAttribute('uv',new T.BufferAttribute(U,2));const cero=new T.BufferAttribute(new Float32Array(n*3),3);g2.setAttribute('uvLuz',new T.BufferAttribute(new Float32Array(n*2),2));g2.setAttribute('luzD',cero);g2.setAttribute('luzN',cero);g2.setAttribute('tinte',new T.BufferAttribute(new Float32Array(n*3).map((_,i)=>Math.sqrt(k[i%3]/2)),3));g2.setIndex([...Array(n).keys()]);g2.boundingSphere=new T.Sphere(new T.Vector3(x,y,z),2);return g2}
/** l: destino. M: interior preparado. estado: mundo del jugador (guarda pos). vecinos: censo. */
export function interior45(l,M,estado,{censo=[],post,u,hablaCon,patrimonio,partida}={}){
 const casa=M.nom==='casa',P=M.plano,scene=new T.Scene(),cam=new T.PerspectiveCamera(66,1,.05,60),C=M.comunes,rot=[]
 scene.background=new T.Color(0x05060a);scene.add(...M.plantas)
 const inicio=casa?{x:6.35,z:-1.75,yaw:0,giro:Math.PI}:{x:25.76,z:-1.9,yaw:0,giro:Math.PI}
 let p=estado.pos;if(!p||p.v!==45||p.int!==M.nom||!P.libre(p.x,p.z,p.planta?1:0,.1)&&!P.enEsc(p.x,p.z))p=estado.pos={...inicio,y:0,planta:0,v:45,int:M.nom}
 P.situa(p)
 // Puertas interiores: se abren solas al acercarse alguien
 const hojas=[];if(casa){const mk=(m,k)=>material45(m,C,M.tex,{objeto:true});for(const q of M.d.puertas){const g=new T.Group(),mats=[mk('blanco'),mk('laton')];g.position.set(q.x,q.planta*P.alto,-q.y);const w=q.w,K=[.95,.94,.91]
   for(const [G,i] of [[caja(w,2.0,.036,w/2,1.008,0,K),0],[caja(w-.22,.74,.012,w/2,1.50,.019,K),0],[caja(w-.22,.74,.012,w/2,1.50,-.019,K),0],[caja(w-.22,.68,.012,w/2,.55,.019,K),0],[caja(w-.22,.68,.012,w/2,.55,-.019,K),0],[caja(.13,.016,.016,w-.105,1.02,.055),1],[caja(.13,.016,.016,w-.105,1.02,-.055),1],[caja(.016,.016,.09,w-.05,1.02,0),1]]){const o=new T.Mesh(G,mats[i]);g.add(o)}
   const base=q.giro*Math.PI/180;scene.add(g);hojas.push({q,g,mats,base,a:0,v:0,lado:1,luz:nueva(),cx:q.x+Math.cos(base)*w/2,cz:-q.y-Math.sin(base)*w/2})}}
 // Umbral de piedra entre la recepción y la gran sala
 let umbral=null;if(!casa){umbral=new T.Mesh(caja(.40,.012,3.2,19.30,.006,-4.12,[1.0,.98,.94]),material45('granito',C,M.tex,{objeto:true}));scene.add(umbral)}
 // Canto del forjado alrededor del hueco de la escalera
 const cantos=[];if(casa){const H=ESCALERA_CASA,m=material45('blanco',C,M.tex,{objeto:true}),K=[.93,.91,.87],L=H.y1-H.y0,cx=(H.x0+H.x1)/2;for(const g of [caja(.03,.46,L+.06,H.x0-.035,2.86,-(H.y0+H.y1)/2,K),caja(.03,.46,L+.06,H.x1+.055,2.86,-(H.y0+H.y1)/2,K),caja(H.x1-H.x0+.1,.46,.03,cx,2.86,-H.y0+.02,K)]){const o=new T.Mesh(g,m);cantos.push(o);scene.add(o)}}
 // Rótulos del museo
 for(const r of M.d.rotulos||[]){const pan=r.panel,W=pan?r.w:Math.min(1.5,Math.max(.5,r.texto.length*.022)),Hh=pan?r.h:W*.16,c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*Hh/W);const x=c.getContext('2d');if(pan){x.fillStyle=r.claro?'#d9d1c0':'#17191b';x.fillRect(0,0,c.width,c.height)}else{x.fillStyle='#1b1a18';x.fillRect(0,0,c.width,c.height);x.strokeStyle='#b08d4e';x.lineWidth=6;x.strokeRect(8,8,c.width-16,c.height-16)}
  x.fillStyle=pan?r.claro?'#26221c':'#efe6d2':'#efe6d2';x.textAlign='center';x.textBaseline='middle';let t=pan?Math.min(120,1500/r.texto.length*1.25):Math.min(64,1500/r.texto.length);x.font=`600 ${t}px Georgia,serif`;x.fillText(r.texto,512,c.height*(pan&&r.sub?.42:.5),960)
  if(r.sub){x.font=`400 ${Math.min(44,t*.5)}px system-ui,sans-serif`;x.globalAlpha=.75;x.fillText(r.sub,512,c.height*.66,960);x.globalAlpha=1}if(pan){x.fillStyle='#b08d4e';x.fillRect(462,c.height*.54,100,4)}
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;const m=new T.Mesh(new T.PlaneGeometry(W-(pan?.02:0),Hh-(pan?.02:0)),new T.MeshBasicMaterial({map:tx})),g=r.g*Math.PI/180,sx=Math.sin(g),cy=-Math.cos(g),d=pan?.047:(r.d||0)/2+.012;m.position.set(r.x+sx*d,pan?r.z:r.frente?r.z:r.z-.10,-(r.y+cy*d));m.rotation.y=g;if(r.atril){m.position.set(r.x,r.z+.010,-r.y+.007);m.rotation.set(-55*Math.PI/180,0,0)}m.material.color.setScalar(pan?.80:.72);scene.add(m);rot.push(m)}
 const piezas=!casa&&patrimonio?patrimonio({scene,M,estado:partida??(()=>null),mundo:estado,sondea:(M_,x,z,pl,r)=>sondea(M_,x,z,pl,r),nueva}):null
 const personas=gente45({scene,M,P,l,censo,u,p,sondea:(x,z,pl,r)=>sondea(M,x,z,pl,r),nueva,sitios:M.d.sitios,casa,puntos:PUNTOS45[M.nom]})
 // Reflejos: un cubo por estancia, tomado la primera vez que se pisa
 const salas=SALAS45[M.nom],cubo=new T.CubeCamera(.08,40,new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}))
 let salaA=null,claveA='',reflejo=null
 const donde=(x,z,pl)=>salas.find(s=>s.p===pl&&x>=s.x0&&x<=s.x1&&-z>=s.y0&&-z<=s.y1)??null
 function reflejar(renderer,s,momento){
  const k=s.id+momento;if(k===claveA||globalThis.__gl?.mudo)return   // en las pruebas con el dibujo callado no se toma el reflejo

  let r=M.cubos.get(k);if(!r){
   r=new T.WebGLCubeRenderTarget(casa?128:160,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});const q=new T.CubeCamera(.08,40,r),y=s.p*P.alto+1.45;q.position.set((s.x0+s.x1)/2,y,-(s.y0+s.y1)/2);if(s.c)q.position.set(s.c[0],y,-s.c[1])
   const pv=piezas?.grupo.visible;if(piezas)piezas.grupo.visible=false
   const h=C.hayEntorno.value,tm=renderer.toneMapping,vis=personas.grupo.visible,j=personas.jugador;C.hayEntorno.value=0;personas.grupo.visible=false;const jv=j?.visible;if(j)j.visible=false;renderer.toneMapping=T.NoToneMapping;M.plantas.forEach((g,i)=>g.visible=i===s.p||casa&&s.escalera);q.update(renderer,scene);renderer.toneMapping=tm;C.hayEntorno.value=h;personas.grupo.visible=vis;if(piezas)piezas.grupo.visible=pv;if(j)j.visible=jv;M.cubos.set(k,r)
   if(M.cubos.size>26){const [v]=M.cubos.keys();if(v!==k){M.cubos.get(v).dispose();M.cubos.delete(v)}}
  }
  piezas?.reflejo(renderer,s,r,momento)
  claveA=k;salaA=s;reflejo=r;C.entorno.value=r.texture;C.hayEntorno.value=1;C.cajaMin.value.set(s.x0,s.p*P.alto,-s.y1);C.cajaMax.value.set(s.x1,s.p*P.alto+(s.h??P.techo),-s.y0);C.centro.value.set((s.c?s.c[0]:(s.x0+s.x1)/2),s.p*P.alto+1.45,-(s.c?s.c[1]:(s.y0+s.y1)/2))
 }
 let pitch=.16,dist=2.5,libre=2.5,yC=p.y,exp=2,t=0,mirada=new T.Vector3(),dormido=0,pose=null
 const luzU=nueva(),luzJ=nueva(),v1=new T.Vector3(),ojo=new T.Vector3()
 const sentado=()=>pose
 function luzHora(j){
  const s=j.luz,nub=1-.45*(j.lluvia||0),am=j.hora<13?1:0,calido=Math.max(0,1-Math.abs(s-.45)/.45)
  C.dia.value.set(1+.10*calido,1,1-.16*calido).multiplyScalar(Math.pow(s,1.3)*nub);C.cielo.value.set(1+.12*calido,1,1-.12*calido).multiplyScalar(.012+1.75*Math.pow(s,1.2)*nub);C.cielo.value.z+=.012*(1-s)
  const enc=casa?1-.72*T.MathUtils.smoothstep(s,.45,.85):.96;C.noche.value.set(casa?.86:.80,1,casa?1.32:1.48).multiplyScalar(enc*(1-.93*dormido));return Math.round(s*4)+(dormido>.5?'d':'')+(nub<.8?'n':'')
 }
 // La exposición mira la estancia, no el punto exacto: media de las sondas a 1,2 m dentro de la misma sala
 const zona=nueva();function ambiente(x,z,pl){const s=donde(x,z,pl);let m=0,n=0;for(const [a,b] of [[0,0],[1.2,0],[-1.2,0],[0,1.2],[0,-1.2]]){const X=x+a,Z=z+b;if((a||b)&&s&&(X<s.x0+.3||X>s.x1-.3||-Z<s.y0+.3||-Z>s.y1-.3))continue;sondea(M,lim(X,.4,P.ancho-.4),lim(Z,-P.fondo+.4,-.4),pl,zona);const v=(zona.ad.dot(LUM)+zona.bd.dot(LUM))*.5*C.dia.value.y+(zona.an.dot(LUM)+zona.bn.dot(LUM))*.5*C.noche.value.y;m+=Math.log(v+.004);n++}return Math.exp(m/n)}
 // Primer dibujo: los sombreadores se compilan de pocos en pocos, a oscuras, mientras la puerta funde a negro. Antes caían todos en un fotograma
 let frio=casa?null:{fase:0,cola:[...M.plantas[0].children],vistos:new Set()}
 function templa(renderer){
  if(frio.fase===1&&!piezas){frio=null;return}
  if(frio.fase===1&&!frio.cola.length){if(!piezas.listas)return;scene.traverse(o=>{if(o.isMesh&&o.parent!==M.plantas[0]&&!frio.vistos.has(o.material)){frio.vistos.add(o.material);frio.cola.push(o)}});frio.fase=2}
  const lote=new Set(frio.cola.splice(0,frio.fase?5:3)),guarda=[];scene.traverse(o=>{if(o.isMesh&&!lote.has(o)){guarda.push([o,o.visible]);o.visible=false}});for(const o of lote){guarda.push([o,o.visible]);o.visible=true;o.__c=o.frustumCulled;o.frustumCulled=false;for(let q=o.parent;q&&q!==scene;q=q.parent){guarda.push([q,q.visible]);q.visible=true}}
  return ()=>{for(const [o,v] of guarda.reverse())o.visible=v;for(const o of lote)o.frustumCulled=o.__c;if(!frio.cola.length){if(frio.fase===2)frio=null;else frio.fase=1}}
 }
 function pintar(renderer,jugador,dt,aspect,j,abierto,apertura){
  t+=dt;C.tiempo.value=t
  const act=estado.actividad;dormido+=((act?.id==='dormir'?1:0)-dormido)*suave(1.4,dt);const momento=luzHora(j)
  pose=personas.poseJugador(act)
  const J=jugador.grupo,prev=J.parent,vis=J.visible,antes=J.position.clone(),giro=J.rotation.y;scene.add(J);J.visible=true;const q=pose??p;J.position.set(q.x,q.y??p.y,q.z);J.rotation.y=q.giro
  personas.jugador=J;personas.avanza(dt,j,abierto,jugador)
  for(const h of hojas){let cerca=false,lado=h.lado;for(const a of personas.todos()){if(a.planta!==h.q.planta)continue;const dx=a.x-h.cx,dz=a.z-h.cz;if(dx*dx+dz*dz<1.05){cerca=true;if(h.a<.04)lado=Math.sign(Math.sin(h.base)*dx+Math.cos(h.base)*dz)||1}}h.lado=lado;const meta=cerca?1.45*lado:0;h.v+=((meta-h.a)*38-h.v*11)*Math.min(dt,.03);h.a+=h.v*Math.min(dt,.03);h.g.rotation.y=h.base+h.a;h.g.visible=h.q.planta===p.planta||P.enEsc(p.x,p.z);sondea(M,h.cx,h.cz,h.q.planta,h.luz);for(const m of h.mats){m.uniforms.objD.value.copy(h.luz.ad).add(h.luz.bd).multiplyScalar(.52);m.uniforms.objN.value.copy(h.luz.an).add(h.luz.bn).multiplyScalar(.52)}}
  if(cantos.length){sondea(M,6.5,-4.4,1,luzU);const u=cantos[0].material.uniforms;u.objD.value.copy(luzU.ad).add(luzU.bd).multiplyScalar(.5);u.objN.value.copy(luzU.an).add(luzU.bn).multiplyScalar(.5)}
  if(umbral){sondea(M,19.3,-4.12,0,luzU);umbral.material.uniforms.objD.value.copy(luzU.ad).multiplyScalar(.9);umbral.material.uniforms.objN.value.copy(luzU.an).multiplyScalar(.9)}
  // Cámara: detrás del hombro, contra paredes, techos y muebles altos
  yC+=((q.y??p.y)-yC)*suave(10,dt);const sen=pose?1.05:1.5,alto=sen,e=lim(pitch,-.45,.95),dx=Math.sin(p.yaw)*Math.cos(e),dy=Math.sin(e),dz=Math.cos(p.yaw)*Math.cos(e),der=[Math.cos(p.yaw),-Math.sin(p.yaw)],pl=P.enEsc(p.x,p.z)?(p.y>P.alto/2?1:0):p.planta,hm=Math.min(.26,Math.max(0,P.rayo(q.x,yC+alto,q.z,der[0],0,der[1],.5,pl)-.2)),px=q.x+der[0]*hm,pz=q.z+der[1]*hm,py=yC+alto
  let r=pose?Math.max(dist,2.2):dist;for(const [a,b] of [[0,0],[.16,.1],[-.16,.1],[.16,-.1],[-.16,-.1]])r=Math.min(r,P.rayo(px+der[0]*a*.4,py+b*.4,pz+der[1]*a*.4,dx+der[0]*a/dist,dy+b/dist,dz+der[1]*a/dist,dist+.2,pl)-.2)
  const cie=(casa?(P.enEsc(p.x,p.z)||p.planta===0&&p.x>4.95&&p.x<5.95&&-p.z>2.4&&-p.z<6.8?9:pl*P.alto+2.62):p.x>19.2?4.1:p.x<6.4?3.85:5.7);if(dy>0)r=Math.min(r,(cie-py)/dy);else r=Math.min(r,(yC+.25-py)/dy);
  // En la escalera, el canto del forjado también corta la vista
  if(casa){const H=ESCALERA_CASA;for(let k=.35;k<r;k+=.12){const X=px+dx*k,Y=py+dy*k,Z=-(pz+dz*k);if(Y>2.56&&Y<3.2&&!(X>H.x0&&X<H.x1&&Z>H.y0&&Z<H.y1)){r=k-.14;break}}}
  r=Math.max(.3,r)
  if(r<libre)libre=r;else libre+=Math.min(3.2*dt,(r-libre)*suave(4,dt))
  ojo.set(px+dx*libre,py+dy*libre,pz+dz*libre);cam.position.copy(ojo);cam.lookAt(px-dx*4,py-dy*4,pz-dz*4);cam.aspect=aspect;cam.fov=aspect<1?78:66;cam.updateProjectionMatrix();cam.updateMatrixWorld()
  J.visible=libre>.62;piezas?.avanza(cam,q,C.dia.value,C.noche.value)
  sondea(M,lim(q.x,.4,P.ancho-.4),lim(q.z,-P.fondo+.4,-.4),pl,luzJ);personas.iluminaJugador(jugador,luzJ,C.dia.value,C.noche.value)
  const s=donde(q.x,q.z,pl)??donde(ojo.x,ojo.z,pl)??salaA??salas[0];if(!frio||frio.fase)reflejar(renderer,s,momento)
  const m=ambiente(q.x,q.z,pl);C.medio.value+=(m-C.medio.value)*suave(3,dt)
  const meta=lim((casa?.50:.62)/(C.medio.value+.055),.7,casa?4.6:5.2)*(1-.55*dormido);exp+=(meta-exp)*suave(1.8,dt)
  M.plantas.forEach((g,i)=>g.visible=!casa||i===pl||P.enEsc(p.x,p.z)||i===1-pl&&q.x>4.5&&q.x<7.6)
  const vj=J.visible
  const dib=()=>{if(post)post.pintar(scene,cam,{exp,night:.12*(1-j.luz),metros:12});else renderer.render(scene,cam)},t1=performance.now()
  try{if(!frio)dib();else do{const fin=templa(renderer);if(!fin)break;dib();fin()}while(frio&&performance.now()-t1<22)   // presupuesto por fotograma: un equipo rápido acaba en unos pocos}finally{(prev??scene).add(J);J.position.copy(antes);J.rotation.y=giro;J.visible=vis;void vj}
 }
 return {p,l,plano:P,M,pintar,personas,piezas,get frio(){return !!frio},get pose(){return pose},get luz(){return {exp,medio:C.medio.value}},cam,
  get abiertas(){return hojas.filter(h=>Math.abs(h.a)>.12).length},piso(){if(!casa)return p.x>19.2?'baldosa':p.x>6.4?'museo':'madera';if(P.enEsc(p.x,p.z))return 'madera';const s=donde(p.x,p.z,p.planta)?.id;return ['cocina','recibidor','aseo','bano','bano2','lavadero'].includes(s)?'baldosa':(s==='salon'&&p.x>1.4&&p.x<3.4&&-p.z>2.2&&-p.z<4)||(s==='comedor'&&-p.z>6.3&&-p.z<8.6&&p.x>1&&p.x<3.8)?'alfombra':'madera'},
  presentes:()=>personas.presentes(),
  mirar(dx,dy){p.yaw=corto(p.yaw-dx);pitch=lim(pitch+dy,-.45,.95)},acercar(k){dist=lim(dist*k,1.2,4.2)},
  poner(o){Object.assign(p,o);P.situa(p);libre=dist=o.dist??dist;if(o.pitch!=null)pitch=o.pitch;yC=p.y;C.medio.value=.2;for(let i=0;i<3;i++)exp=2},
  estable(){const m=ambiente(p.x,p.z,p.planta);C.medio.value=m;exp=lim((casa?.50:.62)/(m+.055),.7,casa?4.6:5.2)},
  suelo:(x,z)=>P.pisa(x,z,p.planta),
  mueve(dx,dz){return P.mueve(p,dx,dz,personas.obstaculos())},
  objeto(){return personas.objeto()},
  destruir(){personas.destruir();piezas?.destruir();for(const o of cantos){o.geometry.dispose();o.material.dispose()}if(umbral){umbral.geometry.dispose();umbral.material.dispose()}for(const g of M.plantas)scene.remove(g);for(const m of rot){m.material.map.dispose();m.material.dispose();m.geometry.dispose()}for(const h of hojas){h.g.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}}}
}
const LUM=new T.Vector3(.2126,.7152,.0722)
