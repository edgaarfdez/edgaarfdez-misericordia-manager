// Cada lote urbano conserva un único material. En dos bytes por vértice
// guardamos acabado, esquina de vano y turno. No se toca el color de exportación.
import * as T from 'three'
const clave=(r,g,b)=>Math.round(r*1023)*1048576+Math.round(g*1023)*1024+Math.round(b*1023)
const catalogo=new Map()
function registrar(tipo,lista){
 for(const hex of lista){
  const c=new T.Color(hex)
  catalogo.set(clave(c.r,c.g,c.b),tipo)
 }
}
// Paletas de centro15, tramos, norte22, este27, lodeiro28, marina14,
// siete, barrio y urban. Se excluyen intencionadamente los vidrios de templos.
registrar(1,[
 0x35444a,0x456175,0x50687a,0x475159,0x35434d,0x69808a,0x536670,0x283544,
 0x465b62,0x3e5361,0x33404a,0x53636b,0x435969,0x6a7981,0x426073,0x829398,
 0x384551,0x5d727e,0x657785,0x65818b,0x475865,0x82959a,0x344653,0x4c6069,
 0x40515f,0x556b77,0x384653,0x596875,0x455662,0x647883,0x52636c,0x47535d,
 0x526879,0x344651,0x45535d,0x444d4c,0x546974
])
registrar(2,[0x40525b,0x344954,0x303a3e])
registrar(3,[0xffefbf,0xffefc9,0xffedc4,0xffe6bc,0xfff3c4,0xffe3a6])
registrar(4,[0x476547,0x547743,0x659050,0x749451,0x344a30,0x4c643c,0x647747,0x354f35,0x41633b,0x567947,0x71914f])
registrar(5,[0x4d515b,0x646570,0x585664,0x494954,0x4c535e,0x59616a,0x535a61,0x434a52,0x505664,0x555b69,0x5a606e,0x535964,0x666970,0x596171,0x555962,0x64666c,0x595d62,0x636469,0x46505a,0x454954,0x4d515c,0x555964])
registrar(6,[0x96643e,0x855634,0xa9744d,0x906044,0x714438,0x754836,0x674139,0x67432a,0x80533b,0x5b453a])
registrar(7,[0x32363c,0x424844,0x343e45,0x33403e,0x454947,0x46525b,0x353b40,0x2c3135,0x24282b])
registrar(8,[0x765741,0x695949,0x665541]) // Troncos y postes. Solo proyectan oclusión.

// Atlas de influencia de las lámparas y del contacto con el suelo. 2 MiB,
// actualización al generar nuevas piezas, nunca por fotograma. La proyección
// es horizontal, no pretende resolver sombras físicas de objetos móviles.
let atlas
function texturaLuz(){
 if(!atlas){
  atlas=new T.DataTexture(new Uint8Array(1024*1024*2),1024,1024,T.RGFormat)
  atlas.magFilter=atlas.minFilter=T.LinearFilter
  atlas.needsUpdate=true
 }
 return atlas
}
function proyectar(x,z,luz){
 const t=texturaLuz(),a=t.image.data,r=luz?7.2:1.55
 const u=(x+640)*.8-.5,v=(z+240)*.8-.5
 let nuevo=false
 for(let y=Math.max(0,Math.ceil(v-r));y<=Math.min(v+r,1023);y++)
  for(let i=Math.max(0,Math.ceil(u-r));i<=Math.min(u+r,1023);i++){
   const k=2*(y*1024+i)+(luz?0:1)
   const f=1-((u-i)**2+(v-y)**2)/(r*r)
   if(f<=0)continue
   const c=Math.round(255*f*f/(luz?1+2.4*(1-f):1))
   if(c>a[k]){a[k]=c;nuevo=true}
  }
 if(nuevo)t.needsUpdate=true
}
// 0.38: posición de cada luminaria dibujada en el territorio, para iluminar de verdad fachadas y suelo.
export const farolas38=new Map()
farolas38.version=0
export function registrarFarola(x,y,z){
 const k=Math.round(x*1.2)+','+Math.round(z*1.2),f=farolas38.get(k)
 if(f){f.y=Math.max(f.y,y);return}
 farolas38.set(k,{x,y,z});farolas38.version++
}
// Escaparates: un punto de luz por local, encendido solo en horario comercial.
export const escaparates38=new Map()
escaparates38.version=0
export function registrarEscaparate(x,y,z,nx,nz){
 const k=Math.round(x/3.5)+','+Math.round(z/3.5)
 if(!escaparates38.has(k)){escaparates38.set(k,{x,y,z,nx,nz});escaparates38.version++}
}
export function superficieLote(g){
 const {position,normal,color}=g.attributes
 const p=position.array,c=color.array,n=normal.array
 const datos=new Uint8Array(2*position.count)
 for(let i=0,k=0;i<p.length;i+=9,k+=6){
  let tipo=catalogo.get(clave(c[i],c[i+1],c[i+2]))||0
  if(!tipo)continue
  if(tipo<=3||tipo===8){
   if(Math.abs(n[i+1])>.07)continue
   const y0=Math.min(p[i+1],p[i+4],p[i+7]),y1=Math.max(p[i+1],p[i+4],p[i+7])
   const x0=Math.min(p[i],p[i+3],p[i+6]),x1=Math.max(p[i],p[i+3],p[i+6])
   const z0=Math.min(p[i+2],p[i+5],p[i+8]),z1=Math.max(p[i+2],p[i+5],p[i+8])
   const x=(x0+x1)/2,z=(z0+z1)/2,h=y1-y0
   if(tipo===3||tipo===8){
    if(tipo===3||h>1.8)proyectar(x,z,tipo===3)
    if(tipo===3&&h>.12&&h<1.4)registrarFarola(x,(y0+y1)/2,z)
    if(tipo===8)continue
   }else{
    const w2=(x1-x0)**2+(z1-z0)**2
    // Barandillas y barrotes comparten paleta con varios ventanales.
    if(h<.62||h>3.9||w2<.12||w2>180)continue
    if(h>2.42&&w2>1.9)tipo=2
    const eje=(x1-x0>z1-z0)?0:2,centro=eje?z:x
    const turno=(Math.imul(Math.round(x*13),137)^Math.imul(Math.round(z*13),83)^Math.imul(Math.round(y0*13),47))&255
    for(let j=0;j<3;j++){
     datos[k+2*j]=4*tipo+(p[i+3*j+eje]>centro?1:0)+(p[i+3*j+1]>y0+h*.5?2:0)
     datos[k+2*j+1]=turno
    }
    continue
   }
  }
  datos[k]=datos[k+2]=datos[k+4]=4*tipo
 }
 g.setAttribute('acabado35',new T.BufferAttribute(datos,2))
}

// Textura propia, repetible, con canales independientes para árido,
// charcos, juntas de cubierta y veta. Los mipmaps evitan moiré al alejarse.
let atlasDetalle
function detalle(){
 if(atlasDetalle)return atlasDetalle
 const n=256,a=new Uint8Array(n*n*4)
 let semilla=8422
 const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=(y*n+x)*4,u=x*Math.PI/128,v=y*Math.PI/128
  a[i]=48+azar()*160
  a[i+1]=128+44*Math.sin(2*u+Math.sin(3*v))+32*Math.sin(2*v+Math.sin(u*3))+24*Math.sin(5*u-v*4)+13*Math.cos(9*v+8*u)+7*Math.sin(14*v+11*u)
  a[i+2]=(y%16===0||(x+16*((y>>4)%2))%32===0)?47:y%16===1?184:128+azar()*16
  a[i+3]=128+63*Math.sin(v*17+2*Math.cos(u*2)+Math.sin(7*v+u))+45*azar()
 }
 atlasDetalle=new T.DataTexture(a,n,n)
 atlasDetalle.wrapS=atlasDetalle.wrapT=T.RepeatWrapping
 atlasDetalle.magFilter=T.LinearFilter
 atlasDetalle.minFilter=T.LinearMipmapLinearFilter
 atlasDetalle.generateMipmaps=true
 atlasDetalle.needsUpdate=true
 return atlasDetalle
}

// Actividad simulada en el entorno de los destinos. No equivale al
// domicilio real de un ciudadano. Dos canales, 10 m por celda, sin lecturas
// del mapa gráfico para mantener la independencia de la cámara.
let actividad,ultimoMinuto,ultimaPoblacion
const ocupacion=new Uint8Array(128*128*2)
function texturaActividad(){
 if(!actividad){
  actividad=new T.DataTexture(new Uint8Array(ocupacion.length),128,128,T.RGFormat)
  actividad.magFilter=actividad.minFilter=T.LinearFilter
  actividad.needsUpdate=true
 }
 return actividad
}
export function actividad35(vecinos,min){
 const t=texturaActividad(),paso=Math.floor(min)
 if(vecinos===ultimaPoblacion&&paso===ultimoMinuto)return
 ultimaPoblacion=vecinos;ultimoMinuto=paso
 ocupacion.fill(0)
 for(const n of vecinos??[]){
  const hogar=n.dentro==='casa'
  if(!hogar&&n.dentro!=='compra'&&n.dentro!=='mercado')continue
  const p=n.a.punto
  const i=Math.floor((p.x+640)*.1),j=Math.floor((p.z+240)*.1)
  if(i<0||j<0||i>127||j>127)continue
  const indice=(j*128+i)*2+(hogar?0:1)
  ocupacion[indice]=Math.min(255,ocupacion[indice]+162)
 }
 const prev=t.image.data
 for(let i=0;i<prev.length;i++)if(prev[i]!==ocupacion[i]){
  prev.set(ocupacion);t.needsUpdate=true
  break
 }
}

// Presencia por barrio compartida con los vanos del motor 0.38
const uActividad={value:null}
export const ocupacion38=()=>{uActividad.value=texturaActividad();return uActividad}
export const simple35={value:0}
export const entorno35={value:new T.Vector4(12,1,1,1)}
export const estacion35={value:new T.Vector3(1,1,1)}
const comun=`
 varying vec3 lugar35, normal35;
 varying vec4 tipo35;
 uniform vec4 meteo34, entorno35;
 uniform vec3 estacion35;
 uniform float simple35;
`
export function acabados35(shader,meteo){
 Object.assign(shader.uniforms,{meteo34:meteo,simple35,entorno35,estacion35,actividad35:{value:texturaActividad()},suelo35:{value:texturaLuz()},detalle35:{value:detalle()}})
 shader.vertexShader=comun+'attribute vec2 acabado35;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  lugar35=position;normal35=normal;
  tipo35=vec4(floor(acabado35.x*.25),acabado35.y/255.,mod(acabado35.x,2.),mod(floor(acabado35.x*.5),2.));
  if(tipo35.x==4.){
   float ola=meteo34.w*1.72+position.x*.45+position.z*.24;
   transformed.x+=.069*entorno35.y*meteo34.z*(sin(ola)+.22*sin(ola*2.7+position.y));
  }`)
 shader.fragmentShader=comun+'uniform sampler2D suelo35, detalle35, actividad35;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 {
  float tipo=floor(tipo35.x+.5),noche=meteo34.y,lluvia=meteo34.x;
  float zona=sin(lugar35.x*.073+lugar35.z*.045);
  float umbral=.34+.085*zona-.08*lluvia;
  float red=smoothstep(umbral,umbral+.27,noche);
  vec3 sodio=mix(vec3(1.,.52,.19),vec3(1.,.81,.55),.5+.45*zona);
  // En vista amplia y calidad baja solo se conservan iluminación, color estacional y humedad.
  if(simple35>.5){
   float turno=tipo35.y, hora=entorno35.x;
   float luz=tipo==3.?1.6:tipo==1.?step(.33,turno)*step(5.5+3.2*turno,hora)*step(hora,21.4+3.8*turno)*.65:
     tipo==2.?step(8.1+1.6*turno,hora)*step(hora,20.+turno*2.)*.93:0.;
   outgoingLight+=sodio*luz*(tipo==3.?red:noche);
   if(tipo==4.)outgoingLight*=mix(vec3(1.),estacion35,entorno35.y);
   outgoingLight*=1.-.2*lluvia*abs(normal35.y);
  }else{
  vec3 N=abs(normal35);
  vec2 uv=N.y>.6?lugar35.xz:vec2(N.x>N.z?lugar35.z:lugar35.x,lugar35.y);
  vec4 tejido=texture2D(detalle35,uv*.27);
  float grano=tejido.r-.5;
  vec3 vista=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
  float fresnel=1.-min(1.,abs(dot(normal35,vista)));
  vec3 cielo=mix(vec3(.43,.64,.85),vec3(.04,.08,.2),noche);
  if(tipo==1.||tipo==2.){
   float turno=tipo35.y, hora=entorno35.x;
   float fin=21.1+4.35*turno;
   float ocupado=smoothstep(5.5+3.2*turno,6.+3.2*turno,hora)*(1.-smoothstep(fin,fin+.25,hora));
   ocupado+=1.-smoothstep(fin,fin+.25,hora+24.);
   float tienda=smoothstep(8.1+1.6*turno,8.35+1.6*turno,hora)*(1.-smoothstep(20.+turno*2.,20.3+turno*2.,hora));
   vec2 barrio=texture2D(actividad35,(lugar35.xz+vec2(640.,240.))/1280.).rg;
   // El regreso aumenta la luz de los vanos de la zona aún despiertos.
   // Los clientes pueden prolongar el alumbrado antes de bajar la persiana.
   float paso=smoothstep(.04,.44,barrio.r);
   float clientes=smoothstep(.04,.44,barrio.g);
   tienda=max(tienda,clientes);
   float luz=tipo==2.?tienda*(.15+.85*noche+.24*clientes):
     ocupado*noche*mix(step(.42,turno)*.69,.55+.54*turno,paso);
   float u=tipo35.z,v=tipo35.w;
   float borde=smoothstep(0.,.09,min(min(u,1.-u),min(v,1.-v)));
   vec3 reflejo=cielo*(.35+.5*v+.15*tejido.g);
   outgoingLight=mix(outgoingLight,reflejo,(.15+.53*fresnel*fresnel)*entorno35.z);
   vec3 lampara=mix(vec3(.94,.47,.16),vec3(.74,.67,.5),fract(turno*13.));
   outgoingLight+=lampara*luz*(.38+.47*v)*(.65+.35*borde);
   // Persianas sobre huecos, nunca sobre los marcos. Horarios simulados.
   float cierre=tipo==2.?1.-tienda:(1.-ocupado)*step(.39,turno);
   float persiana=smoothstep(.988,1.008,v+cierre);
   float lama=1.+.11*cos(v*118.)*entorno35.w;
   outgoingLight=mix(outgoingLight,vec3(.35,.34,.31)*lama*(1.-noche*.8),persiana);
   outgoingLight*=.73+.27*borde;
  }else if(tipo==3.){
   outgoingLight+=sodio*red*2.35;
  }else if(tipo==4.){
   outgoingLight*=mix(vec3(1.),estacion35,entorno35.y)*(1.+.16*grano-.11*lluvia);
  }else if(tipo==5.){
   outgoingLight*=(.26+1.41*tejido.b)*(1.-.26*lluvia);
   outgoingLight+=cielo*.17*lluvia*fresnel*entorno35.z;
  }else if(tipo==6.){
   outgoingLight*=.78+.38*tejido.a;
  }else if(tipo==7.){
   outgoingLight+=cielo*(.025+.19*fresnel*fresnel)*entorno35.z;
  }else if(N.y>.91){
   vec3 base=diffuseColor.rgb;
   float neutro=1.-smoothstep(.09,.23,max(abs(base.r-base.g),abs(base.g-base.b)));
   vec2 suelo=texture2D(suelo35,(lugar35.xz+vec2(640.,240.))/1280.).rg;
   float charco=0.;
   if(lluvia>.01){
    float desnivel=texture2D(detalle35,lugar35.xz*.096).g;
    charco=lluvia*neutro*smoothstep(.82-lluvia*.25,.93-lluvia*.25,desnivel+.13*grano);
   }
   outgoingLight*=(1.+grano*.29-.22*lluvia*neutro)*(1.-.43*suelo.g);
   outgoingLight=mix(outgoingLight,cielo,(.21+.53*fresnel)*charco*entorno35.z);
   outgoingLight+=sodio*suelo.r*red*(.39+charco*entorno35.z*.78);
  }else{
   if(noche>.18&&abs(N.y)<.45){
     float rebote=texture2D(suelo35,(lugar35.xz+vec2(640.,240.))/1280.).r;
     outgoingLight+=sodio*rebote*red*diffuseColor.rgb*.34;
   }
   outgoingLight*=1.+.13*grano+.048*(tejido.g-.5);
  }
  }
 }
 #include <opaque_fragment>`)
}
