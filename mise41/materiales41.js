// Materiales de la orilla de la Misericordia. El color identifica la superficie y fija su capa física en
// grafico/superficies.js (contexto 'mise'); fuera de esta tabla rige la asignación general.
export const S41={ // suelos
 asfalto:0x767470,hidraulica:0x97938b,bicolor:0x9c8c84,laja:0x857f72,atrio:0xa9a69c,jabre:0xa89c84,losaclara:0xc9c4b6,cesped:0x80835a,prado:0x959064,
 hormigon:0x9b9a94,tierra:0xa89d86,pista:0x8c6a5f,senda:0xb3ada0,paseo:0xbfb3a0,losa_paseo:0xa8a59d,rojiza:0xa98473}
export const F41={ // fábricas y acabados
 bloque:0xeadcb9,tan:0xb5a689,chapaP:0xd3d1c9,persiana:0xeeede8,chapaG:0xa9adae,ladrillo:0xa27a62,ladrilloN:0xa8684a,ladrilloC:0xa3765a,ladrilloO:0x7d5a4a,laja:0x6f665a,lajaC:0x9d8d75,granito:0xb0a48e,granitoG:0xa7a196,silleria:0xb7a27f,
 blanco:0xeeece5,blancoS:0xdddad0,crudo:0xd9d2c2,hormigon:0xb9b5aa,hormigonC:0xcbc7bb,teja:0xb0603f,tejaR:0xa85f52,pizarra:0x64686b,chapaB:0xdcdfdd,chapaV:0x6f8f83,chapaA:0x9fb2bd,madera:0x54504a}
const L=(o,m)=>Object.entries(m).map(([k,v])=>[o[k],v])
export const MAT41=new Map([
 ...L(S41,{asfalto:'asfalto',hidraulica:'hidraulica',bicolor:'bicolor',laja:'mamposteria',atrio:'losagris',jabre:'tierra',losaclara:'losagris',cesped:'cesped',prado:'cesped',hormigon:'hormigon',tierra:'tierra',pista:'asfalto',senda:'hormigon',paseo:'losa',losa_paseo:'losagris',rojiza:'losa'}),
 ...L(F41,{bloque:'revoco',tan:'revoco',chapaP:'metal',persiana:'metal',chapaG:'metal',ladrilloO:'ladrillo',ladrillo:'ladrillo',ladrilloN:'ladrillo',ladrilloC:'ladrillo',laja:'mamposteria',lajaC:'mamposteria',granito:'granito',granitoG:'granito',silleria:'silleria',blanco:'revoco',blancoS:'revoco',crudo:'revoco',hormigon:'hormigon',hormigonC:'hormigon',teja:'teja',tejaR:'metal',pizarra:'pizarra',chapaB:'metal',chapaV:'metal',chapaA:'metal',madera:'madera'}),
 [0xa9a59a,'granito'],[0x83888b,'metal']])   // 0.47: peldaños, encintado y bajantes de la casa del presidente
