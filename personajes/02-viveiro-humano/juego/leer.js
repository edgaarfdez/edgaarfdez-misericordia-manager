// Dónde está cada archivo: cuerpos y cuatro familias en la biblioteca 1.0; el resto, y el catálogo unificado, en la 2.0.
const V=/^modelos\/|^animaciones\/\w+\/(desplazamiento|vida|social|religiosa)\.glb$/
export const ruta=(r,v1='../01-movimiento-humano/',v2='')=>(V.test(r)&&!/MM-/.test(r)?v1:v2)+r
