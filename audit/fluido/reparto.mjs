// node audit/fluido/reparto.mjs juego.html salida.json · quién genera las llamadas de dibujo en cada vista a pie
import {abrir} from './arnes.mjs';import {LUGARES} from '../../fluido/escenarios.mjs';import fs from 'node:fs'
const [html,sal]=process.argv.slice(2),{b,p}=await abrir(html,{}),R={}
await p.pose(LUGARES.plaza);await p.asentar();await p.aPie()
for(const k of ['estacion','puente','noriega','plaza','capilla']){await p.pose(LUGARES[k],{modo:'pie'});await p.asentar();await p.evaluate('for(let i=0;i<60;i++){__cap.wake();pintar(1)}')
 R[k]=await p.evaluate(()=>{const S=__cap.scene,m=new Map(),deshacer=[]
  S.traverse(o=>{if(!o.isMesh&&!o.isLine&&!o.isPoints)return;const prop=Object.prototype.hasOwnProperty.call(o,'onBeforeRender'),ant=o.onBeforeRender
   o.onBeforeRender=function(...a){let n=[],q=this;while(q&&q!==S){if(q.name)n.unshift(q.name.replace(/\d+/g,'#'));q=q.parent}
    const key=(n.slice(0,3).join('/')||('(sin nombre) '+this.type+' '+[].concat(this.material)[0]?.type+' '+(this.geometry.attributes.position.count)))+(this.isSkinnedMesh?' [esqueleto]':this.isInstancedMesh?' [instancias]':'')
    const g=a[3]??this.geometry,t=(g.index?.count??g.attributes.position.count)/3*(this.isInstancedMesh?this.count:1);const v=m.get(key)??[0,0];v[0]++;v[1]+=t;m.set(key,v);return ant?.apply(this,a)}
   deshacer.push(()=>{if(prop)o.onBeforeRender=ant;else delete o.onBeforeRender})})
  __cap.wake();pintar(1);deshacer.forEach(f=>f());return Object.fromEntries(m)})}
fs.writeFileSync(sal,JSON.stringify(R));await b.close()
