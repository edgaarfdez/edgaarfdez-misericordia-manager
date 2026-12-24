// node audit/fluido/medir.mjs juego.html salida.json [--q=high] [--solo=plaza,puente] [--pie] [--n=240]
import {abrir,medir} from './arnes.mjs';import {LUGARES,PANORAMICA} from '../../fluido/escenarios.mjs';import fs from 'node:fs'
const [html,sal,...o]=process.argv.slice(2),op=k=>o.find(a=>a.startsWith('--'+k+'='))?.split('=')[1],q=op('q')??'high',n=+(op('n')??240),solo=op('solo')?.split(',')
const {b,p,arranque,errores}=await abrir(html,{q}),R={html,q,entorno:'CPU del hilo principal, dibujo WebGL anulado',arranque,filas:{}}
const fila=(k,r)=>{R.filas[k]=r;console.log(k.padEnd(20),`media ${r.media} p95 ${r.p95} p99 ${r.p99} máx ${r.max} | llamadas ${r.llamadas} tri ${r.triMil}k | subidos ${r.KBsubidos}KB basura ${r.basuraKB}KB`,JSON.stringify(r.pases))}
console.log('arranque ms',arranque)
const L=Object.entries(LUGARES).filter(([k])=>!solo||solo.includes(k))
for(const [k,l] of L){await p.pose(l);await p.asentar();fila('iso '+k,await medir(p,n))}
if(!solo){await p.pose(PANORAMICA);await p.asentar();fila('iso panorámica',await medir(p,60))}
await p.pose(LUGARES.plaza);await p.asentar();await p.aPie()
for(const [k,l] of L){await p.pose(l,{modo:'pie'});await p.asentar();fila('pie '+k,await medir(p,n,"c.tercera.puntero;"))}
if(!solo||o.includes('--travesia')){ // travesía de extremo a extremo andando deprisa: carga de sectores
 const via=[[0,16],[-20,120],[-64,310],[-64,490],[-71,530],[-51,575],[-31,612],[60,620]]
 await p.evaluate(v=>{window.__via=v},via);await p.pose({pie:[0,16,0]},{modo:'pie'});await p.asentar()
 fila('pie travesía',await medir(p,1200,"const v=__via,f=i/1200*(v.length-1),k=Math.floor(f),u=f-k,a=v[k],b=v[Math.min(k+1,v.length-1)];c.tercera.pos.set(a[0]+(b[0]-a[0])*u,c.suelo(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u),a[1]+(b[1]-a[1])*u)"))
}
R.errores=errores;fs.writeFileSync(sal,JSON.stringify(R,null,1));if(errores.length)console.log(errores.slice(0,5));await b.close()
