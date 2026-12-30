// Mide a los vecinos en marcha, sin gráficos: saltos de posición, quietos en la calle y rutas fallidas.
// node audit/jugabilidad/ciudadanos.mjs [minutos simulados] [hora inicial]
import {city,json,suelo} from '../escena29.mjs'
import {validar} from '../../rutas32.mjs'
import {escalinata} from '../../portales36.mjs'
import {vecinos} from '../../vecinos35.mjs'
import {fresh} from '../../simulation.mjs'
import {avanzar} from '../../ciudad34.mjs'
import {circulacion35} from '../../trafico35.mjs'
const minutos=+(process.argv[2]??10),hora=+(process.argv[3]??12)
const base=city.redPeatonal(),r=validar(base,json('pasos32.json'));escalinata(r,suelo)
const s=fresh();Object.assign(s.ciudad,{min:hora*60,vel:1,clima:0})
const g=vecinos(r,null,172,base.bloqueo),c=circulacion35(undefined,60,[],suelo,r)
const H=.05,pasos=Math.round(minutos*60/H),reg=new Map(),saltos=[],quietos=new Map()
for(let i=0;i<pasos;i++){
 const j=avanzar(s,H),vial={luz:j.luzVial,lluvia:j.lluvia,festivo:j.festivo,verano:j.verano,vecinos:g.gente,traficoMeta:60,transporte:c.servicioBus.bus,muelle:c.parking.lista}
 g.paso(H,j,null,c.autos,172,vial)
 c.paso(H,j.hora,g.gente.filter(n=>!n.dentro).map(n=>n.a),null,true,vial)
 for(const n of g.gente){
  const p=n.a.punto;let q=reg.get(n.id)
  if(n.dentro){reg.delete(n.id);continue}
  if(!q){reg.set(n.id,{x:p.x,z:p.z,ax:p.x,az:p.z,desde:i});continue}
  const d=Math.hypot(p.x-q.x,p.z-q.z)
  if(d>.6)saltos.push({id:n.id,d:+d.toFixed(2),t:i*H,estado:n.estado,fase:n.fase})
  q.x=p.x;q.z=p.z
  if(n.sentado||Math.hypot(p.x-q.ax,p.z-q.az)>.8){q.ax=p.x;q.az=p.z;q.desde=i}
  else{const t=(i-q.desde)*H;if(t>60){const v=quietos.get(n.id)??{t:0};if(t>v.t)quietos.set(n.id,{t,estado:n.estado,fase:n.fase,sentado:!!n.sentado,x:+p.x.toFixed(1),z:+p.z.toFixed(1),actividad:n.actividad,bloqueo:+(n.bloqueo||0).toFixed(1)})}}
 }
}
const agrupa=(l,k)=>l.reduce((o,x)=>(o[k(x)]=(o[k(x)]??0)+1,o),{})
const fuera=g.gente.filter(n=>!n.dentro)
console.log(JSON.stringify({censo:g.gente.length,enLaCalle:fuera.length,estados:agrupa(fuera,n=>n.estado),
 saltos:saltos.length,saltosPorEstado:agrupa(saltos,x=>x.estado),ejemploSaltos:saltos.slice(0,6),
 quietosMas60s:quietos.size,quietosPorEstado:agrupa([...quietos.values()],x=>x.estado+'/'+x.fase+(x.sentado?' sentado':'')),
 peores:[...quietos.entries()].filter(([,v])=>!v.sentado).sort((a,b)=>b[1].t-a[1].t).slice(0,8),metricas:g.metricas},null,1))
