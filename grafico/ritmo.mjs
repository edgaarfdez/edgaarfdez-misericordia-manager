// Resolución adaptable: mantiene la fluidez bajando los píxeles internos por escalones, y los recupera cuando sobra tiempo.
// La interfaz y el lienzo no cambian de tamaño; solo la imagen 3D antes del suavizado final. Módulo puro, con pruebas.
export const ESCALAS=[1,.86,.74,.62]
export function crearRitmo({lento=26,holgado=19,ventana=24,espera=4000}={}){
 let n=0,suma=0,i=0,subir=espera,ultimo=-1e9,intento=-1e9
 return {
  get escala(){return ESCALAS[i]},
  // dt: milisegundos entre dos fotogramas pedidos seguidos. Las pausas (dibujo a demanda) no cuentan.
  medir(ahora,dt,seguido){
   if(!seguido||dt>220||dt<=0){n=suma=0;return i}
   suma+=dt;if(++n<ventana)return i
   const media=suma/n;n=suma=0
   if(media>lento&&i<ESCALAS.length-1&&ahora-ultimo>400){
    if(ahora-intento<3000)subir=Math.min(subir*2,60000) // el último ascenso no se sostuvo: tardar más en repetirlo
    i++;ultimo=ahora
   }else if(media<holgado&&i>0&&ahora-ultimo>subir){i--;ultimo=intento=ahora}
   return i
  },
  reiniciar(){n=suma=0;i=0;subir=espera;ultimo=intento=-1e9}
 }
}
