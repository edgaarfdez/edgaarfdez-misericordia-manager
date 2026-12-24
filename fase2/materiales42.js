// Colores propios de la fase II y su material físico (se añaden a la tabla de mise41/materiales41.js)
import {MAT41} from '../mise41/materiales41'
export const F42={tejaP:0xb98d74,marmolA:0xbdbcb8,marmolB:0xaaa9a7,marmolC:0x989896,lajaA:0x6b7078,lajaB:0x777c82,cuarcitaA:0x6a4f47,cuarcitaB:0x735850,adoquinA:0x77746d,adoquinB:0x86827a,inox:0xb4bbbe,ocre:0xb9a873}
for(const [k,m] of [['tejaP','teja'],['marmolA','hormigon'],['marmolB','hormigon'],['marmolC','hormigon'],['lajaA','hormigon'],['lajaB','hormigon'],['cuarcitaA','hormigon'],['cuarcitaB','hormigon'],['adoquinA','adoquin'],['adoquinB','adoquin'],['inox','metal'],['ocre','hormigon']])MAT41.set(F42[k],m)
