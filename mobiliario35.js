import {accesos} from './vecinos35.mjs'
import {portalon} from './capilla45/estado45.mjs'
// Posición contrastada contra las caras del propio modelo, usando sus marcos
// de fachadas y la cota final muestreada en cada acceso. Los muebles son de
// simulación, no un levantamiento de la posición del mobiliario municipal.
const marcos=[
 [0,.686,3.04],[0,.686,3.04],[Math.PI+.15,.954,3.02],[Math.PI+.23,.92,2.68],
 [Math.PI+1.105,.699,3.26],[Math.PI-.47,.982,3.26]
]
const puertas=accesos.map(([tipo,x,z,fin,ys,xf=x],i)=>({
 puerta35:tipo,x:xf,y:ys.at(-1),z:fin,marco:marcos[i]
}))
const lados=[-1,1]
const metal=0x323836,madera=0x966340,laton=0xd6ac60
function abrir({situar,poner},p,valor,detalle){
 const {x,y,z,puerta35:tipo,marco:[giro,w,h]}=p
 const f=Math.min(1,Math.max(0,valor||0)),ang=1.38*f*f*(3-2*f)
 const mercado=tipo==='mercado',cap=tipo==='cap'
 if(cap){portalon.vecinos[x<0?0:1]=f;return}   // 0.45: la capilla mueve sus postigos reales (capilla45), sin hojas superpuestas
 // El espesor oscuro representa la transición al interior lógico. En fachada
 // las hojas reproducen la disposición de cuarterones y tachuelas de model.js.
 situar(p,x,y,z,giro)
 poner('caja',0x191618,0,h*.5,0,w*2,h,.042)
 for(const l of lados){
  situar(p,x+Math.cos(giro)*l*w+Math.sin(giro)*.061,y,z-Math.sin(giro)*l*w+Math.cos(giro)*.061,giro+l*ang)
  poner('caja',mercado?0x4d372e:cap?0x5a5145:0x5a3424,-l*w*.50,h*.5,0,w*.991,h,.071)
  if(!detalle)continue
  if(cap){
   for(const alto of [.587,1.52,2.42]){
    poner('caja',0x665c4e,-l*.347,alto,.061,.596,.805,.066)
    poner('caja',0x4a4238,-l*.347,alto,.106,.477,.69,.031)
   }
   for(const u of [.146,.547])for(const alto of [.30,.87,1.25,1.79,2.15,2.7])
    poner('ovo',0xa18356,-l*u,alto,.13,.04,.04,.04)
  }else if(mercado){
   for(const u of [.04,w-.04])poner('caja',0x736c60,-l*u,h*.5,.052,.082,h,.06)
  }else{
   for(let k=1;k<5;k++)poner('caja',0x3e1d17,-l*w*k/5,h*.5,.039,.019,h,.013)
  }
  poner('ovo',laton,-l*(w-.129),1.275,.153,.104,.104,.092)
 }
}
function banco({situar,poner},a,b,detalle){
 const x=(a.x+b.x)*.5,y=(a.y+b.y)*.5,z=(a.z+b.z)*.5
 situar(undefined,x,y,z,a.giro)
 for(const l of lados){
  poner('caja',metal,l*.563,.22,0,.088,.455,.393)
  poner('caja',metal,l*.558,.615,-.213,.072,.605,.057,-.159)
 }
 if(detalle){
  for(let k=0;k<4;k++)poner('caja',madera,0,.427,.167-.113*k,1.59,.05,.101)
  for(let k=0;k<3;k++)poner('caja',madera,0,.637+.124*k,-.186-.019*k,1.59,.112,.049,-.159)
 }else{
  poner('caja',madera,0,.427,0,1.59,.05,.438)
  poner('caja',madera,0,.764,-.2,1.59,.322,.049,-.159)
 }
}
function terraza({situar,poner},a,b,detalle){
 const x=(a.x+b.x)*.5,y=(a.y+b.y)*.5,z=(a.z+b.z)*.5
 situar(undefined,x,y,z,a.giro)
 poner('tubo',metal,0,.365,0,.094,.72,.094)
 poner('tubo',metal,0,.021,0,.412,.048,.412)
 poner('tubo',0xdbbe91,0,.741,0,.754,.06,.754)
 for(const q of [a,b]){
  situar(undefined,q.x,q.y,q.z,q.giro)
  poner('caja',0x6a3930,0,.421,0,.478,.064,.438)
  poner('caja',0x6a3930,0,.727,-.224,.486,.227,.047,-.098)
  for(const l of lados){
   poner('caja',metal,.19*l,.418,-.182,.034,.836,.034,-.087)
   poner('caja',metal,.19*l,.204,.174,.034,.41,.034)
  }
  if(detalle&&q.ocupante!=null){
   poner('tubo',0xe8ddcd,.114,.781,.532,.155,.017,.155)
   poner('tubo',0xf3ebdf,.114,.835,.532,.085,.098,.085)
   poner('tubo',0x462e23,.114,.884,.532,.067,.004,.067)
  }
 }
}
export function equipamiento35(api,asientos=[],aperturas=[],visible,detalle){
 for(let i=0;i<puertas.length;i++){
  const p=puertas[i]
  if(visible(p,4))abrir(api,p,aperturas[i],detalle)
 }
 for(let i=0;i<asientos.length;i+=2){
  const a=asientos[i],b=asientos[i+1]
  if(!b||a.mesa!==b.mesa||!visible(a,3))continue
  if(a.tipo==='banco')banco(api,a,b,detalle)
  else terraza(api,a,b,detalle)
 }
}
