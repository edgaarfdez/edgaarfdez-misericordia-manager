// Rótulos de los comercios documentados en OpenStreetMap (© colaboradores de OpenStreetMap, ODbL).
// Una sola malla y una sola textura para toda la villa. Letra genérica: no se reproducen logotipos ni marcas gráficas.
import * as T from 'three'
import originales from './comercios39.json' with {type:'json'}
import {locales} from './mundo393/lugares.mjs'
const comercios=originales.map((c,i)=>[locales[i].nombre,...c.slice(1)])
import letreros40 from './real/letreros40.json'   // rótulos genéricos de estación y supermercado: [fondo, tinta, letra] en la última columna
import {U} from './grafico/comun.js'
const COL=4,ALTO=48,ANCHO=512,TINTAS=[['#23282b','#f1ece0'],['#efe9da','#3a2f28'],['#4a1f24','#f0dfc0'],['#1f3a35','#ece6d4'],['#6b4a30','#f5ead2'],['#2a3550','#eef0ee'],['#dcd6c6','#22384a']]
const LETRA=['600 30px Georgia,serif','700 28px Arial,sans-serif','italic 600 31px Georgia,serif','600 28px "Trebuchet MS",sans-serif']
// 0.41: las cadenas y marcas comerciales pasan a un rótulo genérico según su actividad. comercios39.json conserva el dato de OSM sin tocar.
const CADENAS={BBVA:'Banco','Banco Santander':'Banco',Abanca:'Banco','Banco Sabadell':'Banco',Dia:'Supermercado',Minymas:'Supermercado',Mango:'Moda',Esprit:'Moda',Inside:'Moda',R:'Telefonía',Movistar:'Telefonía',holaMOBI:'Telefonía','Adeslas SegurCaixa':'Seguros',Generali:'Seguros',Luckia:'Salón de juego',Hotpoint:'Complementos','Oro Express':'Compro oro',Yoiglo:'Heladería',Depidel:'Estética',Enervi:'Energía'}
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
export function rotulos(){
 if(typeof document==='undefined')return null
 const lista=[...comercios,...letreros40].filter(c=>c[9]>.18&&c[8]>1),filas=Math.ceil(lista.length/COL),c=document.createElement('canvas')
 c.width=COL*ANCHO;c.height=T.MathUtils.ceilPowerOfTwo(filas*ALTO)
 const g=c.getContext('2d'),pos=[],uv=[],nor=[]
 lista.forEach(([dato,,id,x,y,z,nx,nz,w,alto,,,propio],i)=>{
  const nombre=CADENAS[dato]??dato,h=hash(dato),[fondo,tinta]=propio??TINTAS[h%TINTAS.length],u=i%COL*ANCHO,v=Math.floor(i/COL)*ALTO
  g.fillStyle=fondo;g.fillRect(u,v,ANCHO,ALTO)
  g.strokeStyle=tinta;g.globalAlpha=.35;if(!propio)g.strokeRect(u+4.5,v+4.5,ANCHO-9,ALTO-9);g.globalAlpha=1
  g.font=LETRA[propio?.[2]??(h>>>4)%LETRA.length];g.fillStyle=tinta;g.textAlign='center';g.textBaseline='middle'
  const H=propio?alto:Math.min(.44,alto),W=propio?w:Math.min(w-.05,H*ANCHO/ALTO),escala=(ANCHO/ALTO)/(W/H)        // el texto no se deforma al estrechar el rótulo
  g.save();g.translate(u+ANCHO/2,v+ALTO/2+1);g.scale(escala,1);g.fillText(nombre,0,0,(ANCHO-26)/escala);g.restore()
  const tx=-nz,tz=nx,P=(a,yy,d)=>[x+tx*a+nx*d,y+yy,z+tz*a+nz*d],a=-W/2,b=W/2,D=.07
  const cara=(A,B,C,E,n,q)=>{pos.push(...A,...B,...C,...A,...C,...E);for(let k=0;k<6;k++)nor.push(...n);uv.push(q[0],q[1],q[2],q[1],q[2],q[3],q[0],q[1],q[2],q[3],q[0],q[3])}
  const U0=u/c.width,U1=(u+ANCHO)/c.width,V0=1-(v+ALTO)/c.height,V1=1-v/c.height,m=.5/c.width,liso=[U0+m,V1-1.5/c.height,U0+2*m,V1-1/c.height]
  // Vista desde la calle, la izquierda del rótulo queda en el sentido +t
  cara(P(b,0,D),P(a,0,D),P(a,H,D),P(b,H,D),[nx,0,nz],[U0,V0,U1,V1])
  cara(P(b,H,D),P(a,H,D),P(a,H,-.03),P(b,H,-.03),[0,1,0],liso);cara(P(a,0,D),P(b,0,D),P(b,0,-.03),P(a,0,-.03),[0,-1,0],liso)
  cara(P(a,0,D),P(a,0,-.03),P(a,H,-.03),P(a,H,D),[-tx,0,-tz],liso);cara(P(b,0,-.03),P(b,0,D),P(b,H,D),P(b,H,-.03),[tx,0,tz],liso)
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 const mat=new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:0,roughness:.55,side:T.DoubleSide}),m=new T.Mesh(geo,mat)
 m.name='Rotulos_comerciales';m.userData.altimetria=true;m.castShadow=false;m.receiveShadow=true
 // De noche se ilumina con el mismo reloj que los escaparates
 m.onBeforeRender=()=>{const [n,h]=[U.luz38.value.x,U.luz38.value.y];mat.emissiveIntensity=n>.05&&(h>17||h<.5)?.55*n:0}
 return m
}
