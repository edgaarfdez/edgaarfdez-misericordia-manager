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
// 0.44: local comercial con fondo de verdad. Las coordenadas son metros sobre la fachada, así que las lunas de un mismo escaparate
// enseñan la misma tienda. Género y mobiliario son genéricos: no representan el interior real de ningún comercio.
const TIENDA44=/* glsl */`
 float h44(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 // 0.48: paletas de verdad en vez del arcoíris: cartón, blanco roto, granate, marino, verde botella y mostaza en los estantes; prendas sobrias en la ropa
 vec3 paleta48(float n,vec3 a,vec3 b,vec3 c,vec3 d,vec3 e,vec3 f){float k=fract(n)*6.;return k<1.?a:k<2.?b:k<3.?c:k<4.?d:k<5.?e:f;}
 vec3 genero44(float n){return paleta48(n*5.17,vec3(.42,.31,.20),vec3(.58,.55,.49),vec3(.30,.08,.08),vec3(.08,.12,.22),vec3(.09,.19,.13),vec3(.46,.33,.10))*(.62+.55*fract(n*7.3));}
 vec3 prenda48(float n){return paleta48(n*4.31,vec3(.055,.075,.14),vec3(.25,.25,.25),vec3(.44,.37,.28),vec3(.24,.055,.075),vec3(.17,.19,.11),vec3(.56,.54,.50))*(.75+.45*fract(n*6.7));}
 float caja44(vec2 p,vec2 r,float s){vec2 d=abs(p)-r;return 1.-smoothstep(-s,s,max(d.x,d.y));}
 vec3 tienda44(vec2 m,vec3 rd,float sem,float luz,float noche,float px){
  const float W=6.4,A=3.05;float cel=floor(m.x/W),s=h44(vec2(cel,sem)),tipo=h44(vec2(cel+7.,sem));
  vec3 o=vec3(m.x-(cel+.5)*W,m.y,0.),d=normalize(vec3(rd.xy,-max(.10,abs(rd.z))));float F=3.6+2.2*s;
  float tx=((d.x>0.?W*.5:-W*.5)-o.x)/d.x,ty=((d.y>0.?A:0.)-o.y)/d.y,tz=-F/d.z,t=min(min(tx,ty),tz);vec3 p=o+d*t;float aa=max(.004,px*(1.+t*.35));
  vec3 pared=mix(vec3(.80,.77,.71),mix(vec3(.55,.62,.60),vec3(.70,.52,.42),h44(vec2(sem,cel+3.))),.55*step(.5,s)),c;float brilla=0.;
  if(t==ty){
   if(d.y>0.){vec2 q=abs(fract(p.xz/vec2(1.6,1.4))-.5)*vec2(1.6,1.4);brilla=caja44(q,vec2(.28,.09),.02);c=vec3(.80);}
   else{vec2 q=fract(p.xz/.6);float j=smoothstep(0.,.02,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));c=mix(vec3(.46,.36,.26),vec3(.58,.56,.52),step(.45,tipo))*mix(.7,1.,j)*(.92+.16*h44(floor(p.xz/.6)));}
  }else{
   float u=t==tz?p.x:p.z+11.;c=pared;
   if(tipo<.42){                                   // estanterías con género
    float e=.40,fy=fract(p.y/e),fi=floor(p.y/e);
    if(p.y>.2&&p.y<2.2){float w=.075+.07*h44(vec2(fi+3.,cel+11.)),iu=floor(u/w),f=fract(u/w),gr=floor(iu/(3.+floor(4.*h44(vec2(fi,cel))))),al=.34+.42*h44(vec2(gr+31.,fi+7.))+.06*h44(vec2(iu,fi));
     c=vec3(.15,.125,.10);c=mix(c,genero44(h44(vec2(gr+17.,fi*3.+cel)))*(.86+.28*h44(vec2(iu,fi+2.))),step(.13,f)*(1.-smoothstep(al-aa,al+aa,fy)));
     c=mix(c,vec3(.52,.42,.31),step(fy,.07)+step(.985,fract(u/1.2)));}
   }else if(tipo<.72){                             // ropa colgada en dos barras y espejo
    float fi=step(1.32,p.y),y=p.y-fi*1.12-.20,w=.075,iu=floor(u/w);float larg=.72+.22*h44(vec2(floor(iu/6.),fi+sem));
    if(p.y<2.4&&mod(floor(u/2.1),3.)<1.9){c*=.62;if(y>1.0-larg&&y<1.0)c=prenda48(h44(vec2(floor(iu/3.),fi+cel+sem)))*(.55+.6*abs(sin(u/w*3.1416)));if(abs(y-1.03)<.018)c=vec3(.22);}
   }else{                                          // barra, botellero y cuadros
    if(p.y<1.12)c=mix(vec3(.27,.17,.10),vec3(.36,.24,.15),step(.06,fract(u/.42)))*(p.y>1.04?1.7:1.);
    else if(p.y<2.15&&mod(floor(u/2.4),2.)<.9){float fy=fract(p.y/.34),iu=floor(u/.085);c=vec3(.13,.095,.07);vec2 b=vec2((fract(u/.085)-.5)*.085,fy*.34);
     float bo=max(caja44(b-vec2(0.,.10),vec2(.030,.085),aa),caja44(b-vec2(0.,.20),vec2(.012,.05),aa));c=mix(c,mix(vec3(.10,.22,.10),vec3(.55,.32,.10),h44(vec2(iu,floor(p.y/.34))))*1.2,bo);if(fy<.07)c=vec3(.40,.27,.16);}
    else if(caja44(vec2(fract(u/1.7)-.5,(p.y-1.72)/1.7)*1.7,vec2(.30,.22),.01)>.5)c=genero44(h44(vec2(floor(u/1.7),sem)))*.8;
   }
   c*=.72+.28*smoothstep(0.,.5,p.y);
  }
  // Luz: del día entra por la luna y se apaga hacia el fondo; la del local está encendida en horario comercial
  float dia=(1.-noche)*(.035+.21*exp(p.z*.62)),art=luz*(.34+.30*smoothstep(0.,A,p.y));
  vec3 calida=mix(vec3(1.,.80,.56),vec3(1.,.93,.84),s),r=c*(dia*vec3(.92,.97,1.05)+art*calida)+brilla*calida*(luz*1.8+.10);
  // Muestra junto a la luna: tarima y piezas a medio metro, con paralaje propio
  float t1=.55/-d.z;if(t1<t&&tipo<.72){bool rop=tipo>=.42;vec3 q=o+d*t1;float w=rop?.95:.36,iu=floor(q.x/w),x=(fract(q.x/w)-.5)*w,k=h44(vec2(iu,sem+cel*5.)),sa=max(.004,px*1.2),a=0.;vec3 col=genero44(k*3.7);
   float y=q.y-.42;
   if(k>.24){
    if(rop){ // maniquí de busto sobre pie: cuello, hombros, talle y vuelo de la prenda
     float f=clamp((y-.20)/.92,0.,1.),largo=.20+.26*fract(k*6.1),ax=abs(x),an=mix(.140,.106,smoothstep(.05,.46,f));an=mix(an,.158,smoothstep(.46,.72,f));an=mix(an,.198,smoothstep(.72,.80,f));an=mix(an,.052,smoothstep(.80,.885,f));
     float man=step(.3,fract(k*3.9))*step(.34+.2*fract(k*8.3),y)*step(y,.93)*(1.-smoothstep(.030-sa,.030+sa,abs(ax-.205-.045*(1.-smoothstep(.45,.95,y)))));
     float tor=max((1.-smoothstep(an-sa,an+sa,ax))*step(largo,y)*step(y,1.10),man),pie=max(caja44(vec2(x,y-.14),vec2(.012,.16),sa),caja44(vec2(x,y-.012),vec2(.13,.012),sa));a=max(tor,pie);
     col=prenda48(k*3.7);float pl=.80+.20*sin(x*70.+k*9.)*smoothstep(.55,.1,f);col*=pl*(1.-.45*ax/.21)*(1.-.45*man*step(ax,.19));col=mix(col,col*.45,(1.-smoothstep(.003,.008,ax))*step(.35,fract(k*2.3))*step(f,.86));col=mix(col,vec3(.50,.45,.39),step(.882,f));col=mix(vec3(.16),col,tor);}
    else{ // cajas y botes pequeños, algunos apilados, con su etiqueta
     float al=.05+.075*h44(vec2(iu,sem+2.)),an=.05+.075*fract(k*9.1),pila=step(.6,fract(k*5.3)),y2=y-2.*al;
     float a1=caja44(vec2(x,y-al),vec2(an,al),sa),a2=pila*caja44(vec2(x-.02,y2-al*.8),vec2(an*.72,al*.8),sa);a=max(a1,a2);
     col=mix(col,genero44(k*8.1),a2);col=mix(col,vec3(.78,.74,.66),.75*max(caja44(vec2(x,y-al),vec2(an*.6,al*.35),sa),a2*caja44(vec2(x-.02,y2-al*.8),vec2(an*.4,al*.3),sa)));}
   }
   a=max(a,step(y,0.)*step(-.5,y));if(y<0.)col=vec3(.42,.37,.31);
   r=mix(r,col*((1.-noche)*.20+luz*.55*calida),a);}
  return r;}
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
   if((capa==1||capa==2||capa==12)&&P.z>505.)base=mix(base,vec3(dot(base,vec3(.30,.52,.18)))*vec3(1.03,1.,.95),.38);   // 0.44: el granito de la villa es gris con un punto cálido, no ocre. La orilla de la Misericordia conserva su tono
   if(pared>.01&&capa!=11&&capa!=13){
    // Humedad que sube del suelo, salpicadura y churretes de lluvia
    float pie=smoothstep(1.35,.05,sobre+(r2.g-.5)*1.3)*smoothstep(-1.5,-.1,sobre+1.4);
    vec4 ch=textureLod(ruido38,vec2(vUv38.x*.19+sem*.07,vUv38.y*.011+r1.g*.1),0.);
    float churro=smoothstep(.56,.86,ch.b)*(.35+.65*az38(sem+2.));
    base*=mix(vec3(1.),vec3(.74,.735,.70),pared*(pie*.55+churro*.20));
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
   #if NIVEL38 > 0
   // 0.48: desgaste que se aprecia andando. Solo cerca: de lejos son menos de un píxel
   if(arriba>.5&&pxv<.03&&(capa==5||capa==6||capa==7||capa==16||capa==17||capa==18)){
    float lim48=smoothstep(.03,.008,pxv);vec4 r3=textureLod(ruido38,P.xz*.083+.31,0.),r4=textureLod(ruido38,P.xz*.47,0.);
    if(capa==5){ // grietas finas con su reparación de betún y corros gastados
     vec2 h48=textureLod(ruido38,P.xz*.021+.17,0.).rg;float g48=min(abs(h48.x+(r4.r-.5)*.045-.5),abs(h48.y+(r4.g-.5)*.045-.47)),zona=smoothstep(.47,.60,r1.g*.5+r2.b*.5);
     base*=1.-lim48*zona*(.46*(1.-smoothstep(.0,.0032,g48))+.12*(1.-smoothstep(.0032,.016,g48)));
     base*=1.-.16*smoothstep(.55,.8,r3.b);
    }else{ // junta sucia, corros de uso y chicles pisados
     float junta=smoothstep(.40,.16,A.a),sucia=smoothstep(.44,.74,r3.g*.6+r4.b*.4);
     base*=mix(vec3(1.),vec3(.60,.60,.56),sucia*.72);
     base=mix(base,base*vec3(.50,.58,.38),junta*smoothstep(.38,.66,r3.b)*.9);
     vec2 q48=P.xz*2.6,c48=floor(q48);float s48=az38(dot(c48,vec2(3.17,11.3)));
     vec2 o48=fract(q48)-.5-.34*(vec2(az38(s48*91.),az38(s48*53.))*2.-1.);
     base*=1.-lim48*.46*step(.50,s48)*(1.-smoothstep(.055,.085,length(o48)*(1.+.5*fract(s48*17.))));
    }
   }
   // Piedra a la intemperie: liquen y musgo en lo que mira al cielo (pretiles, balaustradas, peldaños) y pátina a manchas en los paños
   if(sobre>.12&&(capa==1||capa==2||capa==12)){
    float m48=textureLod(ruido38,P.xz*.19+P.y*.13,0.).g*.55+r2.b*.45;
    if(arriba>.4)base=mix(base,mix(vec3(.17,.18,.095),vec3(.34,.33,.25),r2.r),smoothstep(.50,.72,m48)*.62);
    else if(pared>.3)base*=mix(vec3(1.),vec3(.70,.70,.63),smoothstep(.54,.80,textureLod(ruido38,vec2(vUv38.x*.11+sem*.03,vUv38.y*.045),0.).b*.6+r2.g*.4)*(capa==2?.30:.52));
   }
   // Vientres de balcón y cornisa: la humedad los oscurece y los enverdece (rúa Pastor Díaz)
   if(N.y<-.6&&P.z>505.&&(capa==0||capa==2||capa==1||capa==10))base*=mix(vec3(.80,.79,.75),vec3(.50,.54,.38),smoothstep(.42,.70,r2.g*.5+r1.b*.5));
   #endif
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
   vec3 dentro=com?tienda44(vec2(vUv38.x,v.y*dim.y+(dim.y<.6?2.35:.36)),rd,floor(dot(P.xz,N.xz)*.5+.37),luz*mix(.42,1.05,noche),noche,pxv):interior38(v,dim,rd,sem,luz,noche);
   if(!com){ // visillo recogido o corrido, con pliegues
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
   .replace('#include <lights_pars_begin>','#include <lights_pars_begin>\n'+FRAG_P+TIENDA44)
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
