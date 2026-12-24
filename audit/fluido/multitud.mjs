// node audit/fluido/multitud.mjs juego.html [50,100,250,500] → coste de CPU de la vida urbana según la población (Praza Maior, isométrica y a pie)
import {abrir,medir} from './arnes.mjs';import {LUGARES} from '../../fluido/escenarios.mjs'
for(const n of (process.argv[3]??'50,150,300,500').split(',').map(Number)){
 const {b,p,errores}=await abrir(process.argv[2],{prefs:{densidad:n}})
 await p.pose(LUGARES.plaza,{min:720});await p.asentar();await p.evaluate("for(let i=0;i<900;i++){__cap.wake();pintar(1,50)}")
 const r=await p.evaluate(()=>{const v=__cap.vida,a=v.actualizar,t=[];v.actualizar=function(...x){const s=performance.now();a.apply(this,x);t.push(performance.now()-s)};const f=[];for(let i=0;i<900;i++){__cap.wake();const s=performance.now();pintar(1);f.push(performance.now()-s)}
  const q=(l,k)=>+[...l].sort((a,b)=>a-b)[Math.floor(l.length*k)].toFixed(1),m=l=>+(l.reduce((a,b)=>a+b)/l.length).toFixed(2),d=v.datos35();return {vecinos:d.personas.length,fuera:d.personas.filter(x=>!x.dentro).length,vehiculos:d.vehiculos.length,vida:{media:m(t),p95:q(t,.95),p99:q(t,.99),max:q(t,.9999)},fotograma:{media:m(f),p95:q(f,.95),p99:q(f,.99)},sim:+(d.simMs/d.pasos).toFixed(2)}})
 console.log(n,JSON.stringify(r),errores.slice(0,2));await b.close()}
