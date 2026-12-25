// Resolución adaptable: mantiene la fluidez bajando los píxeles internos por escalones, y los recupera cuando sobra tiempo.
// Objetivo del proyecto en PC: 60 imágenes por segundo. La interfaz y el lienzo no cambian de tamaño; solo la imagen 3D antes del suavizado final. Módulo puro, con pruebas.
export const ESCALAS=[1,.86,.74,.62]
export function crearRitmo({lento=20.5,holgado=17.6,ventana=24,espera=4000}={}){
 let v=[],i=0,subir=espera,ultimo=-1e9,intento=-1e9
 return {
  get escala(){return ESCALAS[i]},
  // dt: milisegundos entre dos fotogramas pedidos seguidos. Las pausas (dibujo a demanda) no cuentan.
  medir(ahora,dt,seguido){
   if(!seguido||dt>500||dt<=0){v=[];return i}
   v.push(dt);if(v.length<ventana)return i
   const media=v.sort((a,b)=>a-b)[ventana>>1];v=[] // mediana: un tirón de carga aislado no baja la resolución
   if(media>lento&&i<ESCALAS.length-1&&ahora-ultimo>400){
    if(ahora-intento<3000)subir=Math.min(subir*2,60000) // el último ascenso no se sostuvo: tardar más en repetirlo
    i++;ultimo=ahora
   }else if(media<holgado&&i>0&&ahora-ultimo>subir){i--;ultimo=intento=ahora}
   return i
  },
  /** Milisegundos por imagen que se buscan (16,7 = 60 FPS). Los umbrales se mueven con él. */
  objetivo(ms){const l=ms*1.23,h=ms*1.056;if(Math.abs(l-lento)>.6){lento=l;holgado=h;v=[]}},
  reiniciar(){v=[];i=0;subir=espera;ultimo=intento=-1e9}
 }
}
