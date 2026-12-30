// Dónde va cada pieza dentro del museo. Coordenadas del plano (salto/interior/plano45.mjs): x por la fachada, y hacia el fondo, z arriba; g en grados: 0 mira a la calle, 90 a la derecha.
// sala: para la luz y para dibujar solo lo que se puede ver.
export const ANCLAS={
 'trono-ecce':{x:15.9,y:12.1,z:.006,g:0,sala:'tronos'},'trono-clemencia':{x:9.75,y:11.7,z:.046,g:0,sala:'tronos'},reserva:{x:12.8,y:22.95,z:.01,g:0,sala:'tronos'},
 'altar-magdalena':{x:.70,y:2.45,z:1.17,g:90,sala:'altares'},'altar-san-juan':{x:.70,y:6.65,z:1.17,g:90,sala:'altares'},
 corona:{x:3.3,y:21.6,z:1.27,g:0,sala:'enseres'},cruz:{x:3.2,y:25.86,z:.16,g:0,sala:'enseres'},'farol-1':{x:1.85,y:25.7,z:.16,g:0,sala:'enseres'},'farol-2':{x:4.55,y:25.7,z:.16,g:0,sala:'enseres'}}
/** Sitio de cada pieza cuando está guardada: almacén o mesa de conservación. */
export const ALMACEN={'corona-clemencia':{x:21.9,y:14.6,z:.97,g:0,sala:'conservacion'},'cruz-guia':{x:24.3,y:26.12,z:0,g:0,sala:'almacen'},'farol-1':{x:23.2,y:26.0,z:0,g:0,sala:'almacen'},'farol-2':{x:27.7,y:23.2,z:0,g:-90,sala:'almacen'}}
/** Lo que siempre está expuesto y no es una pieza única: hábitos, figuras y complementos. */
export const FIJOS=[
 {m:'habito-penitente',x:1.05,y:10.875,z:.16,g:84,sala:'habitos'},{m:'habito-portador',x:1.05,y:12.4,z:.16,g:92,sala:'habitos'},{m:'habito-capa',x:1.05,y:13.6,z:.16,g:122,sala:'habitos'},{m:'habito-capuz-negro',x:1.05,y:15.125,z:.16,g:92,sala:'habitos'},
 {m:'cortejo-1',x:5.55,y:9.6,z:.16,g:-86,sala:'habitos'},{m:'cortejo-2',x:5.55,y:10.8,z:.16,g:-96,sala:'habitos'},{m:'cortejo-3',x:5.55,y:16.0,z:.16,g:-90,sala:'habitos'},
 {m:'hachon',x:.70,y:18.55,z:.87,g:0,tumba:true,sala:'enseres'},{m:'medalla',x:.72,y:19.05,z:1.02,g:90,e:1,sala:'enseres'},{m:'escudo',x:.70,y:19.5,z:1.0,g:90,sala:'enseres'},{m:'capirote',x:.70,y:22.6,z:.88,g:90,sala:'enseres'}]
export const SALA_DE=(x,y)=>x>19.3?(y<9.2?'recepcion':y<17.4?'conservacion':'almacen'):x>6.4?'tronos':y<8.8?'altares':y<17.2?'habitos':'enseres'
/** Salas que se ven desde cada una, por sus pasos. */
export const VE={recepcion:['tronos','altares','conservacion'],conservacion:['recepcion','almacen'],almacen:['conservacion'],tronos:['altares','habitos','enseres','recepcion'],altares:['tronos','habitos'],habitos:['altares','tronos','enseres'],enseres:['habitos','tronos']}
/** Medidas de paso, en metros. PORTON: el portón azul de la fachada (mise41/edificios41.js, talleres). */
export const PORTON={x0:13.3,x1:18.5,alto:4.2}
export const TRONOS={'trono-ecce':{ancho:2.57,largo:6.62,alto:3.42},'trono-clemencia':{ancho:2.19,largo:5.82,alto:1.90}}
/** ¿Cabe por el portón? alza: cuánto se levanta del suelo (a hombros, 1,20 m: varal a 1,45 m). */
export function cabe(id,alza=0,holgura=.25){const t=TRONOS[id];return t.ancho+2*holgura<=PORTON.x1-PORTON.x0&&t.alto+alza+.05<=PORTON.alto}
