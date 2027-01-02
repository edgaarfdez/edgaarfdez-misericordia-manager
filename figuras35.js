import {enlace43} from './vehiculos43/enlace.js'
import {enlace46} from './acciones46/enlace46.js'
import {enlace41} from './mise41/enlace.js'
const jinete48=(id,bici)=>{const n={id:70500+id,nombre:'Conductor',edad:22+id*7%40,ocupacion:'',__t41:'hombre'};Object.defineProperty(n,'dentro',{value:null});return n}
// Posturas orientadas a +Z. Un paso integra velocidad, longitud de pierna y
// cadencia. La posición, el destino y el contacto social proceden de la IA.
const pi=Math.PI,sin=Math.sin,cos=Math.cos
const pieles=[0xc68a6b,0xf0c7a4,0xa96e52,0xd1936a,0xe5b795,0x87523b,0xdba382]
const cabellos=[0x302423,0x533529,0x241e1b,0x955537,0x342820,0xbc8a50]
const abrigos=[0x274978,0x98304b,0xe2a348,0xa7bab2,0x246764,0x533d65,0x8cabc8,0xb25637,0xede1d5,0x345268,0x20839b,0x765573,0xbe6d78,0x4c6e4b,0x3f433d,0x665342,0x36435c]
const vaqueros=[0x263954,0x41404a,0x736558,0x505c66,0x3a4948,0x2d232b,0x456080]
const marfil=0xf5ebdf,carbon=0x1d2128,laton=0xd6ac60
const dos=[-1,1]
const clamp=x=>Math.min(1,Math.max(0,x))
function semilla(n){
 if(Number.isFinite(n))return n
 let v=1
 for(const c of String(n))v=(v*31+c.charCodeAt(0))%99173
 return v
}
export function personaje35({situar,poner,unir},n,p,j,dt,reloj,lod,anim){
 const i=semilla(n.id??n.aspecto),juvenil=n.edad<18,peque=n.edad<13,mayor=n.edad>=65
 const talla=peque?Math.max(.57,.49+n.edad*.027):juvenil?.88:mayor?.932:.998
 const estatura=talla*(.944+.016*(i%7)),ancho=(.86+.044*(i%8))*(peque?talla+.13:talla)
 const tez=pieles[(i*5)%pieles.length],pelo=mayor?(i%2?0xb7b2ac:0x81766b):cabellos[i%6]
 const correr=n.corre||(n.v>2.1&&!n.sentado),visita=/entrada|salida|acceso/i.test(n.estado)
 const abrigo=abrigos[(i*3+(n.aspecto||0))%abrigos.length],pantalon=vaqueros[(i*4)%7]
 const suela=correr||juvenil||i%4===0?marfil:i%2?0x44332e:carbon
 const hablar=!!n.social&&n.habla!==false,mesa=!!(n.sentado||n.banco36),rapidez=Math.max(0,n.v||0)
 const giro=n.giro||0
 // Tras salir del campo visual no se interpola desde la pose obsoleta.
 const nuevo=anim.t==null||Math.abs(reloj-anim.t)>dt+.25
 anim.t=reloj
 const k=nuevo?1:1-Math.exp(-11*dt),k2=nuevo?1:1-Math.exp(-5*dt)
 anim.sentado=(anim.sentado||0)+(Number(mesa)-(anim.sentado||0))*k2
 anim.social=(anim.social||0)+(Number(hablar)-(anim.social||0))*k2
 anim.peso=(anim.peso||0)+(clamp(rapidez/.75)-(anim.peso||0))*k
 const diff=giro-(anim.a||0)
 anim.a=nuevo?giro:anim.a+Math.atan2(sin(diff),cos(diff))*k
 const sent=anim.sentado,gesto=anim.social
 // La distancia real evita que los pasos continúen al ceder o frenar.
 const avanceReal=nuevo?rapidez*dt:Math.min(Math.hypot(p.x-anim.x,p.z-anim.z),dt*3.6)
 const desnivel=nuevo?0:Math.min(.18,Math.max(-.18,p.y-anim.y))
 const peldaño=Math.min(1,Math.abs(desnivel)/(avanceReal+.001)*2.1)
 anim.x=p.x;anim.y=p.y;anim.z=p.z
 anim.escalera=(anim.escalera||0)+(peldaño-(anim.escalera||0))*k
 anim.puerta=(anim.puerta||0)+(Number(visita)-(anim.puerta||0))*k2
 const paso=anim.paso=((anim.paso??i)+avanceReal*(correr?4.1:4.85)/estatura)%(2*pi)
 const fase=reloj*1.72+i*3.1,peso=anim.peso*(1-sent)
 const cadera=.901+(0.52/estatura-.901)*sent+.008*sin(fase)+peso*(correr?.089:.043)*sin(paso)**2
 const hombro=cadera+.46,inclinacion=.025+Number(mayor)*.055+Number(correr)*.136*peso+.049*sent
 const avance=inclinacion*.48,cuello=hombro+.103,cabeza=cuello+.18
 situar(n,p.x,p.y+.015,p.z,anim.a,0,0,ancho,estatura,talla)
 if(lod===2){
  poner('caja',abrigo,0,cadera+.28,0,.49,.68,.295)
  poner('caja',pantalon,0,cadera*.5,0,.30,cadera,.2)
  poner('caja',pelo,0,cabeza,0,.26,.26,.25)
  return
 }
 const paraguas=j.lluvia>.15&&!correr&&i%4!==0&&!mesa&&!visita
 poner('sombra',0,0,.016,.045,.69,1,.44)
 poner('torso',abrigo,0,cadera+.239,avance*.46,.436,.69,.309,inclinacion,.069*sin(paso)*peso)
 const ampliacion=peque?1.19:1,girar=sin(fase*.68)*.16*(1-peso)
 poner('cabeza',tez,0,cabeza,avance+.025,.203*ampliacion,.255*ampliacion,.222*ampliacion,.027*sin(fase*2)*gesto,girar)
 poner('ovo',pelo,0,cabeza+.085*ampliacion,avance+.008,.221*ampliacion,.158*ampliacion,.269*ampliacion,-.11)
 if(!lod){
  poner('tubo',tez,0,cuello,avance,.125,.203,.13)
  poner('ovo',pelo,0,cabeza+.015,avance-.052,.21,.206,.11)
  if(i%4===1)poner('ovo',pelo,0,cabeza-.09,avance-.077,.217,.34,.12,.17)
  else if(i%5===1)poner('ovo',pelo,-.005,cabeza+.095,avance-.106,.114,.133,.107)
  if(correr||juvenil&&i%3===0){
   poner('ovo',pantalon,0,cabeza+.12,avance+.013,.245,.144,.265)
   poner('ovo',pantalon,0,cabeza+.085,avance+.127,.227,.029,.177)
  }
  for(const l of dos){
   poner('ovo',tez,l*.099*ampliacion,cabeza-.023,avance+.027,.033,.059,.047)
   const x=(l*.04+.11*girar)*ampliacion
   poner('ovo',carbon,x,cabeza-.002,avance+.027+.106*ampliacion-l*girar*.04,.021,.015,.022)
   poner('caja',pelo,x,cabeza+.018,avance+.025+.107*ampliacion-l*girar*.04,.041,.009,.012,0,girar+l*.25,-.11*l)
  }
  poner('ovo',tez,.126*girar,cabeza-.025,avance+.027+.116*ampliacion,.033,.04,.038)
  poner('ovo',0x945a50,.113*girar,cabeza-.066,avance+.023+.112*ampliacion,.051,.011,.014)
  if(j.temp<13&&!correr){
   const lana=[0x963c49,0x354254,0xd5ab64,0xd9d4c3][i%4]
   poner('tubo',lana,0,cuello-.026,avance,.281,.107,.253)
   poner('caja',lana,-.075,cuello-.172,avance+.123,.081,.288,.032,inclinacion,0,-.08)
  }else if(correr)poner('caja',marfil,0,hombro-.063,avance+.143,.285,.031,.026,inclinacion)
  if((juvenil||n.grupo==='turistas')&&!mesa&&!correr){
   poner('torso',pantalon,0,cadera+.23,avance-.198,.33,.458,.177,inclinacion)
   poner('caja',0x8e6e52,0,cadera+.185,avance-.278,.244,.191,.051,inclinacion)
   for(const l of dos)poner('caja',pantalon,l*.151,hombro-.077,avance+.086,.052,.28,.05,inclinacion,0,-.15*l)
  }
  if(paraguas){
   poner('tubo',carbon,.26,1.56,.116,.024,.98,.024)
   poner('paraguas',[0x546287,0x9c3548,0x2a5456,0xc08448][i%4],.085,1.95,.055,1.20,.265,1.20)
  }
 }
 for(const l of dos){
  // Fase de apoyo y flexión independiente de la rodilla libre.
  const balance=sin(paso)*l*peso,pie=Math.max(0,cos(paso)*l)*peso
  const muslo=(.405+Number(correr)*.24)*balance+(.21+anim.escalera*.34)*pie+sent*1.47
  const tibia=muslo-(.71+Number(correr)*.64)*pie-.04-sent*1.52-anim.escalera*.28*pie
  const x=.09*l,b=cadera-.402*cos(muslo),z=.402*sin(muslo)
  const talon=Math.max(.083,b-.412*cos(tibia)),punta=z+.412*sin(tibia)
  unir(pantalon,x,b,z,x,cadera,0,.175)
  unir(correr&&j.temp>15?tez:pantalon,x,talon,punta,x,b,z,.149)
  poner('ovo',suela,x,talon-.023,punta+.059,.155,.13,.286,-tibia*.27)
  const saluda=l===1?gesto*(.8+.28*cos(fase*1.7)):gesto*(.4+.22*sin(fase*2.7))
  const sostener=paraguas&&l===1
  const alzar=sostener?.67:saluda*.59+sent*.28+(l===1?.58*anim.puerta:0)
  const brazo=alzar-balance*(correr?.57:.36)-.06
  const mano=sostener?1.25:brazo+.16+pie*.18+(correr?1.20:.0)+saluda*.93+.8*sent
  const ax=l*.206,ex=ax+.052*l,ey=hombro-.302*cos(brazo),ez=avance+.30*sin(brazo)
  const hx=l*(.25-.074*sent-.12*saluda),hy=ey-.316*cos(mano),hz=sostener?.116:ez+.317*sin(mano)
  unir(abrigo,ex,ey,ez,ax,hombro+.019,avance,.148,'miembro',.053)
  unir(correr&&j.temp>15?tez:abrigo,hx,hy,hz,ex,ey,ez,.116,'miembro',.032)
  if(!lod)poner('ovo',tez,hx,hy-.034*cos(mano),hz+.028*sin(mano),.082,.139,.088,-mano)
 }
}

const pinturas=[0x243b59,0x972d32,0xe3e4e0,0x427269,0x626677,0x947d67,0x7d8f99,0x373d42,0x334f72,0xa9aca5,0x802734,0xe1e0d8,0x282e33,0x372b34]
const neum=0x171b1f,llanta=0xc4c7c7,cristal=0x233440,naranja=0xffa51e,rojo=0xff2610
// Dimensiones máximas acordes con los gálibos del motor vial. Servicios de
// juego sin escudos, matrículas, nombres ni rotulación de organismos reales.
const cotas={
 turismo:[1.64,4.08,1.42],utilitario:[1.57,3.54,1.47],familiar:[1.68,4.17,1.51],
 suv:[1.72,4.11,1.69],taxi:[1.65,4.08,1.45,0xf1eee6],
 furgoneta:[1.75,4.54,2.13],reparto:[1.75,4.66,2.31,0xe8c071],
 mantenimiento:[1.76,4.55,2.08,0xe7a224],'policía':[1.71,4.14,1.63,0x224575],
 ambulancia:[1.78,4.77,2.43,0xefefe7],bomberos:[1.80,4.79,2.53,0xb72524]
}
export function vehiculo35(api,a,j,reloj,lod,anim){
 const {situar,poner}=api,tipo=a.tipo||'turismo'
 const bici=tipo==='bicicleta',dosRuedas=bici||tipo==='moto'||tipo==='ciclomotor'
 const id=semilla(a.id),noche=(j.luz<.35||j.lluvia>.35)&&a.estado!=='aparcado'&&!a.reposo   // aparcado, con las luces apagadas
 const ext=tipo==="autobús"?1.6:dosRuedas?.58:1.28
 const u=a.via.en(a.s-ext),v=a.via.en(a.s+ext)
 const pendiente=-Math.atan2(v.y-u.y,Math.hypot(v.x-u.x,v.z-u.z)),giro=Math.atan2(v.x-u.x,v.z-u.z)
 const giroPrevio=anim.giro??giro
 const dt=reloj-(anim.reloj??reloj)
 const curva=dt>.005&&dt<1?Math.atan2(sin(giro-giroPrevio),cos(giro-giroPrevio))/dt:0
 anim.giro=giro;anim.reloj=reloj
 const inclinar=dosRuedas?Math.max(-.27,Math.min(.27,-a.v*curva/11)):0
 anim.inclinar=(anim.inclinar||0)+(inclinar-(anim.inclinar||0))*(1-Math.exp(-7*Math.max(0,dt)))
 situar(a,a.p.x,(v.y+u.y)*.5+.013,a.p.z,giro,pendiente,anim.inclinar)
 if(tipo==='autobús'){
  if(lod<2&&enlace43.flota){micro46(enlace43.flota,api,a,lod,noche);return}
  const azul=0x116177,vidrio=0x253a45
  poner('caja',azul,0,.68,0,1.98,.8,5.78)
  poner('caja',vidrio,0,1.68,0,1.96,1.23,5.72)
  poner('caja',marfil,0,2.4,0,2,.22,5.8)
  poner('caja',0xb6b9b8,0,2.61,-.3,1.34,.23,2.15)
  for(const l of dos){
   for(const z of [-1.76,1.76]){
    const giro=z>0?a.volante||0:0
    poner('rueda',carbon,l*.91,.38,z,.18,.76,.76,0,giro)
    poner('rueda',0xa8adb1,l*1.004,.38,z,.025,.4,.4,0,giro)
   }
   for(const z of [-2.77,-1.62,-.48,.67,1.49,2.76])poner('caja',marfil,l*.975,1.68,z,.042,1.22,.066)
   poner('caja',marfil,l*.986,1.04,0,.024,.15,5.74)
   poner('caja',0xffe6aa,l*.73,.66,2.895,.34,.15,.02)
   poner('caja',0xe85a43,l*.78,.73,-2.895,.24,.31,.02)
   poner('caja',0x101b23,-1,.0+1.32,2.1+l*(.264+.51*a.puerta),.06,2.01,.51)
   poner('caja',0x54717c,-1.034,1.56,2.1+l*(.264+.51*a.puerta),.014,1.13,.4)
  }
  return
 }
 const base=pinturas[((a.color||0)+id*3)%pinturas.length]
 const flota=lod<2&&enlace43.flota
 if(dosRuedas){
  const lleva=lod<2&&a.motivo!=='aparcado'&&a.estado!=='aparcado'&&enlace46.jinete?.(a,a.p.x,api.cota??a.p.y,a.p.z,giro,pendiente,anim.inclinar,tipo,base,reloj)
  if(lleva===2){poner('sombra',0,0,.014,0,.628,1,1.92);return}
  // Más lejos, el conductor también es una persona del gentío
  let sobre=lleva===1
  if(!sobre&&a.motivo!=='aparcado'&&a.estado!=='aparcado'&&enlace41.gente){const n=a.n48??=jinete48(id,bici),v=Math.abs(a.v||0),y=(api.cota??a.p.y)+(bici?0:.10),e=bici?.0:-.08;n.clip48=bici?['bici_pedalear','bici_parado',1]:['moto_conducir','moto_parado',1];sobre=enlace41.gente.emitir(n,{x:a.p.x+Math.sin(giro)*e,y,z:a.p.z+Math.cos(giro)*e},giro,v>.3?1:0,Math.min(.1,Math.max(0,dt||0)))}
  moto(api,a,id,noche,bici,base,lod,tipo==='moto'&&flota,sobre);return}
 const [ancho,largo,alto,c=base]=cotas[tipo]||cotas.turismo
 // Bomberos conserva su carrozado con persianas: el furgón modelado no lo tiene.
 if(flota&&tipo!=='bomberos'){modelo43(flota,api,a,alto>1.8?'F01':modeloDe45(tipo,a.id),[ancho,alto,largo],c,tipo,lod,noche,reloj);return}
 const w=ancho/2,d=largo/2,altoChasis=alto>1.8?.946:alto*.56
 if(a.puerta){
  const ang=a.puerta*1.12,x=-w-.49*sin(ang),z=.81-.49*cos(ang)
  poner('caja',c,x,.62,z,.072,.63,.98,0,ang)
  poner('caja',0x385563,x,1.12,z,.051,.37,.98,0,ang)
 }
 const especial=tipo==='policía'||tipo==='ambulancia'||tipo==='bomberos'
 const caja=alto>1.8,trasera=caja||['suv','familiar','utilitario','policía'].includes(tipo)
 const franja=tipo==='policía'?marfil:tipo==='ambulancia'?0xbee637:tipo==='bomberos'?0xf1dca0:null
 if(lod===2){
  poner('caja',c,0,.49,0,ancho,.68,largo)
  poner('caja',caja?c:cristal,0,.82+(alto-.82)*.5,-.13*largo,ancho*.88,alto-.82,largo*.60)
  return
 }
 poner('sombra',0,0,.022,0,ancho*1.27,1,largo*1.14)
 poner('chasis',carbon,0,.246,0,ancho*.975,.208,largo*.995)
 poner('chasis',c,0,(altoChasis+.307)*.5,0,ancho,altoChasis-.307,largo)
 const fin=caja?d*.70:d*.62,ini=caja?-.06*d:trasera?-.94*d:-.755*d
 const altura=alto-altoChasis-.067,centro=altoChasis+.5*altura
 const anchoCabina=ancho*.952,techo=anchoCabina*(trasera?.916:.856)
 const a0=ini+(fin-ini)*(trasera?.014:.106),a1=ini+(fin-ini)*(trasera?.8:.78)
 poner(trasera?'cabinaAlta':'cabina',cristal,0,centro,(fin+ini)/2,anchoCabina,altura,fin-ini)
 poner('techo',c,0,alto-.034,(a1+a0)/2,techo,.078,a1-a0+.04)
 if(caja){
  const fondo=d*.978
  poner('chasis',c,0,(alto+.48)/2,(-fondo+ini+.068)/2,ancho*.992,alto-.48,fondo+ini+.068)
  for(const l of dos){
   if(tipo==='bomberos'){
    poner('caja',0xb7b9b8,l*w*.994,1.523,-.536*d,.027,1.25,d*.78)
    if(!lod)for(let k=0;k<8;k++)poner('caja',0x6d7575,l*w*1.006,1.04+k*.144,-.536*d,.025,.022,d*.78)
    poner('caja',llanta,l*.27,alto+.044,-.52*d,.074,.084,d*.84)
   }
   if(franja)poner('caja',franja,l*w*.999,.847,-.5*d,.035,.206,.93*d)
   if(!lod){
    poner('caja',cristal,l*.387,1.49,-d*.981,.58,.55,.033)
    poner('caja',carbon,l*.109,1.07,-d*.987,.166,.046,.024)
   }
  }
  if(tipo==='bomberos'&&!lod)for(let k=0;k<8;k++)poner('caja',llanta,0,alto+.04,-d*.887+k*.24,.54,.04,.05)
 }
 const r=alto>1.6?.335:.303
 const frena=a.freno||a.atras,blanco=noche?0xfff5dc:0xc9d2d3
 for(const l of dos){
  for(const lado of dos){
   const z=lado*d*.66
   poner('rueda',neum,l*(w-.094),r,z,.21,2*r,2*r)
   if(!lod){
    poner('rueda',llanta,l*(w+.014),r,z,.019,r*1.27,r*1.27)
    poner('rueda',0x404550,l*(w+.026),r,z,.012,r*.56,r*.56)
    for(let k=0;k<3;k++)poner('caja',llanta,l*(w+.034),r,z,.008,.027,.29,a.s/r+k*pi/3)
   }
  }
  // Las luces usan material sin iluminación únicamente al estar encendidas.
  poner(noche?'faro':'caja',blanco,l*w*.642,.581,d*.977,.338,.138,.101)
  poner(frena||noche?'faro':'caja',frena?rojo:noche?0xeb311f:0x9c2026,l*w*.689,.564,-d*.989,.327,.16,.054)
  if(a.intermitente===l&&reloj%1<.52){
   for(const lado of dos)poner('faro',naranja,l*w*.836,.573,d*lado*(lado<0?1.006:.985),.11,.124,.066)
  }
  if(franja)poner('caja',franja,l*w*.997,.644,caja?d*.48:0,.022,.149,caja?d*.95:largo*.88)
  if(lod)continue
  const pendienteLado=(anchoCabina-techo)*.5
  for(const [b,z] of [[fin,a1],[ini,a0],[(ini+fin)*.5,(ini+fin)*.5]]){
   api.unir(c,l*anchoCabina*.499,altoChasis,b,l*(anchoCabina*.5-pendienteLado),alto-.064,z,.074,'caja')
  }
  poner('ovo',c,l*(w+.011),altoChasis+.1,fin*.66,.17,.117,.197)
  poner('caja',carbon,l*w,altoChasis-.105,.08,.019,.035,.16)
  if(trasera&&!caja){
   poner('caja',0x40444b,l*techo*.402,alto+.031,(a0+a1)*.5,.047,.058,(a1-a0)*.862)
  }
 }
 if(!lod){
  poner('caja',0x252a30,0,.444,d*.997,.657,.162,.055)
  poner('caja',llanta,0,.524,d*1.009,.677,.027,.023)
  poner('caja',frena?rojo:0x83231d,0,alto-.107,a0-.023,.38,.04,.045)
 }
 if(tipo==='taxi')poner('faro',0xf3da67,0,alto+.083,0,.413,.136,.248)
 if(especial||tipo==='mantenimiento'){
  poner('caja',carbon,0,alto+.052,caja?.56:0,1.09,.088,.18)
  for(const l of dos){
   const activo=a.urgente&&sin(reloj*15)*l>0
   poner(activo?'faro':'caja',especial?(activo?0x48d9ff:0x183365):naranja,l*.386,alto+.153,caja?.56:0,.326,.124,.182)
  }
 }
}

// 0.46 · L1 con el autobús de la flota Nueva Generación, en versión corta. Mismas medidas de circulación que antes.
function micro46(flota,{poner},a,lod,noche){
 const e=.82,w=.80,k='v43B02'+nivel43(a,lod)+'_',R=flota.ruedas.B02,r=R.RUEDA_DI[1]*e,frena=a.freno||a.v<.05
 poner('sombra',0,0,.022,0,2.5,1,6.4);poner(k+'cuerpo',marfil,0,0,0,w,e,e)
 for(const n in R){const p=R[n],l=p[0]>0?1:-1;poner(k+'rueda',0,p[0]*w,r,p[2]*e,w,e,e,l*a.s/r,(l>0?0:pi)+(/_D.$/.test(n)?a.volante||0:0))}
 // Las hojas salen y corren por fuera
 const q=a.puerta||0,x=-.10*Math.min(1,q*4);if(q>.02&&!lod)poner('caja',0x1b2025,-.02,1.33,1.75,1.72,1.72,1.5)   // el hueco de la puerta da a un interior en penumbra
 if(flota.hay('B02'+nivel43(a,lod)+'_puertaA')){poner(k+'puertaA',marfil,x,0,q*.50,w,e,e);poner(k+'puertaB',marfil,x,0,-q*.50,w,e,e)}
 if(noche)poner(k+'cruce',0xfff5dc,0,0,0,w,e,e)
 if((frena||noche)&&!lod)poner(k+'trasera',frena?rojo:0xb3261a,0,0,0,w,e,e)
}
// Carrocería de cada tipo: berlina, familiar, todocamino o compacto. El coche del presidente (id de texto) es la berlina.
function modeloDe45(tipo,id){if(tipo==='suv')return 'T04';if(tipo==='familiar')return 'T03';if(tipo==='utilitario')return 'T01';if(tipo==='taxi')return id%2?'T02':'T03';if(tipo==='policía')return 'T04';return typeof id!=='number'||id%3===1?'T02':id%3===0?'T01':'T03'}
// Coche o furgoneta del paquete Nueva Generación, ajustado a las medidas que ya usa la simulación.
function nivel43(a,lod){return lod?'c':Math.hypot(a.p.x-enlace43.x,a.p.z-enlace43.z)<enlace43.cerca?'a':'b'}
function modelo43(flota,{poner,base},a,m,[ancho,alto,largo],c,tipo,lod,noche,reloj){
 const k='v43'+m+nivel43(a,lod)+'_',M=flota.medidas[m],x=ancho/M[0],y=alto/M[1],z=largo/M[2],w=ancho/2,caja=m==='F01'
 const frena=a.freno||a.atras
 poner('sombra',0,0,.022,0,ancho*1.27,1,largo*1.14)
 if(!(a.id==='coche41'&&!lod&&enlace46.coche?.(base,x,y,z,c)))poner(k+'cuerpo',c,0,0,0,x,y,z)   // con el presidente dentro, carrocería con habitáculo
 const e=(y+z)/2,r=flota.radios[m]*e,giro=a.volante||0
 for(const n in flota.ruedas[m]){
  const p=flota.ruedas[m][n],l=p[0]>0?1:-1
  poner(k+'rueda',0,p[0]*x,r,p[2]*z,x,e,e,l*a.s/r,(l>0?0:pi)+(/_D.$/.test(n)?giro:0))
 }
 if(noche)poner(k+'cruce',0xfff5dc,0,0,0,x,y,z)
 if(lod){if(frena||noche)for(const l of dos)poner('faro',frena?rojo:0xeb311f,l*w*.72,.72*y,-largo*.496,.2,.13,.03)}
 else if(frena||noche)poner(k+'trasera',frena?rojo:0xb3261a,0,0,0,x,y,z)
 if(!lod&&a.intermitente&&reloj%1<.52)poner(k+(a.intermitente>0?'inter_I':'inter_D'),naranja,0,0,0,x,y,z)
 if(a.puerta){
  // puertaLado -1: puerta del conductor (izquierda, +x en el modelo); por defecto la del acompañante
  const lado=a.puertaLado||1,g=a.puerta*1.12,px=lado*(-w-.49*sin(g)),pz=.81-.49*cos(g)
  poner('caja',c,px,.62,pz,.072,.63,.98,0,lado*g);poner('caja',0x385563,px,1.12,pz,.051,.37,.98,0,lado*g)
 }
 // Distintivos de servicio genéricos, los mismos que ya llevaban
 const franja=tipo==='policía'?marfil:tipo==='ambulancia'?0xbee637:null
 if(franja)for(const l of dos)poner('caja',franja,l*w*1.001,(caja?.60:.50)*y,0,.018,.13,largo*.52)
 if(tipo==='taxi')poner('faro',0xf3da67,0,alto+.06,-.12*largo,.413,.12,.2)
 if(tipo==='policía'||tipo==='ambulancia'||tipo==='mantenimiento'){
  const zz=caja?.12*largo:-.1*largo
  poner('caja',carbon,0,alto+.03,zz,1.02,.07,.18)
  for(const l of dos){
   const activo=a.urgente&&sin(reloj*15)*l>0,azul=tipo!=='mantenimiento'
   poner(activo?'faro':'caja',azul?(activo?0x48d9ff:0x183365):naranja,l*.36,alto+.12,zz,.3,.11,.17)
  }
 }
}

function moto({poner,unir},a,id,noche,bici,c,lod,flota,ocupada){
 const ciclomotor=a.tipo==='ciclomotor',r=bici?.334:ciclomotor?.249:.312,eje=bici?.547:.683
 const paso=bici?a.s*1.93:0
 const chaqueta=abrigos[id%abrigos.length],piel=pieles[id%pieles.length],pantalon=vaqueros[id%7]
 poner('sombra',0,0,.014,0,.628,1,1.92)
 if(flota){
  const k='v43M01'+nivel43(a,lod)+'_',R=flota.ruedas.M01
  poner(k+'cuerpo',c,0,0,0,1,1,1)
  poner(k+'rd',0,...R.RUEDA_D,1,1,1,a.s/R.RUEDA_D[1]);poner(k+'rt',0,...R.RUEDA_T,1,1,1,a.s/R.RUEDA_T[1])
  if(noche)poner(k+'cruce',marfil,0,0,0,1,1,1)
  if(a.freno||noche)poner(k+'trasera',a.freno?rojo:0xb3261a,0,0,0,1,1,1)
 }else for(const l of dos){
  const z=eje*l
  if(bici){
   poner('aro',neum,0,r,z,2*r,2*r,2*r)
   if(!lod)for(let k=0;k<4;k++)poner('caja',llanta,0,r,z,.013,.013,1.85*r,a.s/r+k*pi/4)
  }else{
   poner('rueda',neum,0,r,z,.147,r*2,r*2)
   poner('rueda',llanta,0,r,z,.164,r*1.28,r*1.28)
  }
  unir(carbon,0,r,z,0,.82,z*.52,.056,'tubo')
  unir(c,0,r,z,0,.284,0,.048,'tubo')
  if(!lod)poner('rueda',carbon,0,r,z,.182,.087,.087)
 }
 if(bici){
  unir(c,0,.28,0,0,.904,-.17,.055,'tubo')
  unir(c,0,.28,0,0,.805,.3,.055,'tubo')
  unir(c,0,.78,-.226,0,.807,.32,.047,'tubo')
 }else if(!flota){
  poner('ovo',c,0,.589,.04,.451,.532,1.22)
  poner('caja',carbon,0,.423,-.165,.417,.311,.608)
  if(ciclomotor)poner('caja',c,0,.776,.357,.46,.514,.179,-.23)
  else poner('ovo',cristal,0,.902,.507,.388,.47,.207,-.398)
 }
 if(!flota){
 poner('ovo',carbon,0,.838,-.228,bici?.167:.42,.099,bici?.297:.84)
 poner('caja',carbon,0,.989,.334,.622,.045,.045)
 poner(noche?'faro':'caja',marfil,0,.819,.629,.17,.123,.065)
 poner(a.freno?'faro':'caja',a.freno?rojo:0xa91c23,0,.776,-.646,.173,.1,.049)
 }
 if(ocupada||a.motivo==='aparcado'||a.estado==='aparcado')return
 // Manos fijas en el manillar y pies sobre el pedal, incluso en curva.
 poner('torso',chaqueta,0,1.127,-.069,.422,.618,.264,.344)
 poner('cabeza',piel,0,1.53,.109,.209,.242,.232)
 poner('ovo',bici?chaqueta:carbon,0,1.596,.102,.286,bici?.149:.289,.306)
 if(!bici)poner('ovo',0x607583,0,1.547,.198,.249,.114,.177)
 for(const l of dos){
  const y=bici?.283+.153*cos(paso)*l:.324,z=bici?.153*sin(paso)*l:.074
  const rodilla=.19+.106*(bici?sin(paso)*l:0),x=l*(bici?.126:.243)
  unir(pantalon,x,.605+(y-.32)*.65,rodilla,l*.101,.909,-.161,.171)
  unir(pantalon,x,y,z,x,.605+(y-.32)*.65,rodilla,.139)
  poner('ovo',marfil,x,y,z+.046,.131,.119,.253)
  unir(chaqueta,l*.298,1.141,.053,l*.206,1.352,.027,.134)
  unir(chaqueta,l*.263,1.00,.332,l*.298,1.141,.053,.115)
  if(!lod)poner('ovo',piel,l*.263,1.00,.33,.091,.109,.11)
 }
}
