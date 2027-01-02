// Estado compartido del portalón. 0 = portada izquierda, 1 = derecha (vistas desde la calle).
// «vecinos» lo escribe el mobiliario de la calle con la apertura que pide la simulación; «jugador» es la orden del presidente.
export const portalon={cancel:-9,vecinos:[0,0],jugador:0,abierto:[0,0]}
/** Apertura que se dibuja: basta con que alguien la necesite. */
export const pedida=i=>Math.max(portalon.vecinos[i]||0,i===1?portalon.jugador:0)
/** Por encima de esta apertura el hueco deja de frenar; por debajo, la hoja es sólida. */
export const PASA=.62
