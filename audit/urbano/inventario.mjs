// Inventario por inmueble: geometría (validada por el auditor) y documentación (foto) por separado.
// node audit/urbano/inventario.mjs auditoria.json → resultados/inmuebles.csv, resultados/fachadas_provisionales.json
import {readFileSync,writeFileSync} from 'node:fs'
const lee=f=>JSON.parse(readFileSync(f)),A=lee(process.argv[2]),F=lee('fachadas_doc.json'),PL=lee('audit/urbano/documental/plantas.json'),R='audit/urbano/resultados/'
const viejo=new Map(readFileSync(R+'inmuebles.csv','utf8').trim().split('\n').slice(1).map(l=>l.split(';')).map(q=>[q[0],q]))
const plantas=new Map();for(const p of PL)if(!plantas.has(p.id))plantas.set(p.id,p)
const P={};for(const p of lee(R+'navegacion.json').puertas)(P[p.id]??=[]).push(p.estado)
const lados=lee('audit/urbano/documental/lados_fase1.json')
const doc=id=>{const f=F[id];if(!f)return ['sin foto','tipología del modelo anterior, provisional'];const duda=f.l.some(l=>l.duda);if(!f.l.length)return ['foto propia','sin fachada que transcribir'];return f.o==='foto'?duda?['foto propia','composición contrastada; número de plantas dudoso en la foto']:['foto propia','composición contrastada']:['vista parcial','composición parcial desde la foto de una parcela vecina']}
const txt=i=>Object.entries(i).map(([k,n])=>k+' '+n).join(' + ')
const filas=[['id','cuadricula','nombre','x','z','desnivel_m','zona','gravedad_antes','incidencias_antes','gravedad_fase1','gravedad_fase2','incidencias_fase2','puertas','puertas_conectadas','ref_catastro','evidencia','alcance_documental','plantas_catastro','plantas_foto','plantas_modelo']]
const c={}
for(const r of A.inmuebles){
 const v=viejo.get(r.id)||[],nuevo=v.length>13,[e,al]=r.protegido?['protegido','no intervenido']:doc(r.id),p=plantas.get(r.id),q=P[r.id]||[]
 if(!r.protegido)c[e+' · '+al]=(c[e+' · '+al]||0)+1
 filas.push([r.id,r.celda||'borde del atlas',r.nombre,r.x,r.z,r.desnivel,r.protegido?'protegida':'autorizada',v[7]??'',nuevo?v[8]:v[9]??'',nuevo?v[9]:v[8]??'',r.grado,txt(r.incidencias),q.length,q.filter(s=>s==='conectada').length,F[r.id]?.ref||'',e,al,p?.catastro??'',p?.foto??'',p?.aplicada??''])
}
writeFileSync(R+'inmuebles.csv',filas.map(f=>f.map(x=>String(x).replaceAll(';',',')).join(';')).join('\n')+'\n')
const prov=[];for(const [id,n,j] of lados){const f=F[id],h=f?.l.find(l=>l.n===n&&l.j===j);prov.push({id,cuerpo:n,lado:j,ref:f?.ref,estado:h?(f.o==='foto'?'rehecha con foto propia':'rehecha con vista parcial'):f?'provisional: la foto muestra otra fachada del mismo edificio':'provisional: sin foto'})}
writeFileSync(R+'fachadas_provisionales.json',JSON.stringify(prov,null,0))
const k={};for(const q of prov)k[q.estado]=(k[q.estado]||0)+1
console.log(c);console.log(prov.length,k)
// Cuadrículas
const X={};for(const r of A.inmuebles){if(r.protegido)continue;const q=X[r.celda||'borde']??={n:0,doc:0,inc:0,pu:0,co:0};q.n++;q.doc+=!!F[r.id];q.inc+=!['Correcto','Leve'].includes(r.grado);const l=P[r.id]||[];q.pu+=l.length;q.co+=l.filter(s=>s==='conectada').length}
writeFileSync(R+'cuadriculas_fase2.csv','cuadricula;edificios_autorizados;con_foto;con_incidencias;puertas;puertas_conectadas\n'+Object.entries(X).sort().map(([k,q])=>[k,q.n,q.doc,q.inc,q.pu,q.co].join(';')).join('\n')+'\n')
