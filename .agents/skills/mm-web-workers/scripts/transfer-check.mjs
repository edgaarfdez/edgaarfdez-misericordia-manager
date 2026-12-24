// Demuestra la transferencia sin copia de un ArrayBuffer a un worker y vuelta.
import {Worker,isMainThread,parentPort} from 'node:worker_threads'
if(!isMainThread)parentPort.on('message',b=>{const a=new Float32Array(b);for(let i=0;i<a.length;i++)a[i]*=2;parentPort.postMessage(a.buffer,[a.buffer])})
else{
 const w=new Worker(import.meta.filename),a=Float32Array.from({length:1e6},()=>1),t=performance.now()
 w.once('message',b=>{const r=new Float32Array(b);console.log('OK ida y vuelta',(performance.now()-t).toFixed(1),'ms; origen desligado:',a.byteLength===0);w.terminate();if(r[999999]!==2||a.byteLength!==0)process.exit(1)})
 w.postMessage(a.buffer,[a.buffer])
}
