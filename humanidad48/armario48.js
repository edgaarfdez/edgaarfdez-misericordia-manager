// Qué lleva puesto cada vecino. Sale de su número, su edad, su sexo y su oficio: es siempre la misma persona con la misma cara, el mismo pelo
// y un armario propio de verano, entretiempo e invierno. Los colores son los que ya tenía antes de la 0.48.
import {ARMARIO} from '../mise41/avatar/mm-animacion.js'
import {PEINADOS,CORTE,TONO} from './cuerpo48.js'
const az=(n,k)=>Math.abs(Math.sin(n*12.9898+k*78.233)*43758.5453)%1,de=(a,r)=>a[Math.floor(r*a.length)%a.length]
const DENIM=['#3a4d6b','#2b3a55','#4f6788','#23272f','#647a9c','#31435e'],SOBRIO=['#2b2f36','#3b3d44','#4a4238','#5b5344','#26304a','#6b6252'],CUERO=['#4a3222','#2b221d','#3a2a26','#5a3d2a'],LONA=['#d8d6d0','#c9c6bf','#2b2e33','#3a4352','#8c8f93','#e0ded8','#5b5f63','#6a3a38'],ABRIGO=['#2b3a4a','#3f4638','#4a4239','#26282d','#5c5344','#4b2f33','#54606b','#6b5a48'],CLARO=['#d2cfc6','#c9cdd0','#b6c0ca','#cbbab0','#beb6a3','#a9b4a4'],DEBAJO=['#c9c6bd','#3b4450','#5f666e','#7d6455','#aeb6bd','#8f3a3f','#2b2e34'],TRAMA=['#2b3038','#7a3b32','#46648a','#3f5a44','#8a7a60','#5a2f3a']
// Tela lavada, no pintura: mismo tono, menos grito
const apaga=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),l=v[0]*.3+v[1]*.59+v[2]*.11;return '#'+v.map(x=>Math.round((x+(l-x)*.30)*.94).toString(16).padStart(2,'0')).join('')}
/** Estación de la ropa según la temperatura. */
export const estacion48=t=>t>=20?0:t>=12.5?1:2
export const pasa48=az
export function persona48De(n,talla,A,est){
 if(n.ropa48)return {...n.ropa48,est}
 const i=n.id,f=talla==='mujer'||talla==='mayora'||(talla==='nino'||talla==='adolescente')&&az(i,3)>.5,L=A.carasDe[talla],propias=talla==='nino'||talla==='adolescente'?L.filter(c=>c.genero<.5===f):L,cara=de(propias.length?propias:L,az(i,31)),mayor=talla==='mayor'||talla==='mayora',nino=talla==='nino',r=k=>az(i,k)
 const pelo=de(n.edad>=62?ARMARIO.canas:n.edad>=50&&r(2)<.35?ARMARIO.canas:ARMARIO.pelo,r(2))
 let pe;if(f)pe=mayor?de(['melena','recogido','rizado','melena_f'],r(41)):de(PEINADOS.mujer.slice(0,8),r(41));else pe=mayor&&r(42)<.28||!nino&&n.edad>35&&r(42)<.13?null:de(nino?['revuelto','corto_b','corto_a']:mayor?['corto_b','corto_c','atras']:PEINADOS.hombre.slice(0,r(43)<.12?6:5),r(41))
 const sup=de(ARMARIO.superior,r(4)),inf=de(ARMARIO.inferior,r(5)),piel=de(CUERO,r(6)),lona=de(LONA,r(6)),s={talla,cara:cara.id,peinado:pe,escala:(.96+.08*r(7))*(nino?Math.min(1.12,.72+n.edad*.035):1),ancho:nino?1:.95+.12*r(44),patron:0,col:{pelo,a:sup,b:inf,p:piel,s:de(DEBAJO,r(45)),t:de(TRAMA,r(46))}},C=s.col,pon=(arriba,abajo,pies)=>Object.assign(s,{arriba,abajo,pies}),x=r(50+est),y=r(60+est)
 const camiseta=f&&!nino?'camiseta_f':'camiseta',largo=f?'pitillo':'vaquero',vaq=()=>{C.b=de(DENIM,r(47))},deporte=n.grupo==='deporte',oficio=n.ocupacion
 if(deporte){pon(est===2?'jersey':camiseta,f?'mallas':est===2?'pantalon':'bermuda','deportiva');C.b=de(['#23262d','#2b3a55','#3a3f47'],r(5));C.p=lona}
 else if(nino||talla==='adolescente'){pon(est===0?camiseta:est===1?'jersey':x<.7?'chaqueta':'jersey',est===0&&y<.7?'bermuda':largo,'deportiva');vaq();C.p=lona;if(est===0&&y<.7)C.b=de(SOBRIO,r(5));if(s.arriba!=='chaqueta'&&x<.35)s.patron=1}
 else if(n.rol==='turista'){pon(est===0?camiseta:est===1?(x<.5?'camisa':'jersey'):'chaqueta',est===0&&y<.75?'bermuda':largo,'deportiva');if(est||y>=.75)vaq();else C.b=de(['#8a7a60','#6b6252','#4a5560'],r(5));C.p=lona}
 else if(f&&!mayor){
  if(est===0){if(x<.30)pon('vestido',null,'zapato');else if(x<.72){pon('camiseta_f',y<.55?'pitillo':y<.8?'falda':'bermuda',y<.6?'deportiva':'zapato');if(y<.55)vaq()}else pon('blusa',y<.5?'falda':'pitillo','zapato')}
  else if(est===1){if(x<.45){pon('blusa',y<.35?'falda':'pitillo',y<.5?'vestir':'zapato');if(y>=.35)vaq()}else{pon('jersey',y<.2?'falda':'pitillo',y<.6?'zapato':'deportiva');if(y>=.2)vaq()}}
  else if(x<.68){pon('chaqueta',y<.15?'falda':'pitillo',y<.6?'zapato':'deportiva');C.a=de(ABRIGO,r(48));if(y>=.15)vaq()}else{pon('jersey','pitillo','zapato');vaq()}
  if(oficio==='Administración'&&x>.5){pon('blusa',y<.5?'falda':'pitillo','vestir');C.a=de(CLARO,r(49));C.b=de(SOBRIO,r(5))}}
 else if(mayor){
  if(f)pon(est===0?'blusa':est===1?(x<.5?'blusa':'jersey'):x<.6?'chaqueta':'jersey',y<.6?'falda':'pantalon','vestir');else pon(est===0?'camisa':est===1?(x<.6?'camisa':'jersey'):x<.65?'chaqueta':x<.85?'jersey':'traje','pantalon',y<.5?'zapato':'vestir');C.b=de(SOBRIO,r(5));C.p=de(['#1d1a18','#2b221d','#3a2a26'],r(6));if(s.arriba==='chaqueta')C.a=de(ABRIGO,r(48));if(s.arriba==='traje')C.a=C.b}
 else{
  if(est===0){if(x<.58){pon('camiseta',y<.4?'bermuda':'vaquero',y<.75?'deportiva':'zapato');if(y>=.4)vaq();else C.b=de(SOBRIO,r(5))}else{pon('camisa',y<.5?'vaquero':'pantalon','zapato');if(y<.5)vaq()}}
  else if(est===1){if(x<.34){pon('camisa',y<.6?'vaquero':'pantalon','zapato');if(y<.6)vaq()}else if(x<.52){pon('remetida',null,'zapato');vaq()}else{pon('jersey',y<.75?'vaquero':'pantalon',y<.5?'deportiva':'zapato');if(y<.75)vaq()}}
  else if(x<.68){pon('chaqueta',y<.8?'vaquero':'pantalon',y<.5?'zapato':'deportiva');C.a=de(ABRIGO,r(48));if(y<.8)vaq()}else if(x<.92){pon('jersey','vaquero','zapato');vaq()}else{pon('traje','pantalon','vestir');C.a=C.b=de(['#22262e','#2b2f36','#33363d'],r(5))}
  if(oficio==='Administración'&&x>.42){est===0?pon('remetida',null,'vestir'):pon('traje','pantalon','vestir');C.a=est===0?de(CLARO,r(49)):de(['#22262e','#2e3440','#3a3a42'],r(5));C.b=est===0?de(SOBRIO,r(5)):C.a}
  else if(oficio==='Hostelería'&&x<.45){pon('camisa','pantalon','vestir');C.a=y<.5?'#e9e6df':'#22242a';C.b='#1f2126'}
  else if(oficio==='Transporte'&&r(51)<.30){pon('peto',null,'zapato');C.a=de(['#3f5f86','#39464f','#4d5b3f'],r(52));C.s=de(['#e6e3da','#8d949b','#c9a13a'],r(53))}}
 if(s.pies==='deportiva')C.p=lona;if(s.pies==='vestir')C.p=de(['#1d1a18','#2b1f1a'],r(6))
 if(/^(camisa|blusa)$/.test(s.arriba)&&!(oficio==='Hostelería'&&x<.45)){const k=r(54);s.patron=k<.30?3:k<.46?2:0;if(s.patron)C.a=de(CLARO,r(49))}else if(/^(jersey|camiseta|camiseta_f)$/.test(s.arriba)&&!s.patron&&r(55)<.16){s.patron=1;C.a=de(CLARO,r(49))}
 for(const k of ['a','b','s','p'])C[k]=apaga(C[k]);C.m=s.abajo==='falda'||s.arriba==='vestido'?TONO[cara.piel]:s.pies==='deportiva'?'#cfcdc6':'#2a2c31';if(n.viste48)Object.assign(s,n.viste48.s,{col:{...C,...n.viste48.col},patron:0});s.est=est;return s
}
void CORTE
