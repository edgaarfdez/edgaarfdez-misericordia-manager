// Materiales de la orilla de la Misericordia. El color identifica la superficie y fija su capa física en
// grafico/superficies.js (contexto 'mise'); fuera de esta tabla rige la asignación general.
export const S41={ // suelos
 asfalto:0x606266,hidraulica:0x97938b,bicolor:0x9c8c84,laja:0x857f72,atrio:0xa9a69c,jabre:0xa89c84,losaclara:0xc9c4b6,cesped:0x6f9455,prado:0x86935a,
 hormigon:0x9b9a94,tierra:0xa89d86,pista:0x8c6a5f,senda:0xb3ada0,paseo:0xbfb3a0,losa_paseo:0xa8a59d,rojiza:0xa98473}
export const F41={ // fábricas y acabados
 bloque:0xd8c59d,ladrillo:0x7f4b3b,ladrilloN:0x96593f,ladrilloC:0x9a6647,laja:0x6f665a,granito:0xb0a48e,granitoG:0xa7a196,silleria:0xb7a27f,
 blanco:0xeeece5,blancoS:0xdddad0,crudo:0xd9d2c2,hormigon:0xb9b5aa,hormigonC:0xcbc7bb,teja:0xb0603f,tejaR:0xa85f52,pizarra:0x64686b,chapaB:0xdcdfdd,chapaV:0x6f8f83,chapaA:0x9fb2bd,madera:0x54504a}
const L=(o,m)=>Object.entries(m).map(([k,v])=>[o[k],v])
export const MAT41=new Map([
 ...L(S41,{asfalto:'asfalto',hidraulica:'hidraulica',bicolor:'bicolor',laja:'mamposteria',atrio:'losagris',jabre:'tierra',losaclara:'losagris',cesped:'cesped',prado:'cesped',hormigon:'hormigon',tierra:'tierra',pista:'asfalto',senda:'hormigon',paseo:'losa',losa_paseo:'losagris',rojiza:'losa'}),
 ...L(F41,{bloque:'silleria',ladrillo:'ladrillo',ladrilloN:'ladrillo',ladrilloC:'ladrillo',laja:'mamposteria',granito:'granito',granitoG:'granito',silleria:'silleria',blanco:'revoco',blancoS:'revoco',crudo:'revoco',hormigon:'hormigon',hormigonC:'hormigon',teja:'teja',tejaR:'metal',pizarra:'pizarra',chapaB:'metal',chapaV:'metal',chapaA:'metal',madera:'madera'})])
