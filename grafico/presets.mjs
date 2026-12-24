// Perfiles gráficos. Cada ajuste puede cambiarse por separado; un perfil es solo un punto de partida.
// nivel 0 Bajo · 1 Medio · 2 Alto · 3 Ultra
export const AJUSTES={
 sombras38:['Sombras',['No','Básicas','Suaves','Penumbra física']],
 reflejos38:['Reflejos',['Cielo','Cielo y ría','Ría y charcos','Máximos']],
 vegetacion38:['Vegetación',['Simple','Media','Completa','Máxima']],
 distancia38:['Distancia de visión',['Corta','Media','Larga','Total']],
 texturas38:['Texturas',['256','512','512 con mezcla','1024']],
 post38:['Postprocesado',['Mínimo','Suavizado','Suavizado y oclusión','Completo']],
 resolucion38:['Resolución',['80 %','90 %','100 %','Nativa','65 %']],
 suavizado38:['Suavizado de bordes',['Solo final','2 muestras','2 muestras','4 muestras']],
 agua38:['Agua',['Sencilla','Media','Completa','Máxima']],
 clima38:['Lluvia y charcos',['Ligera','Media','Completa','Máxima']],
 lejanos38:['Animación a distancia',['Muy cerca','Cerca','Media','Lejos']]
}
// «Muy bajo» conserva edificios, ventanas, balcones, vecinos y tráfico: solo renuncia a sombras, muestras y píxeles.
export const PERFILES={
 minimal:{sombras38:0,reflejos38:0,vegetacion38:0,distancia38:0,texturas38:0,post38:0,resolucion38:4,suavizado38:0,agua38:0,clima38:0,lejanos38:0},
 low:   {sombras38:1,reflejos38:0,vegetacion38:0,distancia38:0,texturas38:0,post38:0,resolucion38:0,suavizado38:1,agua38:0,clima38:0,lejanos38:0},
 medium:{sombras38:1,reflejos38:1,vegetacion38:1,distancia38:1,texturas38:1,post38:1,resolucion38:1,suavizado38:2,agua38:1,clima38:1,lejanos38:1},
 high:  {sombras38:2,reflejos38:2,vegetacion38:2,distancia38:2,texturas38:2,post38:2,resolucion38:2,suavizado38:2,agua38:2,clima38:2,lejanos38:2},
 ultra: {sombras38:3,reflejos38:3,vegetacion38:3,distancia38:3,texturas38:3,post38:3,resolucion38:3,suavizado38:3,agua38:3,clima38:3,lejanos38:3}
}
const NIVEL={minimal:0,low:0,medium:1,high:2,ultra:3}
const c=(n,k)=>Math.max(0,Math.min(AJUSTES[k][1].length-1,n|0))
export function resolver(q,op={}){
 const base=PERFILES[q]??PERFILES.high,propio=op.perfil38==='custom',r={}
 for(const k in AJUSTES)r[k]=c(propio&&op[k]!=null?op[k]:base[k],k)
 // El nivel del sombreador sigue a texturas y postproceso: un perfil a medida nunca queda incoherente
 const nivel=propio?Math.round((r.texturas38+r.post38+r.reflejos38)/3):NIVEL[q]??2
 return {q,...r,nivel,
  calidad:{nivel,texturas:r.texturas38,sombras:r.sombras38,reflejos:r.reflejos38,vegetacion:r.vegetacion38,post:r.post38,msaa:[0,2,2,4][r.suavizado38],agua:r.agua38,clima:r.clima38,lejanos:r.lejanos38},
  escala:[.8,.9,1,1,.65][r.resolucion38],adaptable:Number(op.adaptable38??1)>0,tope:[900e3,1.4e6,2.2e6,8.4e6,900e3][r.resolucion38],dpr:[1,1.25,1.5,2,1][r.resolucion38],
  // Detalle completo de fachada: distancia al centro y zoom máximo a los que se conserva
  fino:[[95,130],[150,220],[240,330],[1e4,1e4]][r.distancia38],alcance:[1,1.1,1.25,1.5][r.distancia38]}
}
