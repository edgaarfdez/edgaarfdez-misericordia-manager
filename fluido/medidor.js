// Medidor de sistemas. Apagado cuesta una comparación por marca; encendido, un performance.now().
// El fotograma se reparte por orden de paso: cada marca se queda con el tiempo transcurrido desde la anterior.
export const SISTEMAS=['simulacion','personas','camara','sectores','luz','reflejo','dibujo','resto']
const N=600
export const M={
 activo:false,prueba:false,t0:0,t:0,actual:Object.fromEntries(SISTEMAS.map(k=>[k,0])),ultimo:null,gpu:null,avisos:[],
 incidencias:[],anillo:new Float32Array(N),cpu:new Float32Array(N),i:0,llenos:0,registro:null,previo:0,seguido:false,
 inicio(ahora,seguido){if(!this.activo)return;this.t0=this.t=performance.now();for(const k of SISTEMAS)this.actual[k]=0;this.dt=ahora-this.previo;this.previo=ahora;this.seguido=seguido&&this.dt<1000},
 marca(k){if(!this.activo)return;const a=performance.now();this.actual[k]+=a-this.t;this.t=a},
 fin(info){
  if(!this.activo)return
  this.marca('resto');const cpu=this.t-this.t0,u=this.ultimo={dt:this.dt,cpu,gpu:this.gpu,...info,sistemas:{...this.actual}}
  if(this.seguido){this.anillo[this.i]=this.dt;this.cpu[this.i]=cpu;this.i=(this.i+1)%N;this.llenos=Math.min(N,this.llenos+1)}
  // Tirones: cuándo, dónde y qué sistema se llevó más tiempo. Los últimos cincuenta
  if(this.seguido&&this.dt>50){let peor='resto';for(const k of SISTEMAS)if(this.actual[k]>this.actual[peor])peor=k;this.incidencias.push({t:Math.round(this.previo),ms:Math.round(this.dt),cpu:Math.round(cpu),sistema:cpu<this.dt*.5?'gpu o navegador':peor,x:Math.round(info.x),z:Math.round(info.z)});if(this.incidencias.length>50)this.incidencias.shift()}
  if(this.registro&&this.seguido)this.registro.push([+(this.previo).toFixed(1),+this.dt.toFixed(2),+cpu.toFixed(2),this.gpu===null?null:+this.gpu.toFixed(2),info.llamadas,info.triangulos,info.sectores,...SISTEMAS.map(k=>+this.actual[k].toFixed(2)),+info.x.toFixed(1),+info.z.toFixed(1)])
 },
 limpiar(){this.i=this.llenos=0}
}
// Resumen estadístico de una lista de duraciones en ms. «1% bajo»: FPS medios del 1 % de fotogramas más lentos.
export function resumen(l){
 const n=l.length;if(!n)return null
 const o=Float64Array.from(l).sort(),q=f=>o[Math.min(n-1,Math.floor(f*n))],peor=f=>{const k=Math.max(1,Math.round(n*f));let s=0;for(let i=n-k;i<n;i++)s+=o[i];return 1000*k/s}
 let s=0;for(const v of o)s+=v
 const hz=f=>o[Math.max(0,n-1-Math.floor(n*f))]>0?+(1000/o[Math.max(0,n-1-Math.floor(n*f))]).toFixed(2):null
 return {muestras:n,fpsP1:hz(.01),fpsP5:hz(.05),fpsP50:hz(.5),fpsP95:hz(.95),fps:+(1000*n/s).toFixed(1),bajo1:n>=100?+peor(.01).toFixed(1):null,bajo01:n>=1000?+peor(.001).toFixed(1):null,media:+(s/n).toFixed(2),p50:+q(.5).toFixed(2),p95:+q(.95).toFixed(2),p99:+q(.99).toFixed(2),max:+o[n-1].toFixed(2),tirones:l.reduce((a,v)=>a+(v>50),0)}
}
// Tiempo de GPU con EXT_disjoint_timer_query_webgl2 (Chrome y Edge de escritorio). Sin extensión devuelve null: no se inventa.
export function relojGPU(gl){
 const e=gl.getExtension('EXT_disjoint_timer_query_webgl2'),cola=[];let abierta=null
 return {hay:!!e,
  abrir(){if(!e||cola.length>4)return;abierta=gl.createQuery();gl.beginQuery(e.TIME_ELAPSED_EXT,abierta)},
  cerrar(){if(abierta){gl.endQuery(e.TIME_ELAPSED_EXT);cola.push(abierta);abierta=null}},
  leer(){
   let v=null
   while(cola.length&&gl.getQueryParameter(cola[0],gl.QUERY_RESULT_AVAILABLE)){const q=cola.shift(),mal=gl.getParameter(e.GPU_DISJOINT_EXT);if(!mal)v=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;gl.deleteQuery(q)}
   return v
  }}
}
