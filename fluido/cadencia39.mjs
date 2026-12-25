// Ritmo de imagen: límite elegido por el jugador, frecuencia real de la pantalla y ahorro. Módulo puro, con pruebas.
export const LIMITES=[0,30,60,90,120]            // 0 = el de la pantalla
export const ENERGIA=['equilibrado','eficiencia','maximo']
export function crearCadencia(){
 let pantalla=16.67,crudos=[],previo=0,siguiente=0,tope=0,energia='equilibrado',libre=true
 return {
  configurar({fps39=0,energia39='equilibrado'}={}){tope=LIMITES.includes(Number(fps39))?Number(fps39):0;energia=ENERGIA.includes(energia39)?energia39:'equilibrado'},
  /** Cada aviso de la pantalla, se dibuje o no. Estima su frecuencia con el intervalo corto típico. */
  latido(t){const d=t-previo;previo=t;if(d>2&&d<60){crudos.push(d);if(crudos.length>=40){crudos.sort((a,b)=>a-b);const p=crudos[8];pantalla=pantalla===16.67||p<pantalla?p:pantalla+(p-pantalla)*.2;crudos=[]}}},
  /** Límite vigente en imágenes por segundo (0 = sin límite propio). */
  limite({foco=true,pie=false}={}){
   if(!foco)return 15                                   // ventana visible sin foco: la ciudad sigue, la gráfica descansa
   if(energia==='eficiencia')return Math.min(tope||60,pie?60:30)
   return tope
  },
  /** ¿Toca dibujar en este aviso? Reparte los huecos sin acumular deriva. */
  toca(t,lim){
   if(!lim)return true
   const paso=1000/lim;if(t+.8<siguiente)return false      // .8 ms: el aviso puede llegar un pelo antes
   siguiente=Math.max(siguiente+paso,t+paso*.5);return true
  },
  /** Milisegundos por imagen a los que se ajusta la calidad automática: nunca más exigente que la pantalla. */
  objetivo(lim){const meta=lim||(energia==='maximo'?1000/pantalla:60);return Math.max(1000/meta,pantalla)},
  get hercios(){return Math.round(1000/pantalla)},get energia(){return energia},get tope(){return tope},libre
 }
}
