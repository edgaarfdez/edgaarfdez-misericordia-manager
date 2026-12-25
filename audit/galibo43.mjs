// Gálibo de la Porta de Carlos V frente a los volúmenes de procesión.  node audit/galibo43.mjs
// Arco delantero medido en fase2/porta42.js: jambas rectas hasta 2,43 m y medio punto de radio 1,4515 m.
export const R=172/118.5,RECTO=(1466-1178)/118.5
export const libre=w=>w>=2*R?0:RECTO+Math.sqrt(R*R-w*w/4)
export const paso=(w,h)=>libre(w)>=h
// [nombre, ancho m, alto m en ese ancho, fuente]
export const VOLUMENES=[
 ['Persona en el eje',.55,1.85,'cuerpo del juego'],
 ['Cortejo actual del juego: dos filas a ±0,60 m',1.75,1.95,'calle34.js'],
 ['Andas de ensayo del juego, a hombros',1.25,2.73,'calle34.js'],
 ['Guía del cortejo (vara de 2,65 m)',.6,2.87,'calle34.js'],
 ['Público del recorrido a ±1,32 m',3.19,1.8,'calle34.js'],
 ['Trono de la Clemencia, canastilla a hombros',2.0,1.45+.19+.42,'INVENTARIO.md, estimado en foto'],
 ['Trono de la Clemencia, remate a hombros sin imágenes',.8,1.45+.19+1.86,'INVENTARIO.md, estimado en foto'],
 ['Trono del Ecce-Homo, cuerpo a hombros',2.34,1.45+.40+.82,'DIMENSIONES.md'],
 ['Trono del Ecce-Homo, fanales de esquina a hombros',2.34,1.45+.40+.665+.67,'DIMENSIONES.md'],
 ['Trono del Ecce-Homo, columna mayor a hombros',.54,1.45+.40+.665+2.15,'DIMENSIONES.md'],
 ['Trono del Ecce-Homo, columna mayor sobre ruedas o suelo',.54,.40+.665+2.15,'DIMENSIONES.md'],
 ['Trono del Ecce-Homo con una fila de portadores fuera a cada lado',2.34+2*.55,1.8,'supuesto']
]
console.log(`Luz del arco ${(2*R).toFixed(2)} m · clave ${(RECTO+R).toFixed(2)} m`)
for(const [n,w,h,f] of VOLUMENES){const l=libre(w);console.log((l>=h?'PASA ':'NO   ')+n.padEnd(68),`${w.toFixed(2)} × ${h.toFixed(2)} m · libre ${l.toFixed(2)} m · margen lateral ${(R-w/2).toFixed(2)} m · ${f}`)}
