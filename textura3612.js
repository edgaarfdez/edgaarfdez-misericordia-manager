import {Library} from './modules/capilla-interior/src/materials.js'
const lib=new Library({textures:true})
self.onmessage=({data:key})=>{
 const t=performance.now(),maps={}
 for(const [name,tex] of Object.entries(lib.def(key).gen())){
  if(!tex?.isTexture)continue
  const c=tex.image
  maps[name]=c.getContext('2d').getImageData(0,0,c.width,c.height)
 }
 self.postMessage({key,maps,ms:performance.now()-t},Object.values(maps).map(m=>m.data.buffer))
}
