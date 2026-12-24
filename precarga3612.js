import {CanvasTexture,RepeatWrapping,SRGBColorSpace,Vector2} from 'three'
const pausa=()=>new Promise(resolve=>typeof requestIdleCallback==="function"?requestIdleCallback(()=>resolve(),{timeout:180}):setTimeout(resolve,35))
export async function completar(lib,renderer,wake){
 const keys=lib.all().map(m=>m.name).filter(k=>lib.def(k).gen)
 let worker
 try{
  if(typeof TEXTURAS_3612!=='undefined'&&typeof OffscreenCanvas!=='undefined'){
   const url=URL.createObjectURL(new Blob([TEXTURAS_3612],{type:'text/javascript'}))
   try{worker=new Worker(url)}finally{URL.revokeObjectURL(url)}
  }
 }catch(e){console.warn(e)}
 try{
 for(const k of keys){
  await pausa()
  const mat=lib.get(k),def=lib.def(k)
  let maps
  if(worker)try{
   const data=await new Promise((ok,fail)=>{
    worker.onmessage=e=>ok(e.data)
    worker.onerror=fail
    worker.postMessage(k)
   })
   performance.measure('Textura · '+k,{start:performance.now()-data.ms,duration:data.ms})
   maps={}
   for(const [name,img] of Object.entries(data.maps)){
    const c=document.createElement('canvas')
    c.width=img.width;c.height=img.height;c.getContext('2d').putImageData(img,0,0)
    const tex=maps[name]=new CanvasTexture(c)
    tex.wrapS=tex.wrapT=RepeatWrapping;tex.anisotropy=8
    if(name==='map')tex.colorSpace=SRGBColorSpace
   }
  }catch(e){worker.terminate();worker=null;console.warn('Texturas en serie',e)}
  maps??=def.gen()
  for(const [name,tex] of Object.entries(maps)){
   if(!tex?.isTexture)continue
   await pausa()
   renderer.initTexture(tex)
   mat[name]?.dispose();mat[name]=tex
   if(name==='normalMap')mat.normalScale=new Vector2(.8,.8)
  }
  mat.color.set(def.color);mat.needsUpdate=true
  wake()
 }
 }finally{worker?.terminate()}
 document.documentElement.dataset.texturas='completo'
}
