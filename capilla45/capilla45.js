// Capilla de la Misericordia a pie: portalón derecho real, entrada andando desde la calle, techo pintado y colisiones del interior.
// No hay sala aparte ni fundido: es el mismo mundo. El interior de la fase 4 se dibuja en su sitio y baja a su cota real.
import * as T from 'three'
import TX from './texturas45.json' with {type:'json'}
import {cortar,abrirSuelo} from './cortar45.js'
import {techo45} from './techo45.js'
import {portalon,EJE,CARA} from './portalon45.js'
import {portalon as estado,pedida,PASA} from './estado45.mjs'
import {BAJA,CX,PUERTA_CANCEL as PC,BANCO,CORRE_BANCO,CAJAS,PRISMAS,dentro} from './datos45.mjs'
import {ANCHOR} from '../modules/capilla-interior/src/params.js'
const UL={uPuerta47:{value:0},uLuz45:{value:0},uNoche45:{value:0},uCota45:{value:0}}
// La hoja interior de la portada izquierda estaba siempre echada: deja de dibujarse mientras pasa un vecino por esa puerta
const IZQ47={value:0},CERO47={value:0}
// Luz propia del interior: la del sol la tapan la cubierta y los muros. Ventanas del Evangelio, apliques, rebote del suelo y foco del altar.
function iluminar(mat){
 if(mat.userData.luz45||!mat.isMeshStandardMaterial)return;mat.userData.luz45=true
 const previo=mat.onBeforeCompile,clave=mat.customProgramCacheKey?.bind(mat)
 mat.onBeforeCompile=(sh,r)=>{
  previo?.call(mat,sh,r);Object.assign(sh.uniforms,UL,{uIzq47:mat.name==='F4_puerta'?IZQ47:CERO47})
  sh.vertexShader='varying vec3 vP45;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vP45=(modelMatrix*vec4(transformed,1.)).xyz;')
  sh.fragmentShader='varying vec3 vP45;uniform float uLuz45,uNoche45,uCota45,uPuerta47,uIzq47;\n'+sh.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  if(uLuz45>.001){
   vec3 p45=vP45-vec3(0.,uCota45,0.);if(uIzq47>.5&&p45.x>-2.72&&p45.x<-.78&&p45.y>.55&&p45.y<3.55&&p45.z>8.98&&p45.z<9.42)discard;vec3 n45=normalize((vec4(normal,0.)*viewMatrix).xyz);float dia=1.-uNoche45;
   vec3 l45=mix(vec3(.30,.27,.235),vec3(.20,.155,.105),uNoche45)*(.72+.28*n45.y+.12*smoothstep(0.,6.,p45.y));
   for(int i=0;i<3;i++){vec3 w=vec3(-3.3,5.5,i==0?2.1:i==1?6.5:-4.3)-p45;float d=length(w);l45+=vec3(.78,.86,.95)*dia*max(0.,dot(n45,w/d)*.75+.25)*4.2/(6.+d*d);}
   for(int i=0;i<2;i++){vec3 w=vec3(i==0?-2.95:2.75,2.75,4.38)-p45;float d=length(w);l45+=vec3(1.,.70,.40)*max(0.,dot(n45,w/d)*.7+.3)*(1.9+1.3*uNoche45)/(1.6+d*d);}
   {vec3 w=vec3(0.,5.9,-2.4)-p45;float d=length(w);l45+=vec3(1.,.83,.60)*max(0.,dot(n45,w/d)*.8+.2)*(9.+3.*uNoche45)*smoothstep(-.6,-1.6,p45.z)/(5.+d*d);}
   {vec3 w=vec3(0.,1.2,-4.6)-p45;float d=length(w);l45+=vec3(1.,.88,.70)*smoothstep(4.6,7.,p45.y)*smoothstep(-.4,-1.4,p45.z)*max(0.,dot(n45,w/d)*.7+.3)*15./(12.+d*d);}
   {vec3 w=vec3(1.47,1.95,9.55)-p45;float d=length(w);l45+=vec3(.86,.92,1.)*uPuerta47*dia*max(0.,dot(n45,w/d)*.75+.25)*3.4/(1.1+d*d);}   // claridad que entra por el portón abierto
   l45*=mix(1.75,1.35,uNoche45);
   reflectedLight.directDiffuse=mix(reflectedLight.directDiffuse,vec3(0.),uLuz45);reflectedLight.directSpecular*=1.-uLuz45;reflectedLight.indirectSpecular*=mix(1.,1.2,uLuz45);
   reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,diffuseColor.rgb*l45*(1.-metalnessFactor*.6),uLuz45);
   totalEmissiveRadiance+=uLuz45*metalnessFactor*diffuseColor.rgb*l45*.55;
  }`)
 }
 mat.customProgramCacheKey=()=>(clave?.()??'')+'|luz45';mat.needsUpdate=true
}
const sinColor=()=>new T.MeshBasicMaterial({visible:false})
function solido(cajas,prismas=[],nombre){
 const P=[],cara=(a,b,c,d)=>P.push(...a,...b,...c,...a,...c,...d)
 for(const [x0,y0,z0,x1,y1,z1] of cajas){const A=[x0,y0,z0],B=[x1,y0,z0],C=[x1,y0,z1],D=[x0,y0,z1],E=[x0,y1,z0],F=[x1,y1,z0],G=[x1,y1,z1],H=[x0,y1,z1];cara(E,H,G,F);cara(A,E,F,B);cara(B,F,G,C);cara(C,G,H,D);cara(D,H,E,A)}
 for(const q of prismas)q.forEach(([x,z],i)=>{const [u,w]=q[(i+1)%q.length];cara([x,0,z],[x,4,z],[u,4,w],[u,0,w])})
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));const m=new T.Mesh(g,sinColor());m.name=nombre;m.userData.colision45=true;return m
}
const PANO47=c=>c[2]===7.97   // el paño del cancel frena el cuerpo, no la cámara
export function crearCapilla45({scene,groups,cota,wake=()=>{},ensuciar=()=>{},aviso=()=>{}}){
 const suelo=cota+ANCHOR.y+BAJA                                     // cota absoluta de la nave
 UL.uCota45.value=suelo
 // --- Portalones: sustituyen a las hojas genéricas de model.js ---
 const tex=typeof document==='undefined'||typeof Image==='undefined'?null:new T.TextureLoader().load(TX.madera)
 if(tex){tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8}
 const madera=new T.MeshStandardMaterial({color:0xffffff,map:tex,vertexColors:true,roughness:.86,metalness:0,name:'Portalon45'})
 const puertas=[portalon(-1,madera),portalon(1,madera)]
 for(const p of puertas)groups.shell.add(p.fija,p.hoja)
 // --- Colisión: el interior no frena con sus 500.000 triángulos, sino con este juego de cajas ---
 const cuerpo=new T.Group();cuerpo.name='Colision45';scene.add(cuerpo)
 const int=solido(CAJAS.filter(c=>!PANO47(c)),PRISMAS,'Colision45_interior');int.position.y=suelo;const pano=solido(CAJAS.filter(PANO47),[],'Colision45_pano');pano.position.y=suelo;pano.userData.sinCamara=true
 const y0=cota,hoja=(i,x0,x1)=>{const m=solido([[(i?EJE:-EJE)+x0,0,CARA-.09,(i?EJE:-EJE)+x1,2.4,CARA+.03]],[],'Colision45_postigo'+i);m.position.y=y0;return m}
 const marcos=solido([[EJE-.74,0,CARA-.09,EJE-.5,3,CARA+.03],[EJE+.33,0,CARA-.09,EJE+.74,3,CARA+.03],[-EJE-.74,0,CARA-.09,-EJE+.74,3,CARA+.03]],[],'Colision45_marcos');marcos.position.y=y0
 const cierre=hoja(1,-.5,.33),cancelCerrado=solido([[PC.x0-.02,0,7.97,PC.x1,2.4,8.08]],[],'Colision45_cancel');cancelCerrado.position.y=suelo;cancelCerrado.userData.sinCamara=true
 cuerpo.add(pano,int,marcos,cierre,cancelCerrado);cuerpo.updateMatrixWorld(true)
 // El terreno que quedaba por encima del suelo real de la nave
 let hoyo=null
 const abreHoyo=()=>hoyo??=abrirSuelo(scene,[-4.02,-9.1,4.02,9.32],suelo+.02,cota+5.8,o=>{for(let p=o;p;p=p.parent)if(p===groups.shell||p===groups.cubierta||p===raiz||p===cuerpo||p===groups.base)return true;return /cielo|lluvia/i.test(o.name)})
 let velo=[],tCancel=0,vistoCancel=-9
 let raiz=null,muros=null,techo=null,cancel=null,listo=false
 const mats=new Set()
 /** Prepara el interior recién cargado: cota, cancel practicable, derrame derecho por simetría y techo. */
 async function montar(f,r,m){
  raiz=r;muros=m;abreHoyo()
  const obj=n=>{let o=null;f.muros.traverse(q=>{if(q.isMesh&&q.name===n)o=q});if(!o)f.fijo.traverse(q=>{if(q.isMesh&&q.name===n)o=q});return o}
  const marco=f.muros.matrixWorld.clone(),marcoF=f.fijo.parent.matrixWorld.clone();f.muros.updateMatrixWorld(true);f.fijo.parent.updateMatrixWorld(true);marco.copy(f.muros.matrixWorld);marcoF.copy(f.fijo.parent.matrixWorld)
  const suelta=(g,mat,padre,nombre)=>{if(!g)return null;const q=new T.Mesh(g,mat);q.name=nombre;q.receiveShadow=true;padre.add(q);return q}
  // 1. Hoja del cancel junto al pilar: con su propia madera, girando hacia la nave
  const can=obj('C4_Muros_9');if(can){const c=cortar(can,[PC.x0,-.05,7.9,PC.x1,PC.y1,8.5],{marco});suelta(c.fuera,can.material,f.muros,'Cancel45_resto');cancel=suelta(c.dentro,can.material,f.muros,'Cancel45_hoja');if(cancel){cancel.geometry.translate(-PC.x1,0,-PC.z);cancel.position.set(PC.x1,0,PC.z)}
   const r=cortar(can,[-4.4,-.05,7.85,4.4,6,9.46],{marco});suelta(r.fuera,can.material,f.muros,'Puerta45_resto');suelta(r.dentro,can.material,f.muros,'Cancel45_cuerpo')}
  // 2. El respaldo que quedaba delante de esa hoja se corre 45 cm
  const mob=obj('C4_Mobiliario_1');if(mob){const c=cortar(mob,BANCO,{marco:marcoF});suelta(c.fuera,mob.material,f.fijo.parent,'Banco45_resto');const b=suelta(c.dentro,mob.material,f.fijo.parent,'Banco45');if(b)b.position.x=CORRE_BANCO}
  // 3. Derrame y peldaños del portalón derecho: simétricos de los del izquierdo, que sí están documentados
  const calM=obj('C4_Muros_3'),zoc=obj('C4_Muros_5')
  if(calM){cortar(calM,[-4.4,-.2,9.45,4.4,6,9.7],{marco});for(const k of [].concat(calM.material))k.normalScale?.setScalar(.35)}   // cara exterior del muro: ya la pone la fachada
  for(const o of [calM,zoc])if(o){const c=cortar(o,[.155,-.1,8.3,2.755,3.76,9.6],{marco});suelta(c.fuera,o.material,f.muros,'Hueco45')}
  const espejo=(o,ok,padre,mr,nombre)=>{if(!o)return;const g=o.geometry,P=g.attributes.position,I=g.index,Mx=mr.clone().invert().multiply(o.matrixWorld),Nx=new T.Matrix3().getNormalMatrix(Mx),v=new T.Vector3(),sal={};for(const k in g.attributes)sal[k]=[]
   for(let t=0;t<I.count;t+=3){const id=[I.getX(t),I.getX(t+1),I.getX(t+2)],p=id.map(i=>v.fromBufferAttribute(P,i).applyMatrix4(Mx).toArray());if(!ok(p))continue
    for(const j of [0,2,1])for(const k in g.attributes){const a=g.attributes[k];if(k==='position')sal[k].push(2*CX-p[j][0],p[j][1],p[j][2]);else if(k==='normal'){v.fromBufferAttribute(a,id[j]).applyMatrix3(Nx).normalize();sal[k].push(-v.x,v.y,v.z)}else for(let c=0;c<a.itemSize;c++)sal[k].push(a.getComponent(id[j],c))}}
   if(!sal.position.length)return;const q=new T.BufferGeometry();for(const k in sal)q.setAttribute(k,new T.Float32BufferAttribute(sal[k],g.attributes[k].itemSize));suelta(q,o.material,padre,nombre)}
  espejo(obj('C4_Muros_1'),p=>p.every(q=>q[2]>8.36&&q[1]<3.95)&&Math.max(...p.map(q=>q[0]))<-.385,f.muros,marco,'Derrame45_derecho')
  espejo(obj('C4_Suelo_2'),p=>p.every(q=>q[2]>8.3&&q[0]<-.6)&&p.some(q=>q[1]>.03),f.fijo.parent,marcoF,'Peldanos45_derecho')
  // Losa de umbral en los dos vanos: tapa el canto del terreno entre el zaguán y la acera
  {const k=new T.MeshStandardMaterial({color:0x8d8272,roughness:.92,metalness:0});for(const [x0,x1] of [[.155,2.79],[-3.035,-.4]]){const g=new T.BoxGeometry(x1-x0,.5,.56);g.translate((x0+x1)/2,.485,9.35);suelta(g,k,f.muros,'Umbral45')}}
  // 4. Techo
  let lienzos=null;try{if(globalThis.document?.getElementById('b39-cupula45'))lienzos=await globalThis.__nucleo.leer('cupula45')}catch(e){console.warn('Cúpula:',e)}
  techo=techo45(lienzos);techo.visible=false;techo.position.y=suelo;scene.add(techo);techo.updateMatrixWorld(true)
  for(const o of [f.muros,f.fijo.parent,techo])o.traverse(q=>{if(!q.isMesh)return;q.userData.noColision=true;q.receiveShadow=true;q.updateMatrix();q.matrixAutoUpdate=false;for(const k of [].concat(q.material))if(!mats.has(k)){mats.add(k);iluminar(k)}})
  if(cancel)cancel.matrixAutoUpdate=true
  const osc=obj('C4_Muros_8');if(osc){const c=cortar(osc,[-4.4,-.05,7.85,4.4,6,9.46],{marco});suelta(c.fuera,osc.material,f.muros,'Madera45');suelta(c.dentro,osc.material,f.muros,'Cancel45_marco')}
  // Copia propia de la madera del cancel: se aclara cuando la cámara va entre él y la fachada
  velo=[];f.muros.traverse(q=>{if(/^Cancel45/.test(q.name)){const k=q.material=q.material.clone();k.userData={};k.onBeforeCompile=()=>{};k.customProgramCacheKey=()=>'';iluminar(k);velo.push(q)}})
  document.documentElement.dataset.cupula=techo.userData.lienzos?'lienzos':'pendiente'
  listo=true
 }
 // --- Movimiento ---
 const giro=[0,0];let giroCancel=0,empuja=0,previo=0,camDentro=false
 const suave=(a,b,k)=>Math.abs(b-a)<.002?b:a+(b-a)*k
 const pos=new T.Vector3(0,-99,0)
 /** Una vez por fotograma, antes de dibujar. ojo = cámara activa; a pie = coordenadas del presidente o null */
 function paso(dt,quien){
  if(quien)pos.copy(quien);else pos.y=-99
  let mueve=false
  for(const i of [0,1]){const m=pedida(i)>.02?Math.max(i&&estado.jugador?1:0,Math.min(1,estado.vecinos[i]||0)):0,a=giro[i];giro[i]=suave(a,m,1-Math.exp(-3.4*dt))
   // La hoja nunca pasa por encima del presidente: si está en su recorrido, espera
   if(i===1&&giro[1]!==a&&quien&&(enBarrido(giro[1])<R47&&enBarrido(giro[1])<=enBarrido(a)||giro[1]<a&&enVano()))giro[1]=a
   if(giro[i]!==a){mueve=true;const f=giro[i];puertas[i].hoja.rotation.y=-1.52*f*f*(3-2*f)}estado.abierto[i]=giro[i]}
  // El cancel se empuja al pasar: se abre con alguien cerca y vuelve solo
  if(estado.cancel!==vistoCancel){vistoCancel=estado.cancel;tCancel=.45}else tCancel-=dt
  const cerca=tCancel>0||quien&&pos.y<suelo+.95&&pos.y>suelo-.6&&(Math.hypot(pos.x-.45,pos.z-8.05)<1.35||giro[1]>.5&&pos.z>8.05&&pos.z<10.5&&Math.abs(pos.x-1.45)<1.1);UL.uPuerta47.value=giro[1]+.35*giro[0];IZQ47.value=giro[0]>.02?1:0
  const c0=giroCancel;giroCancel=suave(c0,cerca?1:0,1-Math.exp(-(cerca?6:2.2)*dt))
  if(cancel&&giroCancel!==c0){mueve=true;cancel.rotation.y=1.5*giroCancel}
  const libreP=giro[1]>PASA,libreC=giroCancel>.45;if(cierre.visible===libreP)cierre.visible=!libreP;if(cancelCerrado.visible===libreC)cancelCerrado.visible=!libreC
  if(mueve){wake();const t=performance.now();if(t-previo>120){ensuciar();previo=t}}
  return mueve
 }
 // --- Hoja del portón como cuerpo: gira en (GX,GZ) y mide LH. Con ella no se cruza nadie, ni abierta ni moviéndose ---
 const GX=EJE+.33,GZ=CARA-.03,LH=.70,R47=.255
 const barrido=(x,z,f)=>{const g=1.52*f*f*(3-2*f),ux=-Math.cos(g),uz=-Math.sin(g),dx=x-GX,dz=z-GZ,t=Math.max(0,Math.min(LH,dx*ux+dz*uz)),ex=dx-ux*t,ez=dz-uz*t;return [Math.hypot(ex,ez),ex,ez]}
 const enBarrido=f=>pos.y>-90&&pos.y<cota+1.2&&pos.y>suelo-.5?barrido(pos.x,pos.z,f)[0]:9
 const enVano=()=>pos.y>-90&&Math.abs(pos.x-1.47)<.62&&Math.abs(pos.z-9.46)<.40
 /** Empuje para el que anda junto al portón: aparta de la hoja abierta y, al cruzar, centra en el hueco. (vx,vz): avance pedido. */
 function empuje(x,z,y,vx=0,vz=0){
  if(Math.abs(x-1.47)>1.3||z<8.5||z>10.4||y>cota+1.2||y<suelo-.5)return null;let ex=0,ez=0
  if(giro[1]>.05){const [d,a,b]=barrido(x,z,giro[1]);if(d<R47&&d>1e-4){ex+=a/d*(R47-d);ez+=b/d*(R47-d)}}
  if(giro[1]>PASA&&Math.abs(x-1.47)<.72&&Math.abs(vz)>Math.abs(vx)*.7&&(vz<0?z<10.25&&z>9.1:z>8.75&&z<9.8)){const m=1.405-x,l=Math.min(Math.abs(m),Math.abs(vz)*.55);ex+=Math.sign(m)*l}
  return ex||ez?{x:ex,z:ez}:null
 }
 /** Cuánto manda el portón sobre la cámara: 0 lejos, 1 en el hueco. */
 const umbral=p=>{if(giro[1]<.3||p.y>cota+1.3||p.y<suelo-.5)return 0;const d=Math.hypot((p.x-1.45)*.8,p.z-9.35);return d>1.9?0:d<1.0?1:(1.9-d)/.9}
 const guardadas=[];let nave=null,vida=null;const copias=[]
 function vista(ojo,mira,noche){
  // Deshace lo ocultado en el fotograma anterior antes de decidir de nuevo
  const d=listo&&dentro(ojo.x,ojo.z)&&ojo.y<suelo+9.6&&ojo.y>suelo-1
  UL.uNoche45.value=noche
  if(techo)techo.visible=d
  // En el zaguán el cancel queda pegado a la cámara: se desvanece para no cortar la vista (sigue siendo sólido)
  const cruza=pos.y>-90&&(ojo.z-8.02)*(pos.z-8.02)<0&&pos.z<10.6&&ojo.z<9.5||ojo.z>7.7&&ojo.z<8.4&&ojo.x>-.6&&ojo.x<3.4,o=d&&cruza?0:1
  for(const q of velo){const k=q.material,t=o<1;if(k.transparent!==t){k.transparent=t;k.needsUpdate=true}k.opacity=o;q.visible=o>.01}
  // Dentro del grueso de la fachada no hay nada que ver: si la cámara cruza por el hueco, el portalón no la tapa
  {const g=ojo.z>9.1&&ojo.z<9.95&&Math.abs(ojo.x-EJE)<.85&&ojo.y<cota+3.4;puertas[1].fija.visible=!g}
  // La hoja abierta del cancel queda en el zaguán, entre la cámara y quien entra: si corta la vista, no se dibuja
  if(cancel){const g=cancel.rotation.y,w=PC.x1-PC.x0,hx=PC.x1,hz=PC.z,ex=-w*Math.cos(g),ez=w*Math.sin(g);let tapa=false
   if(pos.y>-90&&pos.y<suelo+1.2&&giroCancel>.05&&Math.hypot(pos.x-hx,pos.z-hz)<3.2&&ojo.distanceTo(pos)<5)for(const o of [-.24,0,.24]){const l=Math.hypot(pos.x-ojo.x,pos.z-ojo.z)||1,px=pos.x-(pos.z-ojo.z)/l*o,pz=pos.z+(pos.x-ojo.x)/l*o,dx=px-ojo.x,dz=pz-ojo.z,D=dx*ez-dz*ex;if(Math.abs(D)<1e-6)continue;const t=((hx-ojo.x)*ez-(hz-ojo.z)*ex)/D,u=((hx-ojo.x)*dz-(hz-ojo.z)*dx)/D;if(t>0&&t<1&&u>-.12&&u<1.12){tapa=true;break}}
   if(tapa)cancel.visible=false}
  if(cancel&&d&&pos.y>-90&&pos.z>8.05&&ojo.z<8.3)cancel.visible=false   // al salir, la hoja del cancel queda entre la cámara y el presidente
  const h=puertas[1].hoja,dh=giro[1]>.5?Math.hypot(ojo.x-h.position.x,Math.max(0,8.8-ojo.z,ojo.z-9.6)):9;h.visible=dh>(d?2.2:1.25)||!d&&ojo.z>10.3   // dentro, la hoja abierta queda entre la cámara y el presidente al salir
  camDentro=d;return d
 }
 return {
  empuje,umbral,antes:false,montar,paso,vista,abreHoyo,suelo,estado,puertas,dentro:(p)=>dentro(p.x,p.z)&&p.y<suelo+1.6,luz:UL,
  get listo(){return listo},get camaraDentro(){return camDentro},get techo(){return techo},get cancel(){return cancel},get apertura(){return giro[1]},
  /** El interior se dibuja si se puede ver: puerta abierta o alguien dentro. */
  get visible(){return listo&&(giro[1]>.01||giro[0]>.01||camDentro||pos.y>-90&&dentro(pos.x,pos.z))},
  restaurar(){for(const o of guardadas)o.visible=true;guardadas.length=0;for(const [o,k,a] of copias){o.instanceMatrix.array.set(a,k);o.instanceMatrix.needsUpdate=true}copias.length=0},
  /** Dentro, con el portalón cerrado o de espaldas a él, la villa no se ve: no se dibuja. */
  aislar(cam){
   // En el umbral no hay sitio para apartar la cámara: a quien quede pegado a ella no se le dibuja en ese fotograma. Su recorrido no cambia.
   const e=cam.matrixWorld.elements,cx=e[12],cz=e[14]
   if(pos.y>-90&&Math.hypot(cx-1.41,cz-9.45)<3.2){vida??=scene.getObjectByName('Vida urbana')
    for(const o of vida?.children||[]){if(!o.visible)continue
     if(o.isInstancedMesh){const A=o.instanceMatrix.array;let toca=false;for(let i=0;i<o.count;i++){const k=i*16;if(Math.hypot(A[k+12]-cx,A[k+14]-cz)<1.5){copias.push([o,k,A.slice(k,k+11)]);A.fill(0,k,k+11);toca=true}}if(toca)o.instanceMatrix.needsUpdate=true}
     else if(Math.hypot(o.position.x-cx,o.position.z-cz)<1.5){o.visible=false;guardadas.push(o)}}}
   if(!camDentro){
    // Desde la calle, con el cancel cerrado, solo se ve el zaguán: la nave, el altar y las imágenes no se dibujan (unos 500 000 triángulos)
    const enfrente=cz>9.3&&cz<34&&Math.abs(cx)<3.2+(cz-9.3)*1.2   // desde el patio de la casa o de lado no se ve por la puerta, aunque un vecino tenga abierto el cancel
    if(!listo||giroCancel>.01&&enfrente||!(giro[1]>.01||giro[0]>.01))return 0
    if(!nave){const B=new T.Box3();nave=[];scene.traverse(o=>{if(!o.isMesh)return;let r=o,c=false;while(r){if(r.name==='Capilla_interior'||r.name==='C4_Muros')c=true;r=r.parent}if(c&&!velo.includes(o)&&B.setFromObject(o).max.z<6.4)nave.push(o)})}
    for(const o of nave)if(o.visible){o.visible=false;guardadas.push(o)}
    return guardadas.length}
   if(groups.cubierta.visible){groups.cubierta.visible=false;guardadas.push(groups.cubierta)}
   const dirZ=-cam.matrixWorld.elements[10];if((giro[1]>.01||giro[0]>.01)&&dirZ>-.35)return 0
   for(const o of scene.children)if(o.visible&&o!==techo&&o!==raiz&&o!==groups.shell&&o!==groups.base&&!o.isLight&&!/Exploracion41|Capilla|Cielo/i.test(o.name)&&!o.userData.siempre45){o.visible=false;guardadas.push(o)}
   return guardadas.length}
 }
}
