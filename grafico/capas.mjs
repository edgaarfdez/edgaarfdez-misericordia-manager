// Capas de material del territorio. Módulo puro: se usa en el juego, en las pruebas de Node y en el inventario.
// periodo: metros que cubre una repetición · normal: intensidad del relieve · rug: rugosidad media
// poro: cuánto oscurece el agua · iso: admite mezcla estocástica (sin aparejo) · ruidos: variación a gran escala
export const CAPAS=[
 {id:'revoco',      nombre:'Fachada encalada o revocada', periodo:3,   normal:.55,rug:.90,poro:.22,iso:1},
 {id:'silleria',    nombre:'Piedra histórica en sillería',periodo:4,   normal:1.0,rug:.86,poro:.34,iso:0},
 {id:'granito',     nombre:'Granito gallego labrado',     periodo:1.6, normal:.65,rug:.80,poro:.32,iso:1},
 {id:'pizarra',     nombre:'Pizarra de cubierta',         periodo:3.2, normal:1.0,rug:.62,poro:.30,iso:0},
 {id:'teja',        nombre:'Teja cerámica',               periodo:2.4, normal:1.0,rug:.84,poro:.30,iso:0},
 {id:'asfalto',     nombre:'Asfalto',                     periodo:2.5, normal:.8, rug:.94,poro:.46,iso:1},
 {id:'losa',        nombre:'Losa de granito en acera y plaza',periodo:3.6,normal:.8,rug:.84,poro:.34,iso:0},
 {id:'adoquin',     nombre:'Adoquín',                     periodo:2,   normal:1.0,rug:.82,poro:.34,iso:0},
 {id:'cesped',      nombre:'Césped y prado',              periodo:2.2, normal:.9, rug:.95,poro:.18,iso:1},
 {id:'tierra',      nombre:'Tierra, jabre y camino',      periodo:2.8, normal:.9, rug:.97,poro:.42,iso:1},
 {id:'hormigon',    nombre:'Hormigón',                    periodo:3.4, normal:.6, rug:.88,poro:.32,iso:1},
 {id:'madera',      nombre:'Madera',                      periodo:1.2, normal:.7, rug:.66,poro:.25,iso:0},
 {id:'mamposteria', nombre:'Mampostería y muro de contención',periodo:3.2,normal:1.0,rug:.92,poro:.36,iso:0},
 {id:'metal',       nombre:'Metal pintado y forja',       periodo:1.0, normal:.4, rug:.46,poro:.05,iso:1},
 {id:'ladrillo',    nombre:'Ladrillo',                    periodo:2,   normal:.9, rug:.88,poro:.34,iso:0},
 {id:'corteza',     nombre:'Corteza y tronco',            periodo:1.4, normal:1.0,rug:.95,poro:.3, iso:0},
 // 0.39: pavimentos de acera leídos en Street View (real/fuente/calles_real.py)
 {id:'losagris',    nombre:'Losa de granito gris 1,0 × 0,6',periodo:3, normal:.8, rug:.84,poro:.36,iso:0},
 {id:'bicolor',     nombre:'Baldosa gris y rosada 0,6 × 0,4',periodo:4.8,normal:.7,rug:.86,poro:.36,iso:0},
 {id:'hidraulica',  nombre:'Baldosa hidráulica 0,2 × 0,2',  periodo:1.6,normal:.9,rug:.88,poro:.38,iso:0}
]
export const N=Object.fromEntries(CAPAS.map((c,i)=>[c.id,i]))
// Códigos especiales que no llevan textura de la matriz
export const VIDRIO=32,ESCAPARATE=33,LUMINARIA=34,HOJA=35,PINTURA=36
