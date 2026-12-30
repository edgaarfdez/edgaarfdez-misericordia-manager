import {economico} from './economico.mjs'
// Ría: agua con absorción por profundidad, oleaje de viento con rachas, reflejo real de la orilla y del cielo,
// brillo solar y de faroles por el mismo modelo físico que el resto, y fango y arena al bajar la marea.
import * as T from 'three'
import {U,repartir,calidad} from './comun.js'
import {calidadLuz} from './global.js'
import {reflejo} from '../espejo3610.js'
U.mar38={value:-3.8};U.ondas38={value:null}
export function hornearOndas(renderer){
 if(U.ondas38.value)return
 const n=economico?96:512,t=new T.WebGLRenderTarget(n,n,{depthBuffer:false,type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:8})
 const m=new T.ShaderMaterial({depthTest:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 v;
  float h(float n){return fract(sin(n*91.3458)*47453.5453);}
  void main(){vec2 a=vec2(0.),b=vec2(0.);
   for(int i=0;i<44;i++){float f=float(i),k=2.+floor(pow(h(f+1.),1.6)*19.),an=(h(f+7.)-.5)*2.3;vec2 w=floor(k*vec2(cos(an),sin(an))+.5);
    float l=max(length(w),1.),fase=6.2831853*(dot(w,v)+h(f+13.));a+=w/l*cos(fase)*pow(l,-.35);}
   for(int i=0;i<52;i++){float f=float(i)+80.,k=14.+floor(h(f+1.)*46.),an=(h(f+7.)-.5)*3.6;vec2 w=floor(k*vec2(cos(an),sin(an))+.5);
    float l=max(length(w),1.),fase=6.2831853*(dot(w,v)+h(f+13.));b+=w/l*cos(fase)*pow(l/14.,-.5);}
   gl_FragColor=vec4(a*.26,b*.19);}`})
 const e=new T.Scene(),q=new T.Mesh(new T.PlaneGeometry(2,2),m);q.frustumCulled=false;e.add(q)
 const d=renderer.getRenderTarget(),tm=renderer.toneMapping;renderer.toneMapping=T.NoToneMapping;renderer.setRenderTarget(t);renderer.render(e,new T.Camera());renderer.setRenderTarget(d);renderer.toneMapping=tm
 m.dispose();q.geometry.dispose();U.ondas38.value=t.texture
}
const vivos=new Set()
export function materialAgua(){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.08,metalness:0,side:T.DoubleSide})
 m.name='agua38';m.userData.g38=true
 const definir=()=>{m.defines={...m.defines,STANDARD:'',GRAFICO38:'',AO38:'1.',NIVEL38:calidad.agua??calidad.nivel,FAROLES38:calidadLuz.faroles,MUESTRAS38:Math.min(8,calidadLuz.muestras)}}
 definir();m.userData.definir=()=>{definir();m.needsUpdate=true};vivos.add(m)
 m.onBeforeCompile=s=>{
  repartir(s);Object.assign(s.uniforms,reflejo)
  s.vertexShader='attribute float fondo,ribera;varying float vFondo,vRibera;varying vec3 vAgua;uniform float mar38;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFondo=fondo;vRibera=ribera;transformed.y=max(mar38,-4.4+fondo);vAgua=transformed;')
  s.fragmentShader=s.fragmentShader.replace('#include <lights_pars_begin>',`#include <lights_pars_begin>
   precision highp sampler2DArray;
   varying float vFondo,vRibera;varying vec3 vAgua;uniform float mar38;uniform sampler2D ondas38,mapaRia;uniform mat4 matRia;uniform float pesoRia;uniform sampler2DArray texA38,texB38;
   float rugA=.08,seco38=0.;vec3 nA;vec2 pend38;`)
  .replace('#include <color_fragment>',/* glsl */`{
   vec2 p=vAgua.xz;float t=tiempo38,v=clima38.w,ll=clima38.z;
   float calado=mar38+4.4-vFondo,costa=vRibera;
   vec4 r=texture2D(ruido38,p*.0021+vec2(t*.00035,0.)),r2=texture2D(ruido38,p*.0127-vec2(t*.0011,t*.0004));
   // Rachas: zonas rizadas y calmas de aceite, propias de una ría con brisa
   float racha=smoothstep(.30,.72,r.r*.62+r2.g*.38+(v-.35)*.5);
   mat2 G=mat2(.80,.60,-.60,.80);
   vec2 pd=p+(r2.gb-.5)*26.+(texture2D(ruido38,p*.061).rg-.5)*3.2; // deforma la retícula: el oleaje no se repite
   vec4 a=texture2D(ondas38,pd/41.+vec2(.012,.004)*t),b=texture2D(ondas38,G*pd/17.3-vec2(.019,-.007)*t),c=texture2D(ondas38,pd.yx/5.1+vec2(-.035,.028)*t),d2=texture2D(ondas38,G*G*pd.yx/28.7+vec2(.009,-.013)*t);
   vec2 rz=texture2D(ruido38,G*p*.047+vec2(t*.006,0.)).rb; // trenes de olas: la altura varía de un sitio a otro
   float pq=1.-smoothstep(.03,.34,length(fwidth(p)));
   float lj=1.-smoothstep(.18,.62,length(fwidth(p))); // de lejos la retícula del oleaje se notaría: pasa a rugosidad
   vec2 g=(a.xy*.36*mix(.25,1.,lj)*(.35+1.3*rz.x)+d2.yx*.34*mix(.12,1.,lj)*(1.55-1.2*rz.x)+b.xy*.40*lj*(.4+1.2*rz.y))+a.zw*.22*pq+(b.zw*.36+c.zw*.32+c.xy*.24)*pq;
   float amp=(.030+.135*v)*mix(.22,1.,racha)*smoothstep(.0,5.,costa+1.5);
   pend38=g*amp;
   // Lo que la lejanía no deja ver como ola se convierte en rugosidad del reflejo
   float px=length(fwidth(p)),pierde=smoothstep(.06,.80,px);
   rugA=clamp(sqrt(.0022+.022*pierde+amp*amp*(.10+.80*pierde)),.045,.46);
   if(ll>.03){vec2 q=p*1.7;for(int i=0;i<2;i++){vec2 k=floor(q),f=fract(q)-.5;float n=fract(sin(dot(k,vec2(17.1,41.7))+float(i))*43758.5),w=fract(t*(.9+.5*n)+n*9.),d=length(f);pend38+=f/max(d,.03)*sin((d-w*.5)*36.)*exp(-abs(d-w*.5)*13.)*(1.-w)*step(n,ll)*.16*(1.-pierde);q=q*1.37+5.1;}rugA=min(.45,rugA+.10*ll);}
   nA=normalize(vec3(-pend38.x,1.,-pend38.y));
   // Absorción y dispersión: arena visible en la orilla, verde de ría y centro oscuro
   float prof=max(.02,max(calado,min(5.2,(costa-1.5)*.085))+.10*(r2.r-.5));
   vec3 arena=vec3(.235,.196,.135)*(.80+.4*r2.b);
   vec3 k=exp(-vec3(1.05,.40,.46)*prof*1.5);
   vec3 turbio=mix(vec3(.066,.118,.098),vec3(.030,.082,.100),smoothstep(6.,70.,costa+22.*(r.g-.5)));
   turbio=mix(turbio,vec3(.050,.058,.044),.55*ll);
   vec3 agua=mix(turbio,arena,k);
   float esp=smoothstep(.13,.0,abs(calado-.03+.07*(r2.a-.5)))*.17*smoothstep(.42,.62,r2.r)+smoothstep(1.1,.1,costa+.7*(r2.b-.5))*(.20+.5*v);
   float em=texture2D(ruido38,p*.23+pend38*.6+vec2(t*.01,0.)).b*.55+texture2D(ruido38,G*p*.083-vec2(0.,t*.006)).b*.45;
   esp*=mix(smoothstep(.46,.66,em),.22,smoothstep(.08,.40,length(fwidth(p))));
   agua=mix(agua,vec3(.56,.58,.56),clamp(esp,0.,.75));rugA=mix(rugA,.6,clamp(esp,0.,.8));
   // Bajamar: fango y arena con brillo de película de agua, rizaduras y algas
   seco38=smoothstep(-.02,-.10,calado+.05*(r2.g-.5));
   vec4 A=texture(texA38,vec3(p/3.4,9.)),B=texture(texB38,vec3(p/3.4,9.));
   float alga=smoothstep(.56,.74,r2.r*.6+r.b*.4),humedo=smoothstep(-.42,-.02,calado);
   vec3 barro=mix(vec3(.105,.090,.064),vec3(.190,.163,.115),smoothstep(-.1,-.9,calado))*A.rgb*2.*(.78+.44*r2.g);
   barro=mix(barro,vec3(.060,.070,.030),alga*.65);
   diffuseColor.rgb=mix(agua,barro,seco38);rugA=mix(rugA,mix(.86,.42,humedo*.85),seco38);
   vec2 riz=((B.xy-.5)*1.2+vec2(cos(dot(p,vec2(5.1,2.2))+r2.r*15.))*.09)*(1.-smoothstep(.05,.4,px));
   nA=normalize(mix(nA,normalize(vec3(riz.x,1.,riz.y)),seco38));
  }`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=rugA;')
  .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(nA,0.)).xyz);')
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor=vec3(mix(.021,.035,seco38));')
  .replace('#include <lights_fragment_maps>',/* glsl */`#include <lights_fragment_maps>
  if(pesoRia>.01){
   vec4 q=matRia*vec4(vAgua.x,mar38,vAgua.z,1.);vec2 e=q.xy/q.w*.5+.5+pend38*vec2(.22,.42)*min(1.,60./max(20.,vista38.y));
   vec2 l=min(e,1.-e);vec4 im=texture2D(mapaRia,e);
   im=(im*2.+texture2D(mapaRia,e+vec2(0.,.006))+texture2D(mapaRia,e-vec2(0.,.006)))/4.;
   radiance=mix(radiance,im.rgb,smoothstep(.45,.95,im.a)*smoothstep(0.,.05,min(l.x,l.y))*pesoRia*(1.-seco38)*(1.-smoothstep(.12,.40,rugA)*.6));
  }`)
 }
 m.customProgramCacheKey=()=>'agua38'
 return m
}
export const recompilarAgua=()=>{for(const m of vivos)m.userData.definir()}
