// Blanco de la cámara en metros locales. Trayectoria de cámara, sin afirmar transitabilidad peatonal.
export const ruta391={id:'viveiro-iso-1',duracionMs:30000,min:960,clima:0,a:-.6,elev:.56,v:40,
 puntos:[[0,0],[0,16],[-20,120],[-59,310],[-64,399],[-71,488],[-70.76,519.36]]}
const longitudes=ruta391.puntos.map(([x,z],i,p)=>i?Math.hypot(x-p[i-1][0],z-p[i-1][1]):0)
const total=longitudes.reduce((a,b)=>a+b,0)
export function posicion391(fraccion){
 let d=Math.max(0,Math.min(1,fraccion))*total
 const p=ruta391.puntos
 for(let i=1;i<p.length;i++){
  if(d<longitudes[i]){
   const f=d/longitudes[i]
   return p[i-1].map((x,j)=>x+(p[i][j]-x)*f)
  }
  d-=longitudes[i]
 }
 return [...p.at(-1)]
}
