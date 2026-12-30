// Atrio y escalinatas de San Francisco. Marco del levantamiento OSM 151229065 y del exterior/03. Metros de juego.
// 0.44 (Punto Cero): tres tramos, como en la realidad. Planta: ortofoto PNOA y triangulación desde dos puntos de la
// Avenida de Cervantes (Street View, ago 2026; ±0,5 m). Alturas: MDT del IGN, que recoge el rellano a 4,2 m.
//   T1 de la avenida al rellano, 13 peldaños en abanico · T2 del rellano al atrio, 9 · T3 del rellano a la avenida, calle arriba, 6
export const marcoSF={X0:74.22,Z0:616.82,A:-.23}
export const plazaSF={y:-1,u0:-10.5,u1:17,v0:-14}   // zona donde se mide la rasante media; fija la altura del templo y no cambia
const c=Math.cos(marcoSF.A),s=Math.sin(marcoSF.A)
export function mundoSF(u,v){
 return [marcoSF.X0+c*u-s*v,marcoSF.Z0+s*u+c*v]
}
export function localSF(x,z){
 x-=marcoSF.X0;z-=marcoSF.Z0
 return [c*x+s*z,-s*x+c*z]
}
export function medianaSF(suelo){
 const h=[]
 for(let u=plazaSF.u0;u<=plazaSF.u1;u+=1.5)
  for(let v=plazaSF.v0;v<=-.5;v+=1.5)h.push(suelo(...mundoSF(u,v)))
 return h.sort((a,b)=>a-b)[h.length>>1]
}
export const losa=.05
// Cada tramo: borde de abajo (izquierda, derecha subiendo) y borde de arriba
export const TRAMOS=[
 {id:'T1',n:13,B:[[62.8,602.7],[60.5,604.2]],A:[[64.55,606.95],[61.3,608.35]]},
 {id:'T2',n:9,B:[[65.0,607.75],[65.65,613.65]],A:[[68,608.35],[68,612.35]]},
 {id:'T3',n:6,B:[[65.05,615.75],[61.55,615.55]],A:[[64.95,613.7],[61.45,613.5]]}]
export const RELLANO=[[61.3,608.35],[64.55,606.95],[65.0,607.75],[65.65,613.65],[64.95,613.7],[61.45,613.5]]
export const ATRIO44=[[68,597.3],[83,598.8],[82.2,602.2],[82.35,614.9],[68.4,618.2],[68.9,616],[68,612.35]]
export const PELDANOS={u0:-6.3,u1:10.6,fondo:.4,n:6}   // grada ante la fachada, seis peldaños a la portada
const mez=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
export const borde=(t,k)=>[mez(t.B[0],t.A[0],k),mez(t.B[1],t.A[1],k)]
// Avance 0..1 dentro del tramo: recta que une los dos laterales a la misma fracción y pasa por el punto
export function avance(t,x,z,margen=0){
 const f=k=>{const [a,b]=borde(t,k);return (b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0])}
 const f0=f(0),f1=f(1),r=1/t.n*.02;if(f0*f1>0&&Math.min(Math.abs(f0),Math.abs(f1))>r)return null
 let lo=0,hi=1;if(f0*f1>0)lo=hi=Math.abs(f0)<Math.abs(f1)?0:1;else for(let i=0;i<26;i++){const m=(lo+hi)/2;if(f(m)*f0>0)lo=m;else hi=m}
 const k=(lo+hi)/2,[a,b]=borde(t,k),L=Math.hypot(b[0]-a[0],b[1]-a[1]),w=((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/L
 return w>=margen&&w<=L-margen?k:null
}
export function dentroSF(P,x,z){let ok=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[e,d]=P[j];if((b>z)!==(d>z)&&x<(e-a)*(z-b)/(d-b)+a)ok=!ok}return ok}
// y: cota del atrio. G(u,v): terreno. Las cotas de calle salen del punto medio del borde de abajo.
export function perfilSF(y,G){
 const pie=t=>{const [a,b]=t.B;return Math.min(...[.25,.5,.75].map(k=>G(...localSF(...mez(a,b,k)))))+losa},rellano=y-1.395
 const cotas={T1:[pie(TRAMOS[0]),rellano],T2:[rellano,y],T3:[y-2.3,rellano]}
 return {y,rellano,cotas,calle:cotas.T1[0],n:TRAMOS[0].n,rise:(rellano-cotas.T1[0])/TRAMOS[0].n,tramos:TRAMOS.map(t=>({...t,y0:cotas[t.id][0],y1:cotas[t.id][1],rise:(cotas[t.id][1]-cotas[t.id][0])/t.n}))}
}
export function pisadaSF(p,x,z){
 if(x<59||x>90||z<595||z>622)return
 for(const t of p.tramos){const k=avance(t,x,z);if(k!==null&&k<1)return t.y0+t.rise*Math.min(t.n,1+Math.floor(k*t.n+1e-9))}
 if(dentroSF(RELLANO,x,z))return p.rellano
 const [u,v]=localSF(x,z)
 if(dentroSF(ATRIO44,x,z)||v>-2.6&&v<=-.01&&u>PELDANOS.u0&&u<PELDANOS.u1)
  return p.y+(u>PELDANOS.u0&&u<PELDANOS.u1&&v>=-2.4?Math.min(6,1+Math.floor((v+2.4)/PELDANOS.fondo))/6:0)
}
// Balaustradas, muros y pretiles, con radio de paso de 30 cm más su semigrueso
export const MUROS44=[
 [[60.5,604.2],[61.15,608.2],.46],[[61.15,608.2],[61.35,613.5],.46],[[61.35,613.5],[61.5,615.6],.46],   // avenida
 [[61.9,598.2],[62.85,603],.5],[[62.85,603],[64.7,607],.5],[[64.7,607],[68,608.3],.5],                 // arriate de la hiedra
 [[68,597.4],[68,608.15],.56],[[65.75,613.85],[67,612.75],.46],[[67,612.75],[68,612.5],.46],[[68,612.5],[68.9,616],.46],[[68.9,616],[68.42,618],.46],
 [[65.2,613.95],[65.3,619.6],.5],[[82.25,602.2],[82.4,614.8],.56]]
export function barreraSF(p,x,z){
 for(const [[a,b],[e,d],r] of MUROS44){const u=e-a,w=d-b,k=Math.max(0,Math.min(1,((x-a)*u+(z-b)*w)/(u*u+w*w)));if(Math.hypot(x-a-k*u,z-b-k*w)<r)return true}
 return false
}
// Recorrido a pie: acera de la avenida, T1, rellano, T2 y atrio. [x,z,y]; y ausente = terreno
export function caminoSF(p){
 const r=[[45,589.6],[50,589.6],[54,590],[55,593],[55,597],[57.2,600],[60.9,602.5]],eje=(t,k)=>{const [a,b]=borde(t,k);return mez(a,b,.5)}
 for(const [i,t] of p.tramos.slice(0,2).entries()){
  for(let j=0;j<=t.n;j++){const [x,z]=eje(t,j/t.n);r.push([x,z,t.y0+t.rise*j])}
  if(!i)r.push([63.4,609.6,p.rellano],[64.3,610.5,p.rellano])
 }
 r.push([69.6,610.1,p.y]);return r
}
// Hundimiento del terreno del MDT bajo la obra: el modelo digital alisa el muro y lo derrama 1,5 m sobre la avenida
export function hundidoSF(suelo,p){
 const calle=z=>suelo(59.3,z)
 return (x,z)=>{
  if(x<59.3||x>84||z<596||z>622)return 0
  const h=suelo(x,z);let q
  for(const t of p.tramos){const k=avance(t,x,z);if(k!==null)q=Math.min(q??9e9,t.y0+(t.y1-t.y0)*k-.16)}
  if(q===undefined&&dentroSF(RELLANO,x,z))q=p.rellano-.2
  if(q===undefined&&(dentroSF(ATRIO44,x,z)||x>82&&x<83.4&&z>597&&z<615.5))q=p.y-.2
  if(q===undefined&&z>602.5&&z<619&&x<61.5+(z>615.5?(z-615.5)*0:0)){const s=x-59.3;q=calle(z)+s*.03}
  if(q===undefined&&z>=615.4&&z<620&&x>=61.5&&x<65.1)q=p.y-2.3-.06+(z-615.75)*-.05
  return q===undefined?0:Math.max(0,h-q)
 }
}
