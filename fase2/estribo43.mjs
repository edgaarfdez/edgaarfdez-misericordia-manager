// Estribo este del puente, acera de poniente (0.38.3). Entre el final del tablero (z 489,8) y el paso de peatones (z 497) faltaba el
// pavimento: se veía el hueco sobre el paso inferior y los vecinos flotaban o se hundían hasta 25 cm. Módulo puro: dibujo y asiento.
const PERFIL=[[489.75,1.185],[491.6,1.245],[492.6,1.215],[493.4,1.175],[494.1,1.1],[495,.965],[496,.79],[497.05,.6]]
const RED=[[490.071,1.153],[495.65,.785],[497.15,.687]]   // cota de la red peatonal en este tramo
const en=(P,z)=>{let i=1;while(i<P.length-1&&z>P[i][0])i++;const [a,b]=[P[i-1],P[i]],t=Math.max(0,Math.min(1,(z-a[0])/(b[0]-a[0])));return a[1]+(b[1]-a[1])*t}
export const losa43=z=>en(PERFIL,z)
export const cubre43=(x,z)=>x>-71.62&&x<-70.3&&z>489.8&&z<497.05
/** Lo que hay que bajar el dibujo de un peatón para que pise la losa. */
const vado43=(x,z)=>x>-72.3&&x<-70.3&&z>=497.05&&z<497.75   // primer metro del paso de peatones, ya en la calzada
export const toca43=(x,z)=>cubre43(x,z)||vado43(x,z)
export const asiento43=(x,z)=>cubre43(x,z)?en(RED,z)-losa43(z):vado43(x,z)?.135:0
export const EXTREMO43={x0:-71.56,x1:-70.44,x2:-69.86,PERFIL}
