// Materiales de los interiores del Salto Generacional. Luz difusa calculada con Cycles (mapa o vértice, día y noche), reflejo de la
// propia estancia con corrección de caja y relieve por píxel. Una sola textura de luz por planta: sin luces dinámicas ni sombras en tiempo real.
import * as T from 'three'
export const CLASES={ // textura, metros, color, rugosidad, metal, clase
 enlucido:['enlucido',1.5],roble_suelo:['roble_suelo',1.6],losa:['losa',2.4],roble:['roble',1],nogal:['nogal',1],piedra:['piedra',1.7],granito:['granito',.8],marmol:['marmol',1.6],porcelanico:['porcelanico',1.6],azulejo:['azulejo',1],lino:['lino',.25],algodon:['algodon',.3],lana:['lana',.5],terciopelo:['terciopelo',.5],cuero:['cuero',.3],cemento:['cemento',2],
 blanco:[null,1,[1,1,1],.42,0],metal:[null,1,[1,1,1],.34,.55],laton:[null,1,[.78,.58,.30],.27,1],ceramica:[null,1,[1,1,1],.16,0],papel:[null,1,[1,1,1],.8,0],negro:[null,1,[1,1,1],.10,0],hoja:[null,1,[1,1,1],.5,0],lamina:['laminas',0,[1,1,1],.42,0],
 cristal:[null,1,[.9,.96,.95],.03,0,'cristal'],vidrio:[null,1,[1,1,1],.03,0,'vidrio'],visillo:[null,1,[.96,.95,.92],.9,0,'visillo'],espejo:[null,1,[.94,.95,.95],0,1],pantalla:[null,1,[1,.93,.80],.8,0,'pantalla'],bombilla:[null,1,[1,.86,.66],.5,0,'bombilla'],pantallaPC:[null,1,[.02,.02,.03],.1,0,'pc'],pantallaTV:[null,1,[.012,.012,.014],.08,0],fuego:[null,1,[0,0,0],.2,0,'fuego']}
const V=/* glsl */`
 precision highp float;
 in vec4 posicion;in vec3 normal;in vec2 uv;in vec2 uvLuz;in vec3 tinte,luzD,luzN;
 uniform float uvE;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;
 out vec3 vP,vN,vC,vD,vE;out vec2 vU,vL;flat out float vF;
 void main(){vec4 w=modelMatrix*vec4(posicion.xyz,1.);vP=w.xyz;vN=OBJ?mat3(modelMatrix)*normal:normal;vU=uv*uvE;vL=uvLuz;vC=tinte*tinte*2.;vD=luzD*luzD*luzD*6.;vE=luzN*luzN*luzN*6.;vF=posicion.w;vec4 m=viewMatrix*w;gl_Position=projectionMatrix*m;
  #if defined(ADELANTA) // el visillo ondea delante del marco: se adelanta 2 cm en profundidad, y las cortinas otro poco, para que no asome
   vec4 q=projectionMatrix*vec4(m.xyz*(1.-ADELANTA/max(.2,length(m.xyz))),1.);gl_Position.z=q.z/q.w*gl_Position.w;
  #endif
 }`
const F=/* glsl */`
 precision highp float;precision highp samplerCube;
 in vec3 vP,vN,vC,vD,vE;in vec2 vU,vL;flat in float vF;out vec4 sal;
 uniform sampler2D mapa,relieve,luzDia,luzNoche,vistas;uniform samplerCube entorno;
 uniform vec3 cameraPosition,color,dia,noche,cajaMin,cajaMax,centro,cielo,objD,objN,origen;uniform float metros,uvE,rug,metal,tiempo,hayEntorno,medio;
 #define LUM vec3(.2126,.7152,.0722)
 vec3 refleja(vec3 r,float ru){ // el mapa se tomó en el centro de la estancia: la dirección se corrige con sus paredes
  vec3 a=(cajaMax-vP)/r,b=(cajaMin-vP)/r,m=max(a,b);float t=max(0.,min(min(m.x,m.y),m.z));return textureLod(entorno,vP+r*t-centro,sqrt(ru)*6.2).rgb;}
 float ruido(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float suave(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ruido(i),ruido(i+vec2(1,0)),f.x),mix(ruido(i+vec2(0,1)),ruido(i+vec2(1,1)),f.x),f.y);}
 void main(){
  vec3 N=normalize(vN),v=normalize(cameraPosition-vP);if(dot(N,v)<0.)N=-N;
  #if CLASE==4||CLASE==5||CLASE==1 // lámparas y cristales pegados a la cámara se deshacen para no tapar la vista
   if(smoothstep(.95,1.25,distance(cameraPosition,vP))<fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;
  #endif
  #if OBJ_ // una puerta que se cruza delante de la cámara tampoco tapa la vista
   if(smoothstep(.7,1.15,distance(cameraPosition,vP))<fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;
  #endif
  vec3 alb=color*vC;float ru=rug;vec3 n=N;
  #ifdef TEXTURA
   vec2 q=metros>0.?vU/metros:vec2(vU.x,1.-vU.y);alb*=texture(mapa,q).rgb;
   #ifdef RELIEVE
    vec3 t=texture(relieve,q).xyz;ru=t.z;vec3 dp1=dFdx(vP),dp2=dFdy(vP);vec2 d1=dFdx(q),d2=dFdy(q);vec3 a=cross(dp2,N),b=cross(N,dp1),Tg=a*d1.x+b*d2.x,Bt=a*d1.y+b*d2.y;float k=inversesqrt(max(max(dot(Tg,Tg),dot(Bt,Bt)),1e-12));vec2 g=(t.xy*2.-1.)*vec2(1.,-1.);n=normalize(N*sqrt(max(.05,1.-dot(g,g)))+(Tg*g.x+Bt*g.y)*k*FUERZA);
   #endif
  #endif
  vec3 L;
  #if OBJ_
   L=mix(objD,objD*1.0,1.)*dia+objN*noche;L*=.72+.28*N.y;
  #else
   if(vF>.75){float g=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;vec3 a=max(vec3(0.),texture(luzDia,vL).rgb+g),b=max(vec3(0.),texture(luzNoche,vL).rgb+g);L=(a*a*a*dia+b*b*b*noche)*6.;}else L=vD*dia+vE*noche;
  #endif
  L*=clamp(1.+dot(n-N,vec3(.35,.80,.45))*1.15,.35,1.7);
  float nv=clamp(abs(dot(n,v)),.02,1.);vec3 r=reflect(-v,n);vec3 F0=mix(vec3(.04),alb,metal);
  vec4 c=ru*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a4=min(c.x*c.x,exp2(-9.28*nv))*c.x+c.y;vec2 ab=vec2(-1.04,1.04)*a4+c.zw;
  vec3 e=hayEntorno>.5?refleja(r,ru):vec3(dot(L,LUM));float tapa=clamp(dot(L,LUM)/max(.02,medio)*1.5,.12,1.);
  #if CLASE==0
   sal=vec4(alb*(1.-metal*.78)*L+e*(F0*ab.x+ab.y)*mix(tapa,1.,metal*.5+(1.-ru)*.4),1.);
  #elif CLASE==1 // cristal
   float f=.04+.96*pow(1.-nv,5.);sal=vec4(e*f/max(.05,f+.05),clamp(f+.05,0.,.85));
  #elif CLASE==2 // ventana: por ella se ve la calle capturada en el juego desde esa misma fachada
   vec3 f3=-normalize(vN),dr=cross(f3,vec3(0.,1.,0.)),d=vec3(dot(-v,dr),-v.y,dot(-v,f3));vec3 p=vP-origen;vec2 z=.5+.5*(d.xy/max(.02,d.z)+vec2(dot(p,dr),p.y)*.07)/vec2(1.34,.7536);z=clamp(z,.004,.996);
   float id=vN.z<-.5?0.:vN.x<-.5?1.:vN.z>.5?2.:3.;vec3 w=texture(vistas,(vec2(z.x,1.-z.y)+vec2(mod(id,2.),floor(id*.5)))*.5).rgb;
   float f=.04+.96*pow(1.-nv,5.);sal=vec4(w*cielo+e*f,1.);
  #elif CLASE==3 // visillo
   sal=vec4(alb*(L*.75+cielo*.17),.50+.32*pow(1.-nv,2.));
  #elif CLASE==4 // pantalla de lámpara
   float h=pow(nv,.6);sal=vec4(alb*L+vec3(1.,.70,.40)*noche*(1.1+1.5*h),1.);
  #elif CLASE==5
   sal=vec4(color*(.25+noche*9.),1.);
  #elif CLASE==6 // ordenador: hoja de cálculo abstracta
   vec2 u=vU;float l=step(.12,fract(u.y*11.))*step(.06,fract(u.x*6.))*step(u.y,.86)*step(ruido(floor(vec2(u.x*6.,u.y*11.))),.62);sal=vec4(mix(vec3(.55,.62,.68),vec3(.16,.26,.36),l*.6+step(.88,u.y))*.9+e*.05,1.);
  #else // fuego
   vec2 u=vU;float y=u.y,k=suave(vec2(u.x*5.,y*3.-tiempo*2.3))*.6+suave(vec2(u.x*11.+3.,y*7.-tiempo*4.1))*.4;float z=smoothstep(.0,.55,k*(1.25-y)-y*.55-pow(abs(u.x-.5)*1.7,3.));sal=vec4(mix(vec3(.02,.012,.01),mix(vec3(1.6,.22,.02),vec3(3.4,1.9,.55),z),z)*(.35+.65*max(noche.r,.3))*1.6,1.);
  #endif
 }`
let blanco
/** U: valores compartidos de la planta. objeto: pieza móvil (puertas), iluminada con la sonda. */
export function material45(mat,U,tex,{objeto=false}={}){
 const [t,m,c=[1,1,1],ru=.5,me=0,cl]=CLASES[mat]??CLASES.blanco,k={cristal:1,vidrio:2,visillo:3,pantalla:4,bombilla:5,pc:6,fuego:7}[cl]??0,D={CLASE:k,OBJ:objeto?'true':'false',OBJ_:objeto?1:0,FUERZA:mat==='piedra'?'1.25':'1.0',}
 if(mat==='visillo')D.ADELANTA='.022';if(mat==='lino')D.ADELANTA='.030'
 if(t){D.TEXTURA='';if(tex[t].n)D.RELIEVE=''}
 blanco??=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1)
 const s=new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:'#define OBJ '+D.OBJ+'\n'+V,fragmentShader:F,defines:D,side:['hoja','visillo','algodon','lana','terciopelo','roble','cristal','ceramica'].includes(mat)?T.DoubleSide:T.FrontSide,transparent:k===1||k===3,depthWrite:!(k===1||k===3),
  uniforms:{...U,mapa:{value:t?tex[t].c:blanco},relieve:{value:tex[t]?.n??blanco},color:{value:new T.Color(...c)},metros:{value:m},uvE:{value:objeto?1:m===0||/^pantalla[TP]|^fuego/.test(mat)?1/32767:1/1000},rug:{value:ru},metal:{value:me},objD:{value:new T.Vector3()},objN:{value:new T.Vector3()},}})
 s.name='I45_'+mat;return s
}
