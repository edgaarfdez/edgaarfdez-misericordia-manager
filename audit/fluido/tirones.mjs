// node audit/fluido/tirones.mjs juego.html → los 14 fotogramas más lentos de la travesía y en qué se fueron (mediana de 1 pasada; ver --rep)
import {abrir} from './arnes.mjs';import {LUGARES} from '../../fluido/escenarios.mjs'
const {b,p,errores}=await abrir(process.argv[2],{})
await p.pose(LUGARES.plaza);await p.asentar();await p.aPie();await p.pose({pie:[0,16,0]},{modo:'pie'});await p.asentar()
const r=await p.evaluate(()=>{const c=__cap,A={},env=(o,k,n)=>{const f=o[k];o[k]=function(...a){const t=performance.now();try{return f.apply(this,a)}finally{A[n]=(A[n]??0)+performance.now()-t}}}
 env(c.city,'update','ciudad');env(c.grafico,'fotograma','grafico');env(c.grafico,'pintar','pintar');env(c.tercera,'fotograma','tercera');env(c.tercera.col,'preparar','colision');if(c.vida)env(c.vida,'actualizar','vida')
 const v=[[0,16],[-20,120],[-64,310],[-64,490],[-71,530],[-51,575],[-31,612],[60,620]],o=[]
 for(let i=0;i<1800;i++){const f=i/1800*(v.length-1),k=Math.floor(f),u=f-k,a=v[k],q=v[Math.min(k+1,v.length-1)],x=a[0]+(q[0]-a[0])*u,z=a[1]+(q[1]-a[1])*u;for(const n in A)A[n]=0;c.tercera.pos.set(x,c.suelo(x,z),z);c.wake();const t=performance.now();pintar(1);o.push({i,ms:performance.now()-t,...A})}
 const s=[...o].sort((a,b)=>b.ms-a.ms),R=(x)=>Object.fromEntries(Object.entries(x).map(([k,v])=>[k,+v.toFixed(1)])),m=k=>+(o.reduce((a,b)=>a+b[k],0)/o.length).toFixed(2)
 const q=f=>+s[Math.floor(o.length*(1-f))].ms.toFixed(1)
 return {peores:s.slice(0,14).map(R),medias:Object.fromEntries(Object.keys(o[0]).slice(1).map(k=>[k,m(k)])),p50:q(.5),p95:q(.95),p99:q(.99),p999:q(.999),mas16:o.filter(x=>x.ms>16.7).length,mas33:o.filter(x=>x.ms>33).length}})
for(const x of r.peores)console.log(JSON.stringify(x));delete r.peores;console.log(JSON.stringify(r),errores.slice(0,3));await b.close()
