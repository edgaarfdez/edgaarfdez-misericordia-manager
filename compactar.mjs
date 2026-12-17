// Zigzag + varint de diferencias por coordenada. Sin pérdida de milímetros.
import fs from 'node:fs'
function encode(values){
 const bytes=[],last=[0,0]
 for(const [i,n] of values.entries()){
  const d=n-last[i%2]
  last[i%2]=n
  let v=(d<<1)^(d>>31)
  while(v>=128){bytes.push(128|(v&127));v>>>=7}
  bytes.push(v)
 }
 return Buffer.from(bytes).toString('base64')
}
function decode(s){
 const v=[],last=[0,0]
 let n=0,shift=0
 for(const char of atob(s)){
  const byte=char.charCodeAt(0)
  n|=(byte&127)<<shift
  if(byte&128){shift+=7;continue}
  v.push(last[v.length%2]+=(n>>>1)^-(n&1));shift=n=0
 }
 return v
}
export const compactar={name:'viario',setup(api){
 api.onLoad({filter:/viario16\.json$/},({path})=>{
  const data=JSON.parse(fs.readFileSync(path,'utf8'))
  for(const a of [...data.surfaces,data]){
   const k=a===data?'walls':3;if(!a[k].every(Number.isInteger))continue;const s=encode(a[k])
   if(JSON.stringify(decode(s))!==JSON.stringify(a[k]))throw Error('Error de compresión')
   a[k]=s
  }
  return {loader:'js',contents:decode.toString()+';const m='+JSON.stringify(data)+';for(const a of m.surfaces)if(typeof a[3]==="string")a[3]=decode(a[3]);m.walls=decode(m.walls);export default m'}
 })
}}
