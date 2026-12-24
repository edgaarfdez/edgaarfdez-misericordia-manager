// Rasante del tablero del puente: módulo puro, lo usan el dibujo y el asiento de los peatones.
import city from '../city.json' with {type:'json'}
export const eje=city.bridge,S=[0];for(let i=1;i<eje.length;i++)S.push(S[i-1]+Math.hypot(eje[i][0]-eje[i-1][0],eje[i][1]-eje[i-1][1]))
export const LARGO42=S.at(-1)
const ang=j=>Math.atan2(eje[j+1][0]-eje[j][0],eje[j+1][1]-eje[j][1])
export function punto42(s,r,y){
 let i=0;while(i<S.length-2&&s>S[i+1])i++
 const [x,z]=eje[i],dx=eje[i+1][0]-x,dz=eje[i+1][1]-z,a=ang(i),t=(s-S[i])/(S[i+1]-S[i]),u=(a+ang(Math.max(0,i-1)))*(1-t)*.5+(a+ang(Math.min(S.length-2,i+1)))*t*.5
 return [x+t*dx+r*Math.cos(u),y,z+t*dz-r*Math.sin(u)]
}
const sm=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
export const CALZ=.061,ALTA=.46,BAJA=.198
export const media42=s=>4.15-.7*sm(s/16)                                      // semiancho de calzada: se estrecha al entrar en el puente
export const andar42=s=>BAJA+(ALTA-BAJA)*Math.min(sm((s-1.5)/8),sm((LARGO42-1-s)/6)) // cota de la acera
// Elevación de la acera respecto a la rasante que usa la simulación (0,198): solo corrige el dibujo de los peatones
export function alza42(x,z){if(z<310||z>490.6||x<-73||x>-52)return 0
 const s=z-eje[0][1],[c]=punto42(s,0,0);return Math.abs(x-c)<media42(s)-.2?0:andar42(s)-BAJA}
