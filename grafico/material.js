// Material físico único del territorio: 16 superficies en una sola matriz de texturas, vidrio con interior,
// desgaste, humedad y charcos. Un solo programa evita cambios de estado entre edificios, calles y puente.
import * as T from 'three'
import {CAPAS} from './capas.mjs'
import {U,repartir,calidad} from './comun.js'
import {calidadLuz} from './global.js'
import {medias38} from './texturas.js'
import {entorno35,ocupacion38} from '../fachadas35.js'
const VERT_P=`
 attribute vec4 capa38;attribute vec2 uv38;attribute vec2 acabado35;
 flat varying vec4 vCapa38;varying vec4 vUv38;
`
const VERT=`
 vCapa38=capa38;vUv38=vec4(uv38,mod(acabado35.x,2.),mod(floor(acabado35.x*.5),2.));
`
const FRAG_P=/* glsl */`
 precision highp sampler2DArray;
 flat varying vec4 vCapa38;varying vec4 vUv38;
 uniform sampler2DArray texA38,texB38;uniform sampler2D actividad38;uniform vec3 medias38[${CAPAS.length}];
 const float PERIODO[${CAPAS.length}]=float[${CAPAS.length}](${CAPAS.map(c=>(1/c.periodo).toFixed(5)).join()});
 const float PORO[${CAPAS.length}]=float[${CAPAS.length}](${CAPAS.map(c=>c.poro.toFixed(2)).join()});
 const float ISO[${CAPAS.length}]=float[${CAPAS.length}](${CAPAS.map(c=>c.iso.toFixed(1)).join()});
 float rug38=.85,met38=0.,oc38=1.,esp38=0.;vec3 nor38,emi38=vec3(0.);float f038=.04;
 float az38(float n){return fract(sin(n*12.9898)*43758.5453);}
 // Habitación tras el cristal: cajón de 3 m de fondo con pared, techo, suelo y visillo
 vec3 interior38(vec2 uv,vec2 dim,vec3 rd,float sem,float luz,float noche){
  float ancho=max(dim.x*1.9,2.6),alto=max(dim.y*1.25,2.5),fondo=2.4+2.*az38(sem+3.);
  vec3 o=vec3((uv.x-.5)*dim.x,(uv.y-.5)*dim.y,0.),d=normalize(vec3(rd.xy,-max(.12,abs(rd.z))));
  float tx=(sign(d.x)*ancho*.5-o.x)/d.x,ty=(sign(d.y)*alto*.5-o.y)/d.y,tz=-fondo/d.z;
  float t=min(min(abs(tx),abs(ty)),tz);vec3 p=o+d*t;
  vec3 pared=mix(vec3(.74,.68,.58),mix(vec3(.62,.68,.70),vec3(.78,.60,.48),az38(sem+5.)),az38(sem+7.));
  vec3 c=t==tz?pared:abs(ty)<abs(tx)?(d.y>0.?vec3(.85):vec3(.34,.24,.17)):pared*.8;
  // Mobiliario esquemático: un bulto oscuro contra la pared del fondo
  if(t==tz){float m=step(abs(p.x-(az38(sem+9.)-.5)*ancho*.5),.55)*step(p.y,-alto*.5+.9+.9*az38(sem+11.));c*=1.-.62*m;}
  vec3 lamp=vec3((az38(sem+13.)-.5)*ancho*.4,alto*.36,-fondo*.5);
  float at=1./(1.+1.1*dot(p-lamp,p-lamp));
  vec3 calida=mix(vec3(1.,.62,.28),vec3(1.,.84,.62),az38(sem+15.));
  vec3 dia=c*(.030+.10*exp(p.z*.9))*(1.-noche);
  return dia+c*calida*luz*at*3.2;}
`
const FRAG=/* glsl */`
 {
  // Los códigos llegan interpolados: se redondean para que la semilla de cada estancia sea exacta
  vec4 cod=floor(vCapa38+.5);int capa=int(cod.x);
  vec3 N=normalize((vec4(vNormal,0.)*viewMatrix).xyz);if(!gl_FrontFacing)N=-N;nor38=N;
  vec3 P=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz,V=isOrthographic?vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]):normalize(cameraPosition-P);
  vec2 huv=plano38(P.xz);vec4 terr=textureLod(suelo38,huv,0.);
  float sobre=P.y-terr.r,noche=luz38.x,hora=luz38.y,sem=cod.w;
  float arriba=smoothstep(.45,.9,N.y),pared=1.-smoothstep(.30,.6,abs(N.y));
  float film=clima38.x*mix(.42,1.,arriba)*step(-.2,N.y),charco=clima38.y;
  vec3 base=diffuseColor.rgb;float pxv=fwidth(vUv38.x);
  vec4 r1=textureLod(ruido38,P.xz*.0137+P.y*.011,0.),r2=textureLod(ruido38,vUv38.xy*.071+sem*.013,0.);
  if(capa<${CAPAS.length}){
   float esc=PERIODO[capa];vec2 uv=vUv38.xy*esc+vec2(az38(sem),az38(sem+31.))*step(.5,ISO[capa]);
   vec2 dx=dFdx(uv),dy=dFdy(uv);float w=float(capa);
   vec4 A=textureGrad(texA38,vec3(uv,w),dx,dy);
   vec4 B=vec4(.5,.5,.86,1.);
   #if NIVEL38 > 0
   // A más de 150 m de encuadre un píxel supera la junta entre sillares: relieve y segunda muestra no aportan nada
   bool cerca38=vista38.x<.5||vista38.y<150.;
   if(cerca38)B=textureGrad(texB38,vec3(uv,w),dx,dy);
   #endif
   #if NIVEL38 > 1
   // Mezcla de dos muestras giradas en las superficies sin aparejo: elimina la repetición visible
   if(cerca38&&ISO[capa]>.5){
    mat2 G=mat2(.7986,.6018,-.6018,.7986)*1.37;vec2 u2=G*uv+.37;
    float k=smoothstep(.42,.58,r2.g*.6+r1.b*.4);
    if(k>.01){vec4 A2=textureGrad(texA38,vec3(u2,w),G*dx,G*dy),B2=textureGrad(texB38,vec3(u2,w),G*dx,G*dy);
    B2.xy=.5+(B2.xy-.5)*mat2(.7986,-.6018,.6018,.7986);A=mix(A,A2,k);B=mix(B,B2,k);}
   }
   #endif
   vec3 rel=A.rgb/medias38[capa];rug38=B.z;oc38=B.w;
   if(capa==13)met38=.35;
   // Variación amplia: ningún paño ni acera es de un tono exactamente plano
   float mv=(r1.r-.5)*.13+(r2.b-.5)*.09;
   base*=rel*(1.+mv);
   float gris=1.-smoothstep(.0,.22,max(max(base.r,base.g),base.b)-min(min(base.r,base.g),base.b));
   if(pared>.01&&capa!=11&&capa!=13){
    // Humedad que sube del suelo, salpicadura y churretes de lluvia
    float pie=smoothstep(1.35,.05,sobre+(r2.g-.5)*1.3)*smoothstep(-1.5,-.1,sobre+1.4);
    vec4 ch=textureLod(ruido38,vec2(vUv38.x*.19+sem*.07,vUv38.y*.011+r1.g*.1),0.);
    float churro=smoothstep(.56,.86,ch.b)*(.35+.65*az38(sem+2.));
    base*=mix(vec3(1.),vec3(.70,.685,.62),pared*(pie*.62+churro*.20));
    float norte=smoothstep(.1,.9,-dot(N.xz,solDir38.xz)/max(.2,length(solDir38.xz)));
    base=mix(base,base*vec3(.80,.86,.68),pared*norte*smoothstep(.55,.82,r2.r)*pie*.6);
    rug38=min(1.,rug38+.06*pie);
   }
   if(P.y<-3.1&&(capa==1||capa==2||capa==10||capa==12)){
    // Franja de marea en pilas y muros: piedra oscurecida y verdín, a la misma cota que en la versión anterior
    float mz=1.-smoothstep(-4.21,-3.35,P.y+.065*sin(vUv38.x*8.)+(r2.g-.5)*.5);
    base*=mix(vec3(1.),vec3(.50,.51,.44),mz);base=mix(base,vec3(.045,.055,.025),mz*smoothstep(.52,.78,r2.b)*.45);rug38=mix(rug38,rug38*.62,mz);
   }
   if(capa==3||capa==4){ // liquen y verdín en cubiertas, por zonas
    float l=smoothstep(.60,.84,r1.g*.6+r2.b*.4);base=mix(base,mix(base*1.12,vec3(.24,.23,.13),.5),l*.30);
   }
   if(capa==5){ // roderas claras y parches viejos en calzada
    base*=1.+(r1.a-.5)*.16+.10*smoothstep(.60,.72,r1.b);
   }
   if(capa==8){base*=mix(vec3(1.),estacion38,.55)*(.90+.26*r1.b);base=mix(base,vec3(.19,.165,.105),.40*smoothstep(.68,.88,r2.r));}
   #if NIVEL38 > 0
   vec2 q=(B.xy-.5)*2.*vista38.z;q.y=-q.y*sign(.5-arriba);
   vec3 tg=abs(N.y)>.93?vec3(1.,0.,0.):normalize(vec3(N.z,0.,-N.x)),bt=abs(N.y)>.93?vec3(0.,0.,1.):cross(N,tg);
   vec2 nt=(B.xy-.5)*2.;
   nor38=normalize(tg*nt.x+bt*nt.y+N*sqrt(max(.05,1.-dot(nt,nt))));
   #endif
   // Agua: oscurece lo poroso, alisa el brillo y se acumula donde el terreno la retiene
   float mojado=film*(1.-.35*step(9.5,float(capa))*step(float(capa),13.5));
   base*=1.-PORO[capa]*mojado*(1.05-.35*gris);rug38=mix(rug38,rug38*.34+.05,mojado*(.55+.45*arriba)*(capa==8||capa==9?.12:1.));
   float llano=smoothstep(.955,.992,N.y);
   if(charco>.004&&llano>.01&&capa!=8&&capa!=3&&sobre<1.2&&sobre>-.6){
    // El mapa del terreno dice dónde se retiene el agua; la textura, por dónde asoma el árido
    float cuenca=terr.g*.62+.30*textureLod(ruido38,P.xz*.043,0.).r+.12*textureLod(ruido38,P.xz*.21,0.).g;
    float nivel=smoothstep(1.-.62*charco,1.05-.62*charco,cuenca-(A.a-.5)*.16);
    nivel*=llano;
    base*=1.-.45*nivel;rug38=mix(rug38,.035,nivel);oc38=mix(oc38,1.,nivel);
    vec3 onda=vec3(0.,1.,0.);
    #if NIVEL38 > 1
    if(clima38.z>.03){ // anillos de gota
     vec2 g=P.xz*2.3;vec2 s=vec2(0.);
     for(int i=0;i<2;i++){vec2 c=floor(g),f=fract(g)-.5;float k=az38(dot(c,vec2(17.1,41.7))+float(i)*7.),t=fract(tiempo38*(.8+.5*k)+k*9.);
      vec2 o=f-(vec2(az38(k*31.),az38(k*57.))-.5)*.5;float d=length(o);
      s+=o/max(d,.02)*sin((d-t*.5)*42.)*exp(-abs(d-t*.5)*16.)*(1.-t)*step(k,clima38.z*1.1);g=g*1.31+3.7;}
     onda.xz+=s*.30;}
    #endif
    onda.xz+=(textureLod(ruido38,P.xz*.5+tiempo38*.03,0.).rg-.5)*.03*clima38.w;
    nor38=normalize(mix(nor38,normalize(onda),nivel));esp38=nivel;
   }
   esp38=max(esp38,film*arriba*(capa==5||capa==6||capa==7||capa==2||capa>15?.32:.0)*smoothstep(.9,.4,rug38));
  }else if(capa==32||capa==33){
   // Vidrio: reflejo físico, estancia con profundidad, visillo, persiana y horario
   vec2 dim=max(vec2(cod.y,cod.z)/20.,vec2(.2)),v=vUv38.zw;float turno=sem/255.;
   vec3 tg=normalize(vec3(N.z,0.,-N.x));vec3 rd=vec3(dot(-V,tg),-V.y,dot(-V,N));
   float fin=21.1+4.35*turno;
   float ocup=smoothstep(5.5+3.2*turno,6.+3.2*turno,hora)*(1.-smoothstep(fin,fin+.25,hora));
   ocup+=1.-smoothstep(fin,fin+.25,hora+24.);
   vec2 act=textureLod(actividad38,huv,0.).rg;
   float paso=smoothstep(.04,.44,act.r),clientes=smoothstep(.04,.44,act.g);
   float tienda=max(clientes,smoothstep(8.1+1.6*turno,8.35+1.6*turno,hora)*(1.-smoothstep(20.+turno*2.,20.3+turno*2.,hora)));
   bool com=capa==33;
   float luz=com?tienda*(.12+1.12*noche):ocup*noche*mix(step(.46,turno)*.72,.5+.5*step(.2,turno),paso);
   vec3 dentro=interior38(v,dim,rd,sem,luz*(com?1.5:1.),noche);
   if(com)dentro=mix(dentro,vec3(dot(dentro,vec3(.34))),.55*(1.-noche)); // 0.42: de día la luz del local no compite con la calle
   if(com){ // escaparate: zócalo de exposición iluminado
    float vit=smoothstep(.42,.36,v.y);dentro=mix(dentro,vec3(.62,.55,.46)*(luz*.55+.04*(1.-noche)),vit*.6);
    // 0.44: género expuesto, distinto en cada local, y tono propio de la estancia
    float ux=v.x*dim.x/.36,cel=floor(ux),hh=(.10+.34*az38(cel*1.7+sem))*min(1.,2.4/dim.y);
    float obj=step(v.y,hh)*step(abs(fract(ux)-.5),.2+.22*az38(cel+sem*2.3))*smoothstep(.07,.02,pxv);
    vec3 prod=mix(vec3(.60,.22,.16),vec3(.20,.34,.46),az38(cel*3.1+sem));prod=mix(prod,vec3(.74,.68,.56),step(.5,az38(cel*5.3+sem)));
    dentro*=mix(vec3(.80,.94,1.08),vec3(1.10,.97,.80),az38(sem+27.));
    dentro=mix(dentro,prod*(.11*(1.-noche)+luz*.42),obj*.85);
   }else{ // visillo recogido o corrido, con pliegues
    float tipo=az38(sem+21.),abre=tipo<.34?.0:tipo<.7?.26:.52;
    float tela=smoothstep(abre-.02,abre+.02,abs(v.x-.5)*-1.+.5<abre?1.:0.);
    float pl=.90+.10*sin(v.x*dim.x*34.+sem)*smoothstep(.02,.004,pxv);
    vec3 vis=vec3(.80,.78,.73)*pl*(.115*(1.-noche)+luz*.30);
    dentro=mix(dentro,vis,tela*.86);
   }
   float cierre=com?1.-tienda:(1.-ocup)*step(.39,turno)*step(.5,noche+.4);
   float pers=smoothstep(.985,1.005,v.y+cierre);
   float marco=1.-smoothstep(.0,.045,min(min(v.x,1.-v.x)*dim.x,min(v.y,1.-v.y)*dim.y));
   base=vec3(.012,.014,.015);rug38=.045+.05*az38(sem+4.);f038=.075;
   vec2 dw=(vec2(az38(sem+17.),az38(sem+19.))-.5)*.030+(textureLod(ruido38,vUv38.xy*.35,0.).rg-.5)*.020;
   nor38=normalize(N+tg*dw.x+vec3(0.,dw.y,0.));
   emi38=dentro*(1.-pers)*(1.-.25*marco);
   float lama=.80+.2*smoothstep(.1,.4,abs(fract(v.y*dim.y*18.)-.5));
   base=mix(base,vec3(.36,.35,.32)*lama,pers);rug38=mix(rug38,.62,pers);f038=mix(f038,.04,pers);
   base=mix(base,vec3(.05,.052,.055),marco*.7);rug38=mix(rug38,.5,marco*.7);
   rug38=mix(rug38,rug38*.7,film);
  }else if(capa==34){
   float red=luz38.z;emi38=vec3(1.,.74,.42)*red*9.;rug38=.35;
  }else if(capa==35){
   float g=textureLod(ruido38,vUv38.xy*.9,0.).a;base*=estacion38*(.78+.5*g)*(1.-.18*film);rug38=.82-.3*film;
   nor38=normalize(N+(textureLod(ruido38,vUv38.xy*1.3,0.).rgb-.5)*.7);oc38=.62+.38*g;
  }else{ // pintura vial gastada por el paso
   vec4 As=textureLod(texA38,vec3(vUv38.xy/2.5,5.),max(0.,log2(pxv*200.)));float d=smoothstep(.34,.62,As.a*.55+textureLod(ruido38,vUv38.xy*.31,0.).b*.45+.10);
   base=mix(vec3(.105,.11,.118)*As.rgb*2.,base*.84,.16+.84*d);rug38=mix(.8,.26,film);base*=1.-.18*film;
  }
  diffuseColor.rgb=max(base,vec3(0.));
 }
`
let comun
// Los lotes de edificios comparten una única instancia: cero cambios de material entre manzanas.
export function compartido38(){if(!comun){comun=material38();comun.userData.compartido=true}return comun}
export function material38(opciones={}){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1,metalness:0,...opciones})
 m.name='territorio38'
 m.userData.g38=true;m.userData.territorio38=true
 definir(m)
 m.onBeforeCompile=s=>{
  sombreadores.set(m,s);repartir(s);s.uniforms.medias38=medias38;s.uniforms.actividad38=ocupacion38()
  s.vertexShader=VERT_P+'uniform vec3 solDir38;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n'+VERT)
  s.fragmentShader=s.fragmentShader
   .replace('#include <lights_pars_begin>','#include <lights_pars_begin>\n'+FRAG_P)
   .replace('#include <color_fragment>','#include <color_fragment>\n'+FRAG)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(rug38,.03,1.);')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=met38;')
   .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(nor38,0.)).xyz);')
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=emi38;')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor=mix(vec3(f038),diffuseColor.rgb,metalnessFactor);')
   .replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.a=1.-.5*clamp(esp38,0.,1.);')
 }
 m.customProgramCacheKey=()=>'territorio38'
 vivos.add(m);m.addEventListener('dispose',()=>vivos.delete(m))
 return m
}
const vivos=new Set(),sombreadores=new WeakMap()
// Plano de sección al retirar un tejado (tejados.js): es color sin luz. Se atenúa con la exposición para que no deslumbre.
export function atenuarSecciones(k){
 for(const m of vivos)if(m.userData.tejado){const u=sombreadores.get(m)?.uniforms.tejadoCap;if(u){u.base38??=u.value.clone();u.value.copy(u.base38).multiplyScalar(k)}}
}
function definir(m){m.defines={...m.defines,STANDARD:'',GRAFICO38:'',AO38:'oc38',NIVEL38:calidad.nivel,FAROLES38:calidadLuz.faroles,MUESTRAS38:calidadLuz.muestras}}
export function recompilar(){for(const m of vivos){definir(m);m.needsUpdate=true}}
