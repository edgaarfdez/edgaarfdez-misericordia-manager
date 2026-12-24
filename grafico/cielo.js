// Cielo, sol, luna, luz ambiental y meteorología. Sustituye el fondo de color plano y la luz fija.
import * as T from 'three'
import {U,calidad} from './comun.js'
import {COMUN38} from './global.js'
import {sol,luna,paleta,alumbrado,mojar} from './astro.mjs'
import {aUTM} from '../altimetria.js'
// Rumbos geográficos en ejes del juego
const o=aUTM(0,0),px=aUTM(1,0),pz=aUTM(0,1),M=[[px[0]-o[0],pz[0]-o[0]],[px[1]-o[1],pz[1]-o[1]]]
export function rumbo(az,alt,v=new T.Vector3()){
 const a=az*Math.PI/180,h=alt*Math.PI/180,e=Math.sin(a),n=Math.cos(a)
 return v.set((M[0][0]*e+M[1][0]*n)*Math.cos(h),Math.sin(h),(M[0][1]*e+M[1][1]*n)*Math.cos(h)).normalize()
}
export const CIELO_GLSL=/* glsl */`
 uniform vec3 lunaDir38;uniform float lunaLuz38,estrellas38;
 vec3 cielo38(vec3 d,bool disco){
  float y=max(d.y,0.),s=max(0.,dot(d,solDir38));
  float h=pow(1.-y,4.2);
  vec3 c=mix(cenit38,horizonte38,h);
  c=mix(c,halo38,clamp(pow(s,5.)*(.18+.62*h),0.,1.));
  if(disco){c+=halo38*pow(s,350.)*.8;c+=solCol38*7.*smoothstep(.99994,.99998,s);
   float m=dot(d,lunaDir38);c+=vec3(.92,.95,1.)*lunaLuz38*(1.6*smoothstep(.99990,.99994,m)+.05*pow(max(0.,m),900.));
   vec3 q=floor(d*330.);float e=fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453);
   c+=vec3(.82,.9,1.)*step(.9968,e)*estrellas38*smoothstep(.02,.3,y)*(e-.9968)*70.*smoothstep(.34,.05,length(fract(d*330.)-.5));}
  // Capa de nubes a 900 m con autosombra sencilla
  if(d.y>.015){
   vec2 p=d.xz/(d.y+.045)*900.+cameraPosition.xz;
   float n=nubes38(p),n2=nubes38(p+solDir38.xz*260.),cov=luz38.w;
   vec3 luzN=mix(horizonte38*1.05+cenit38*.25,halo38*.55+solCol38*.17,clamp(1.-n2*.85,0.,1.)*(1.-.8*smoothstep(.55,1.,cov)));
   vec3 gris=(cenit38*.45+horizonte38*.55)*mix(1.,.62,cov);luzN=mix(luzN,vec3(dot(gris,vec3(.3,.5,.2)))*vec3(.97,1.,1.05),smoothstep(.55,.95,cov));
   c=mix(c,luzN,n*smoothstep(.015,.16,d.y)*.96);}
  float g=smoothstep(.72,1.,luz38.w);vec3 plomo=vec3(dot(mix(cenit38,horizonte38,.55),vec3(.3,.5,.2)))*vec3(.96,1.,1.05)*.95;
  c=mix(c,plomo*(.82+.3*y),g*.86);
  return c;}
`
const unif=()=>({...U,lunaDir38:L.dir,lunaLuz38:L.luz,estrellas38:L.estrellas})
const L={dir:{value:new T.Vector3(0,1,0)},luz:{value:0},estrellas:{value:0}}
export const estado={pelicula:0,charco:0,alt:40,az:180,nubes:.1,lluvia:0,noche:0,exposicion:.7,min:null}
const mat=(suelo)=>new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:!suelo,fog:false,toneMapped:false,uniforms:unif(),
 vertexShader:'varying vec3 vd;void main(){vd=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+vd,1.);'+(suelo?'':'gl_Position.z=gl_Position.w*.999999;')+'}',
 fragmentShader:'varying vec3 vd;\n'+COMUN38+CIELO_GLSL+`void main(){vec3 d=normalize(vd);vec3 c=cielo38(d,${suelo?'false':'true'});
 ${suelo?`if(d.y<.0){vec3 t=(solCol38*max(.0,solDir38.y)*.30+(cenit38+horizonte38)*.55)*vec3(.185,.178,.160);c=mix(c,t,smoothstep(.0,-.10,d.y));}
 // Las fachadas de la calle tapan el horizonte: el reflejo rasante no debe ser cielo limpio
 `:'if(d.y<.0)c=mix(c,horizonte38,smoothstep(0.,-.02,d.y));'}
 ${suelo?'float g=dot(c,vec3(.26,.56,.18));c=mix(c,vec3(g),.42);':''}
 gl_FragColor=vec4(c,1.);}`})
export function crearCielo(renderer,scene,sol1,sol2,hemi){
 const domo=new T.Mesh(new T.SphereGeometry(900,48,24),mat(false))
 domo.name='Cielo';domo.frustumCulled=false;domo.renderOrder=-10;domo.visible=false;scene.add(domo)
 domo.onBeforeRender=(r,s,cam)=>{domo.position.copy(cam.position);domo.updateMatrixWorld()}
 // Entorno: cubo de cielo de 96 px → PMREM. Se rehace cuando la luz cambia de forma apreciable.
 const aux=new T.Scene();aux.add(new T.Mesh(new T.SphereGeometry(10,32,16),mat(true)))
 const cubo=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType,generateMipmaps:false}),lente=new T.CubeCamera(.1,50,cubo)
 const pmrem=new T.PMREMGenerator(renderer);let env=null,firma='',ultimo=-1e9
 function entorno(ahora,forzar){
  const k=[estado.alt.toFixed(estado.alt<12&&estado.alt>-12?0:-0),Math.round(estado.az/5),Math.round(estado.nubes*14),Math.round(estado.noche*10)].join()
  if(k===firma||(!forzar&&ahora-ultimo<450))return false
  firma=k;ultimo=ahora
  const tono=renderer.toneMapping,destino=renderer.getRenderTarget(),planos=renderer.clippingPlanes
  renderer.toneMapping=T.NoToneMapping;renderer.clippingPlanes=[]
  lente.update(renderer,aux);env=pmrem.fromCubemap(cubo.texture,env)
  renderer.toneMapping=tono;renderer.clippingPlanes=planos;renderer.setRenderTarget(destino)
  scene.environment=env.texture;scene.environmentIntensity=1.30;return true // rebotes entre fachadas que un solo entorno no contiene
 }
 const dir=new T.Vector3(),dl=new T.Vector3(),c=new T.Color()
 // j: jornada del juego (fecha, hora, clima). dtMin: minutos de juego transcurridos. suave: transición de nubes.
 function actualizar(j,min,dt,reducido){
  const s=sol(j.fecha,j.hora),m=luna(j.fecha,j.hora)
  let dm=estado.min==null?0:min-estado.min;if(Math.abs(dm)>240||dm<0){ // salto de reloj: resolver el estado de equilibrio
   estado.nubes=j.nubes;estado.lluvia=j.lluvia;estado.pelicula=j.lluvia>.05?1:0;estado.charco=j.lluvia>.05?Math.min(1,.25+j.lluvia):0;dm=0}
  const primera=estado.min==null;estado.min=min
  const k=primera?1:Math.min(1,Math.max(1-Math.exp(-dt*.55),1-Math.exp(-dm*.12)))
  if(primera){estado.pelicula=j.lluvia>.05?1:0;estado.charco=j.lluvia>.05?Math.min(1,.25+j.lluvia):0}
  estado.nubes+=(j.nubes-estado.nubes)*k;estado.lluvia+=(j.lluvia-estado.lluvia)*k
  estado.alt=s.alt;estado.az=s.az
  if(dm>0)mojar(estado,{lluvia:j.lluvia,nubes:j.nubes,viento:j.viento,alt:s.alt},dm)
  const p=paleta(s.alt),n=estado.nubes,gris=T.MathUtils.smoothstep(n,.45,1)
  const noche=1-T.MathUtils.smoothstep(s.alt,-7,3);estado.noche=noche
  U.cenit38.value.setRGB(...p.cenit).lerp(c.setRGB(...p.horizonte).multiplyScalar(.80),gris*.8)
  U.horizonte38.value.setRGB(...p.horizonte).multiplyScalar(1-.30*gris)
  U.halo38.value.setRGB(...p.halo).lerp(U.horizonte38.value,gris*.93)
  const diurno=s.alt>-.8
  rumbo(diurno?s.az:m.alt>4?m.az:s.az+180,diurno?Math.max(s.alt,2.2):m.alt>4?m.alt:48,dir)
  U.solDir38.value.copy(diurno?dir:rumbo(s.az,s.alt,dl))
  const lunar=.052+.12*Math.max(0,Math.sin(m.alt*Math.PI/180))*m.fase
  if(diurno)U.solCol38.value.setRGB(...p.sol).multiplyScalar(1-.955*Math.pow(gris,.8))
  else U.solCol38.value.setRGB(.55,.72,1).multiplyScalar(lunar*(1-.7*gris))
  // Transición sin salto entre el sol poniente y la luna
  const cruce=T.MathUtils.smoothstep(Math.abs(s.alt+.8),0,1.6)
  if(!diurno)U.solCol38.value.multiplyScalar(cruce)
  sol1.color.copy(U.solCol38.value);sol1.intensity=1;sol2.color.copy(sol1.color);sol2.intensity=1
  estado.dirLuz=dir
  // Resplandor difuso del alumbrado sobre la villa: evita el negro absoluto sin inventar farolas
  hemi.intensity=noche*.15;hemi.color.setRGB(.62,.70,.88);hemi.groundColor.setRGB(.74,.60,.42)
  rumbo(m.az,m.alt,L.dir.value);L.luz.value=m.alt>-2?noche*m.fase*(1-gris):0;L.estrellas.value=noche*(1-gris)
  U.luz38.value.set(noche,j.hora,alumbrado(s.alt,n),n)
  U.clima38.value.set(estado.pelicula,estado.charco,estado.lluvia,j.viento)
  if(!reducido)U.tiempo38.value+=dt
  estado.exposicion=p.exposicion*(1+.62*gris*(1-noche))
  const bruma=j.clima===2?1:estado.lluvia*.55
  estado.bruma=(estado.bruma??bruma)+(bruma-(estado.bruma??bruma))*k
  estado.bruma=primera?bruma:estado.bruma
  return estado
 }
 return {domo,actualizar,entorno,dispose(){env?.dispose();cubo.dispose();pmrem.dispose()}}
}
