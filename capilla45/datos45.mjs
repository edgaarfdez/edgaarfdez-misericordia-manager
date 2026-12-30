// Cotas del interior (fase 4) en coordenadas de la capilla: y=0 es el suelo de la nave, −z el altar, +x la Epístola (derecha mirando al altar).
// Las medidas son las de la reconstrucción de la fase 3–4: estimadas por fotogrametría sobre una nave de 6,70 m de ancho.
export const BAJA=-1.05      // la nave real queda por debajo de la calle: el umbral modelado (0,69 m) pasa a coincidir con la acera
export const UMBRAL=.69, CX=-.1225
export const PUERTA_CANCEL={x0:-.02,x1:.88,y1:2.375,z:8.0}   // hoja del cancel junto al pilar (fotoesfera de 2018: luz por ese canto)
export const BANCO=[.4,0,7.36,2.54,1.2,7.96], CORRE_BANCO=.45
// Cajas de colisión [x0,y0,z0,x1,y1,z1]; prismas en planta [[x,z]…]. Solo frenan; no se dibujan.
export const CAJAS=[
 [-3.6,-.3,-.35,3.4,0,8.42],[-3.9,-.3,-8.5,3.9,.15,-.35],[-3.1,-.3,8.4,2.9,0,9.75],
 ...[0,1,2,3].flatMap(k=>[[.2,0,8.33+.27*k,2.72,.1725*(k+1),9.75],[-2.95,0,8.33+.27*k,-.45,.1725*(k+1),9.75]]),
 [-3.95,0,.1,-3.47,6,8.45],[3.23,0,.1,3.8,6,8.45],
 [-3.95,0,-1.05,-2.86,6,.27],[2.62,0,-1.05,3.9,6,.27],[-3.52,0,3.97,-3.2,6,4.75],[2.96,0,3.97,3.3,6,4.75],
 [-2.95,0,-.64,2.72,3,-.46],[-3.9,0,-8.5,-3.55,6,-1],[3.68,0,-8.5,4,6,-1],[-3.9,0,-8.5,4,6,-8.1],
 [-.4,0,8.39,.155,4.5,9.6],[-3.5,0,8.39,-2.95,4.5,9.6],[2.755,0,8.39,3.3,4.5,9.6],[-2.7,.6,9.15,-.8,3.6,9.35],
 [.88,0,7.97,3.3,4.1,8.08],
 [-3.5,0,4.94,-2.9,1.08,7.3],[.87,0,7.4,2.93,.96,7.92],[2.56,0,.38,3.26,1.07,1.22],
 ...[[.06,.86],[1.12,1.9],[2.06,2.86],[2.96,3.76],[3.96,5.56],[5.76,6.56]].map(([a,b])=>[-2.8,0,a,-1.04,.97,b]),
 ...[[.92,1.7],[1.96,2.76],[3.1,3.9],[4.1,4.9],[5.18,5.98]].map(([a,b])=>[.16,0,a,2.66,.97,b])]
export const PRISMAS=[[[.155,8.39],[.675,9.16],[.675,9.7],[.155,9.7]],[[2.755,8.39],[2.355,9.16],[2.355,9.7],[2.755,9.7]],[[-.4,8.39],[-.92,9.16],[-.92,9.7],[-.4,9.7]],[[-2.95,8.39],[-2.6,9.16],[-2.6,9.7],[-2.95,9.7]]]
/** Huella interior: dentro se camina por la nave; fuera, por la calle. */
export const dentro=(x,z)=>x>-4&&x<4&&z>-9&&z<9.42
