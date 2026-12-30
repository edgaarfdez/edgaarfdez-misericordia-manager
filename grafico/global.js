// Cambios comunes a todos los materiales físicos de three.js: sombra solar de penumbra variable en dos
// cascadas, sombra de nubes, faroles por celdas, oclusión urbana precalculada y perspectiva aérea.
// Se aplican sobre ShaderChunk antes de compilar el primer material. Solo actúan con GRAFICO38 definido;
// el resto conserva el comportamiento original de three.js.
import * as T from 'three'
import {U,repartir} from './comun.js'
const C=T.ShaderChunk
export const COMUN38=/* glsl */`
 #ifndef COMUN38
 #define COMUN38
 uniform sampler2D vis38,suelo38,ruido38;
 uniform highp sampler2D celdas38,lamparas38;
 uniform vec4 clima38,luz38,bruma38,vista38,sombra38;
 uniform float tiempo38,penumbra38,pesoMovil38;
 uniform vec3 solDir38,solCol38,cenit38,horizonte38,halo38,estacion38;
 uniform sampler2D sombraMovil38;uniform mat4 matMovil38;
 const vec2 ORIGEN38=vec2(640.,240.);
 vec2 plano38(vec2 xz){return (xz+ORIGEN38)/1280.;}
 float ign38(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
 vec2 vogel38(int i,float n,float g){float r=sqrt((float(i)+.5)/n),a=float(i)*2.39996+g;return r*vec2(cos(a),sin(a));}
 float nubes38(vec2 p){ // campo de nubes que se desplaza con el viento, 0 claro – 1 cubierto
  vec2 q=(p+vec2(2.6,1.1)*tiempo38*(.6+clima38.w*3.))/3900.;
  vec4 a=textureLod(ruido38,q,0.),b=textureLod(ruido38,q*3.1+a.xy*.04,0.);
  float d=.66*a.r+.24*b.g+.10*b.b,c=luz38.w;
  return smoothstep(.70-.60*c,1.14-.62*c,d+.05);}
 float visible38(vec3 p,vec3 n){ // fracción de cielo libre según la altura sobre la calle
  vec2 uv=plano38(p.xz+n.xz*1.1);
  vec4 v=textureLod(vis38,uv,0.);float h=max(0.,p.y-textureLod(suelo38,plano38(p.xz),0.).r);
  float a=h<4.?mix(v.x,v.y,h/4.):h<9.?mix(v.y,v.z,(h-4.)/5.):mix(v.z,v.w,min(1.,(h-9.)/7.));
  return h>16.?mix(a,1.,min(1.,(h-16.)/8.)):a;}
 #endif
`
const SOMBRA=/* glsl */`
 #if defined(GRAFICO38)&&defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS > 1
 #ifndef MUESTRAS38
 #define MUESTRAS38 10
 #endif
 uniform highp sampler2DShadow cascada1_38,cascada2_38;
#define BLOQ38 6
 // La comparación la hace la propia GPU sobre la profundidad, con filtro bilineal: cada muestra vale por cuatro y no deja grano.
 float filtra38(highp sampler2DShadow m,vec3 c,vec2 pl,vec2 px,float pen,float g,int total){
  float s=0.,n=float(total);
  for(int i=0;i<MUESTRAS38;i++){if(i>=total)break;vec2 o=vogel38(i,n,g)*pen*px;s+=textureLod(m,vec3(c.xy+o,c.z+min(0.,dot(o,pl))),0.);}
  return s/n;}
 vec2 plano38s(vec3 ax,vec3 ay){ // plano del receptor: en una pared rasante cada muestra se compara con la cota de su propio punto
  float det=ax.x*ay.y-ax.y*ay.x;return abs(det)>1e-14?clamp(vec2(ay.y*ax.z-ax.y*ay.z,ax.x*ay.z-ay.x*ax.z)/det,vec2(-1.6),vec2(1.6)):vec2(0.);}
 float solar38(vec4 a,vec4 b,vec3 px,vec3 py,vec3 qx,vec3 qy,DirectionalLightShadow A,DirectionalLightShadow B){
  vec3 p=a.xyz/a.w,q=b.xyz/b.w;float g=6.2831853*ign38(gl_FragCoord.xy);
  vec2 e=abs(p.xy-.5);float dentro=max(e.x,e.y);
  if(dentro<.49&&p.z<1.){
   p.z+=A.shadowBias;vec2 pl=plano38s(px,py),t=1./A.shadowMapSize;float pen=1.5;int total=4;
   #if MUESTRAS38 > 5
   if(sombra38.y<.24){ // vista próxima: penumbra según la distancia al objeto que tapa
    float d=0.,k=0.,busca=clamp(.55/sombra38.y,2.,11.)*penumbra38;
    for(int i=0;i<BLOQ38;i++){vec2 o=vogel38(i,float(BLOQ38),g)*busca*t;float z=unpackRGBAToDepth(textureLod(directionalShadowMap[0],p.xy+o,0.));if(z<p.z+min(0.,dot(o,pl))-.00004){d+=z;k+=1.;}}
    if(k>.5&&k<float(BLOQ38)-.5){pen=clamp((p.z-d/k)*sombra38.x*.015*penumbra38/sombra38.y,1.5,busca);total=MUESTRAS38;}
   }
   #endif
   return filtra38(cascada1_38,p,pl,t,pen,g,total);
  }
  vec2 f=abs(q.xy-.5);float d=max(f.x,f.y);if(d>=.495||q.z>=1.)return 1.;
  q.z+=B.shadowBias;return mix(filtra38(cascada2_38,q,plano38s(qx,qy),1./B.shadowMapSize,1.5,g,4),1.,smoothstep(.44,.495,d));}
 #endif
`
// Las coordenadas de sombra se calculan por píxel desde la posición del mundo: ocho interpolantes menos por vértice.
const VARIA=/varying vec4 vDirectionalShadowCoord\[ NUM_DIR_LIGHT_SHADOWS \];/
C.shadowmap_pars_vertex=C.shadowmap_pars_vertex.replace(VARIA,m=>'#ifndef GRAFICO38\n'+m+'\n#endif')
C.shadowmap_vertex=C.shadowmap_vertex.replace(/vDirectionalShadowCoord\[ i \] = [^;]+;/,m=>'#ifndef GRAFICO38\n'+m+'\n#endif')
C.shadowmap_pars_fragment=C.shadowmap_pars_fragment.replace(VARIA,m=>'#ifndef GRAFICO38\n'+m+'\n#else\nuniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];\n#endif').replace(/#endif\s*$/,'#endif\n'+SOMBRA)
C.lights_pars_begin=C.lights_pars_begin+'\n#ifdef GRAFICO38\n'+COMUN38+'\n#endif\n'
const ini=C.lights_fragment_begin.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'),fin=C.lights_fragment_begin.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )')
const original=C.lights_fragment_begin.slice(ini,fin)
C.lights_fragment_begin=C.lights_fragment_begin.slice(0,ini)+`
#ifdef GRAFICO38
 vec3 mundo38=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;
 vec3 normalM38=(vec4(geometryNormal,0.)*viewMatrix).xyz;
 float vis38f=visible38(mundo38,normalM38);
 float solar38f=1.;
 #if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
 {
  getDirectionalLightInfo(directionalLights[0],directLight);
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
   vec3 ns38=(vec4(nonPerturbedNormal,0.)*viewMatrix).xyz;
   vec4 sa38=directionalShadowMatrix[0]*vec4(mundo38+ns38*directionalLightShadows[0].shadowNormalBias,1.),sb38=directionalShadowMatrix[1]*vec4(mundo38+ns38*directionalLightShadows[1].shadowNormalBias,1.);
   vec3 ax38=dFdx(sa38.xyz),ay38=dFdy(sa38.xyz),bx38=dFdx(sb38.xyz),by38=dFdy(sb38.xyz);
   if(receiveShadow)solar38f=dot(geometryNormal,directLight.direction)<-.02?0.:solar38(sa38,sb38,ax38,ay38,bx38,by38,directionalLightShadows[0],directionalLightShadows[1]);
   if(pesoMovil38>.01&&receiveShadow){
    vec3 q=(matMovil38*vec4(mundo38+normalM38*.02,1.)).xyz;
    if(all(lessThan(abs(q.xy-.5),vec2(.49)))){
     float g=6.2831853*ign38(gl_FragCoord.xy+7.),s=0.;vec2 px=1./vec2(textureSize(sombraMovil38,0));
     for(int i=0;i<5;i++)s+=step(q.z-.0016,textureLod(sombraMovil38,q.xy+vogel38(i,5.,g)*1.5*px,0.).r);
     solar38f=min(solar38f,mix(1.,s*.2,pesoMovil38));
    }
   }
  #endif
  // Sombra de nube proyectada en la dirección del sol, a 900 m de altura
  float cubre=nubes38(mundo38.xz+solDir38.xz/max(.18,solDir38.y)*900.);
  directLight.color*=solar38f*mix(1.,.20,cubre*smoothstep(.02,.35,luz38.w)*(1.-smoothstep(.70,1.,luz38.w)));
  RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
  #if NUM_DIR_LIGHTS > 2
   for(int i=2;i<NUM_DIR_LIGHTS;i++){getDirectionalLightInfo(directionalLights[i],directLight);RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}
  #endif
 }
 #endif
 #if defined( RE_Direct ) && FAROLES38 > 0
 if(luz38.z>.004){
  // Faroles: cada celda de 8 m guarda los cuatro que la alcanzan. Luz real por píxel, con brillo en suelo mojado.
  vec4 cel=texelFetch(celdas38,ivec2(clamp((mundo38.xz+ORIGEN38)/8.,vec2(0.),vec2(159.))),0);
  for(int i=0;i<FAROLES38;i++){
   int f=int(cel[i]+.5)-1;if(f<0)break;
   vec4 A=texelFetch(lamparas38,ivec2(f,0),0),B=texelFetch(lamparas38,ivec2(f,1),0);
   vec3 L=A.xyz-mundo38;float d2=dot(L,L),alc=A.w*A.w;
   if(d2>alc)continue;
   float d=sqrt(d2);L/=d;float corte=1.-d2/alc;
   directLight.direction=normalize((viewMatrix*vec4(L,0.)).xyz);
   if(B.w>1.5)B.rgb*=smoothstep(8.3,9.2,luz38.y)*(1.-smoothstep(20.3,21.6,luz38.y));
   float haz=B.w>1.5?1.:B.w<0.?smoothstep(-.05,.55,-L.y):mix(.30,1.,smoothstep(-.15,.55,L.y));
   directLight.color=B.rgb*(corte*corte*haz*luz38.z/(d2+1.1));directLight.visible=true;
   RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
  }
 }
 #endif
#else
`+original+'\n#endif\n'+C.lights_fragment_begin.slice(fin)
// Piedra, revoco, teja o asfalto secos: el reflejo del cielo es tan ancho que coincide con su luz difusa. Se ahorra una lectura del mapa.
C.lights_fragment_maps=C.lights_fragment_maps.replace('radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );',m=>`
#if defined(GRAFICO38)&&defined(STANDARD)&&defined(ENVMAP_TYPE_CUBE_UV)
 if(material.roughness>.72)radiance+=iblIrradiance*RECIPROCAL_PI;else
#endif
 `+m)
// Oclusión del cielo por los edificios y rebote del suelo soleado sobre las fachadas en sombra
C.aomap_fragment=C.aomap_fragment+`
#ifdef GRAFICO38
 #ifndef AO38
 #define AO38 1.
 #endif
 {
  float ao38=AO38;
  float rebote=max(0.,solDir38.y)*(.25+.12*(1.-abs(normalM38.y)));
  #ifdef STANDARD
   vec3 dif38=material.diffuseColor*RECIPROCAL_PI;
   // 0.45, solo casco histórico y solo de día: en calle estrecha la luz rebota de fachada en fachada (serie de rebotes entre muros
   // claros, v/(1-r(1-v))). Sin ella las rúas quedaban casi negras a mediodía y viraban a naranja. Fuera del casco no cambia nada.
   float cas45=smoothstep(508.,524.,mundo38.z)*smoothstep(-345.,-325.,mundo38.x)*(1.-smoothstep(52.,68.,mundo38.x))*(1.-luz38.x)
    *(1.-smoothstep(14.,34.,cameraPosition.y-mundo38.y));   // solo a la altura de la calle: la vista de gestión conserva su luz
   float vis45=vis38f/(1.-.78*cas45*(1.-vis38f));
   // Fuera del casco valen los valores del 0.44 (.27); el rebote base ya subió allí de .20 a .25, y aquí se descuenta para no sumar dos veces
   reflectedLight.indirectDiffuse*=mix(mix(.27,.34,cas45),1.,vis45)*ao38;
   reflectedLight.indirectDiffuse+=dif38*solCol38*mix(vec3(.86,.83,.78),vec3(.84,.83,.80),cas45)*rebote*(1.+cas45)*(1.-vis38f)*mix(.35,1.,solar38f)*ao38;
   float oe38=clamp(vis38f*1.25+.8*max(0.,(vec4(reflect(-geometryViewDir,geometryNormal),0.)*viewMatrix).y)-.15,0.,1.);
   reflectedLight.indirectSpecular*=oe38*mix(1.,ao38,.8);
  #else
   // Materiales sencillos (personas, mobiliario): la misma luz de cielo y rebote, sin mapa de entorno
   vec3 cie38=mix(horizonte38*.42+solCol38*max(0.,solDir38.y)*.05,mix(horizonte38,cenit38,.45),.5+.5*normalM38.y);
   reflectedLight.indirectDiffuse=(reflectedLight.indirectDiffuse+diffuseColor.rgb*cie38*1.45)*mix(.25,1.,vis38f/(1.-.78*smoothstep(508.,524.,mundo38.z)*smoothstep(-345.,-325.,mundo38.x)*(1.-smoothstep(52.,68.,mundo38.x))*(1.-luz38.x)*(1.-vis38f)));
  #endif
 }
#endif
`
C.fog_fragment=`
#if defined(USE_FOG)&&defined(GRAFICO38)
 {
  vec3 pm=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;
  vec3 rd=isOrthographic?-vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]):normalize(pm-cameraPosition);
  float d=max(0.,vFogDepth-bruma38.w),alt=max(0.,pm.y-bruma38.z);
  float f=1.-exp(-bruma38.x*d*exp(-alt*bruma38.y));
  float s=pow(max(0.,dot(rd,solDir38)),6.);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(horizonte38,halo38,s*.6),clamp(f,0.,.985));
 }
#else
`+C.fog_fragment+'\n#endif\n'
U.sombra38={value:new T.Vector4(270,.05,.2,1)}
export const calidadLuz={faroles:3,muestras:10}
// Añade la iluminación común a un material estándar que ya existe (capilla, vehículos, personas, mobiliario).
export function equipar(m){
 if(!m||m.userData.g38||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial))return m
 m.userData.g38=true
 m.defines={...m.defines,GRAFICO38:'',FAROLES38:Math.min(2,calidadLuz.faroles),MUESTRAS38:Math.min(8,calidadLuz.muestras)}
 const prev=m.onBeforeCompile,clave=m.customProgramCacheKey
 m.onBeforeCompile=(s,r)=>{prev?.call(m,s,r);repartir(s)}
 m.customProgramCacheKey=()=>(clave?clave.call(m):'')+'|g38'
 m.needsUpdate=true
 return m
}
// Las manchas de sombra pintadas en planos sin luz dejan de hacer falta con sombra real y oclusión;
// en el perfil Bajo se conservan, pero en negro, para que no brillen de noche.
export const pintadas=new Set()
export function equiparEscena(raiz){raiz.traverse(o=>{for(const m of [].concat(o.material??[])){
 equipar(m)
 if(m.isMeshBasicMaterial&&m.transparent&&!m.userData.pintada&&(m.map&&!m.depthWrite||o.name==='Contacto')){m.userData.pintada=true;m.color.set(0);m.userData.opacidad=m.opacity;pintadas.add(m)}
}})}
