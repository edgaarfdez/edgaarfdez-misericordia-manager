// Extrae de los generadores de fachada los puntos reales donde se puede apoyar una pieza: balcones, portales, machones libres y faldones.
//   node --max-old-space-size=5500 rescate44/fuente/anclas.mjs /tmp/anclas44.json
// Los generadores no se modifican: los avisos se inyectan solo en esta compilación de trabajo.
import fs from 'node:fs'
globalThis.__a44=[]
const antes=fs.readFileSync('audit/escena29.mjs','utf8'),inyecta=`
 api.onLoad({filter:/[/]constructivo\\.js$/},args=>{let s=read(args.path,'utf8')
  const pon=(a,b)=>{if(!s.includes(a))throw Error('Cambió constructivo.js: '+a);s=s.replace(a,b)}
  pon("losa(l,bw,y+.08,.56);","losa(l,bw,y+.08,.56);__a44.push({t:'balcon',id,k:b.cota,w:bw,p:pt(l,y+.08,.56),q:pt(l,y+.08,1.56),l,y,cierre,viejo});")
  pon("losa((a+e)/2,e-a,y+.08,.78);","losa((a+e)/2,e-a,y+.08,.78);__a44.push({t:'balcon',id,k:b.cota,w:e-a,p:pt((a+e)/2,y+.08,.78),q:pt((a+e)/2,y+.08,1.78),l:(a+e)/2,y,cierre,viejo});")
  pon("puerta(l,aw,e,ht-hr,-p,medio,hr)","puerta(l,aw,e,ht-hr,-p,medio,hr);__a44.push({t:'portal',id,k:b.cota,w:aw,ht,l,y:e,clase:c,viejo,p:pt(l,e,0),q:pt(l,e,1)})")
  pon(" zocalo();remate()"," zocalo();remate();{const W=[];for(let x=.3;x<=L-.3;x+=.15)W.push([+x.toFixed(2),pt(x,F.g(x),0),F.g(x)]);__a44.push({t:'muro',id,k:b.cota,L,top,h,step,y0,viejo,n:n+':'+j,q0:pt(L/2,F.g(L/2),0),q1:pt(L/2,F.g(L/2),1),huecos:huecos.map(v=>v.map(z=>+z.toFixed(2))),galeria:filas.map(f=>/[Gg^]/.test(f)),base,W})}")
  pon("export function cubierta(b,{p,s,r,top,id,vuelo,madera}){\\n if(!r?.length||p.length<3)return","export function cubierta(b,{p,s,r,top,id,vuelo,madera}){\\n if(!r?.length||p.length<3)return\\n __a44.push({t:'cubierta',id,k:b.cota,r,top,ano:ano(id)})")
  return {contents:s}})
`
const s=antes.replace("api.onLoad({filter:/[/]urban\\.js$/}",inyecta+" api.onLoad({filter:/[/]urban\\.js$/}")
if(s===antes)throw Error('Cambió audit/escena29.mjs')
fs.writeFileSync('audit/.escena44.mjs',s)
let m;try{m=await import('../../audit/.escena44.mjs')}finally{fs.unlinkSync('audit/.escena44.mjs')}
const {district,mapData,extra,replaced}=m;__a44.length=0
for(const o of [...mapData.buildings,...extra.models,['r2588568',[],294,560],['r8113888',[],-297.56,667.3],['r2627706',[],-158.41,623.74],['r2627707',[],-215.62,538.27]]){
 const row=o.slice(),id=row[0];if(replaced.has(id)||['151332587','151229065','151228821'].includes(id))continue
 if(extra.levels[id]){row[5]=extra.levels[id];row[4]=row[5]*3+.6}
 district([row],2).traverse(q=>q.geometry?.dispose())
}
fs.writeFileSync(process.argv[2],JSON.stringify(__a44));const c={};for(const a of __a44){c[a.t]=(c[a.t]||0)+1;if(!Number.isFinite(a.k))c[a.t+'_sin_cota']=(c[a.t+'_sin_cota']||0)+1}console.log(c)
process.exit(0)
