import * as T from 'three'
// One shared planar stone texture. Leave railings, openings and glass untouched.
let stone
function granite(){
 if(stone)return stone
 const c=document.createElement('canvas');c.width=c.height=512
 const ctx=c.getContext('2d')
 let seed=38127
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 ctx.fillStyle='#ada99f';ctx.fillRect(0,0,512,512)
 for(let row=0;row<12;row++){
  const y=row*512/12,x0=row%2?-44:0
  for(let i=0;i<6;i++){
   const x=x0+i*512/6,l=223+rand()*30
   for(const pos of [x,x+512]){
    ctx.fillStyle='rgb('+l+','+(l-2)+','+(l-6)+')'
    ctx.fillRect(pos+1,y+1,84,41.6)
    ctx.fillStyle='#ffffff77';ctx.fillRect(pos+1,y+1,83,1.3)
   }
  }
 }
 const pixels=ctx.getImageData(0,0,512,512)
 for(let i=0;i<pixels.data.length;i+=4){
  const k=(rand()-.5)*27
  for(let j=0;j<3;j++)pixels.data[i+j]+=k
 }
 ctx.putImageData(pixels,0,0)
 stone=new T.CanvasTexture(c);stone.wrapS=stone.wrapT=T.RepeatWrapping
 stone.anisotropy=4
 return stone
}
export function dress(m,span=5){
 if(typeof document==='undefined'||m.material.userData.territorio38)return m // 0.38: la piedra la resuelve el material común
 const {position:p,normal:n,color:c}=m.geometry.attributes,uv=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),y=p.getY(i)
  if(c.getX(i)<.19||c.getX(i)>.85){uv.push(.05,.04);continue}
  uv.push((Math.abs(n.getX(i))>.7?z:x)/span,(Math.abs(n.getY(i))>.7?z:y)/span)
 }
 m.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 m.material.map=granite()
 return m
}
