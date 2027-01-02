// node audit/fluido/perfil.mjs juego.html [arranque|iso:plaza|pie:plaza|travesia|subidas:puente] → funciones que más tiempo propio y total consumen (usar compilación sin minificar)
import {abrir,medir} from './arnes.mjs';import {LUGARES} from '../../fluido/escenarios.mjs'
const [html,que='pie:plaza',top='28']=process.argv.slice(2),[modo,lugar]=que.split(':')
const {b,p}=await abrir(html,{}),c=await p.context().newCDPSession(p)
if(modo==='arranque'){await p.goto('about:blank');}
else{const l=LUGARES[lugar??'plaza'];if(modo==='pie'||modo==='travesia'||modo==='subidaspie'){await p.aPie();await p.pose(l,{modo:'pie'})}else await p.pose(l);await p.asentar();await p.evaluate('for(let i=0;i<120;i++){__cap.wake();pintar(1)}')}
if(modo.startsWith('subidas')){
 console.log(await p.evaluate(()=>{const G=WebGL2RenderingContext.prototype,m=new Map(),a=[];for(const k of ['bufferData','bufferSubData','texSubImage2D','texImage2D']){const o=G[k];G[k]=function(...x){const d=x.find(v=>ArrayBuffer.isView(v)),n=d?.byteLength??0;if(n>2000){const e=new Error().stack.split('\n').slice(2,9).map(s=>s.trim().split(' ')[1]).join('<'),K=k+' '+n+' '+e;m.set(K,(m.get(K)??0)+1)}return o.apply(this,x)}}
  const S=__cap.scene;S.traverse(o=>{for(const [k,t] of Object.entries(o.geometry?.attributes??{})){t.__v=t.version}if(o.instanceMatrix)o.instanceMatrix.__v=o.instanceMatrix.version});const N=30;for(let i=0;i<N;i++){__cap.wake();pintar(1)}
  const v=[];S.traverse(o=>{let r=o.name,q=o.parent;while(q&&q!==S){r=q.name+'/'+r;q=q.parent}for(const [k,t] of Object.entries(o.geometry?.attributes??{}))if(t.version-(t.__v??0)>1)v.push([r,k,t.version-t.__v,t.array.byteLength/1024|0,JSON.stringify(t.updateRanges)])})
  return JSON.stringify({sub:[...m].map(([k,n])=>[k,n/N]).sort((x,y)=>parseInt(y[0].split(' ')[1])*y[1]-parseInt(x[0].split(' ')[1])*x[1]).slice(0,12),v},null,1)}));await b.close();process.exit()}
await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:200});await c.send('Profiler.start')
if(modo==='arranque'){await p.goto('file://'+process.cwd()+'/'+html+'#medir');await p.waitForFunction("(d=>!d.mundo||d.mundo==='listo')(document.documentElement.dataset)&&document.querySelector('[data-id=new]')",null,{polling:100});await p.evaluate("pintar(1,50);pulsar('new');document.querySelector('[data-id=modo-iso]')?.click();document.querySelector('[data-id=empezar]')?.click();pulsar('skip');pintar(3,17)")}
else if(modo==='travesia')await p.evaluate(()=>{const v=[[0,16],[-20,120],[-64,310],[-64,490],[-71,530],[-51,575],[-31,612],[60,620]],c=__cap;for(let i=0;i<1200;i++){const f=i/1200*(v.length-1),k=Math.floor(f),u=f-k,a=v[k],b=v[Math.min(k+1,v.length-1)],x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u;c.tercera.pos.set(x,c.suelo(x,z),z);c.wake();pintar(1)}})
else await p.evaluate('for(let i=0;i<400;i++){__cap.wake();pintar(1)}')
const {profile:f}=await c.send('Profiler.stop'),N=new Map(f.nodes.map(n=>[n.id,n])),dt=f.timeDeltas,self=new Map(),tot=new Map(),padre=new Map();for(const n of f.nodes)for(const h of n.children??[])padre.set(h,n.id)
const nom=n=>`${n.callFrame.functionName||'(anónima)'}:${n.callFrame.lineNumber+1}`;let T=0
f.samples.forEach((id,i)=>{const d=dt[i]/1000,n=N.get(id);if(n.callFrame.functionName==='(idle)')return;T+=d;self.set(nom(n),(self.get(nom(n))??0)+d);const visto=new Set();for(let k=id;k;k=padre.get(k)){const m=nom(N.get(k));if(!visto.has(m)){visto.add(m);tot.set(m,(tot.get(m)??0)+d)}}})
const pon=(t,m)=>{console.log('\n'+t);for(const [k,v] of [...m].sort((a,b)=>b[1]-a[1]).slice(0,+top))console.log(v.toFixed(0).padStart(7)+' ms '+(v/T*100).toFixed(1).padStart(5)+' %  '+k)}
console.log('total',T.toFixed(0));pon('PROPIO',self);pon('TOTAL',tot);await b.close()
