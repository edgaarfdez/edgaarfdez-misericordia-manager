import * as T from 'three'
import roads from './viario.json'
export function jardin(group,batch,local,rand,materialize){
 const b=batch(),g=batch(),slate=0x5c6066,walk=0xc6bfb1,grass=0x819251,paint=0xedece2,iron=0x343936
 const path=a=>Array.from({length:a.length/2},(_,i)=>local(a.slice(i*2,i*2+2)))
 function plane(y,k,...a){g.flat(path(a),()=>y,k)}
 function line(a,y,t,w,k){
  let p=path(a)
  for(let i=1;i<p.length;i++){
   let [x,z]=p[i-1],[u,v]=p[i]
   b.block((x+u)/2,y,(z+v)/2,Math.hypot(u-x,v-z)+.03,t,w,k,Math.atan2(v-z,u-x))
  }
 }
 for(let j=0;j<2;j++)for(let tri of roads[j])g.flat(tri.map(local),()=>j?.066:.052,j?slate:walk)
 plane(.046,0xb6aea1,429,359,753,372,818,799,657,831,513,737,425,665)
 plane(.058,0xb6b0a7,517,530,645,536,653,726,523,736)
 plane(.055,0x939d63,430,366,525,371,514,726,429,669)
 plane(.059,0xbbada0,431,550,474,549,469,662,428,660)
 plane(.061,0x8c975e,365,474,421,476,415,617,355,615)
 plane(.05,0xc3b9a7,321,469,367,470,356,618,322,574)
 plane(.056,0x9a9e60,160,452,295,486,289,593,236,648,55,797,0,785,-20,421)
 plane(.062,walk,284,490,292,497,286,599,277,608,276,585)
 plane(.051,0xada99d,109,170,269,253,262,449,124,413,104,385)
 plane(.049,0xaeaaa1,330,174,438,192,424,473,316,470)
 plane(.072,slate,84,375,130,393,175,411,264,438,282,455,267,481,246,474,158,465,86,451)
 plane(.074,slate,265,448,307,463,286,374,267,369)
 plane(.078,walk,237,480,250,460,266,466,257,481)
 plane(.072,walk,288,581,292,606,271,632,264,615)
 plane(.073,walk,305,589,322,625,288,627)
 plane(.075,grass,306,600,316,622,292,623)
 plane(.059,0xb7af9f,517,372,752,372,755,585,655,622,519,538)
 plane(.077,0xb9a997,366,478,392,478,386,609,364,609)
 plane(.078,0x829759,368,491,393,490,391,579,364,579)
 plane(.078,0xb8a894,156,482,187,492,149,552,65,608,60,596,135,542)
 plane(.079,0xb8a894,164,534,186,537,174,580,207,595,197,603,155,587)
 plane(.081,walk,326,470,367,480,365,493,329,488)
 for(let [u,v] of [[152,464],[185,474],[55,628],[89,625],[388,644]]){
  for(let j=0;j<4;j++)line([u,v+j*.4,u+5,v+j*.4],.49,.08,.096,0xa4784d)
  for(let j=0;j<3;j++)line([u,v,u+5,v],.64+j*.14,.11,.08,0x92613b)
  for(let j of [1,4])line([u+j,v,u+j,v+1.4],0,.49,.09,iron)
 }
 plane(.067,0x929857,171,599,260,632,209,683,152,634)
 plane(.069,walk,184,610,255,635,219,677,165,634)
 plane(.073,0x819656,239,650,257,634,263,638,237,672,217,676)
 
 
 plane(.074,slate,187,775,258,709,278,665,320,631,370,658,422,697,400,716,347,710,313,732,282,798,243,825)
 plane(.081,walk,247,743,282,676,294,669,314,673,311,686,275,755,262,762,249,755)
 plane(.086,grass,251,743,286,679,294,673,310,676,307,686,272,752,262,758,252,753)
 for(let [u,v,a] of [[307,469,.035],[317,220,.05],[167,802,.74],[237,801,-.52],[266,445,.34],[110,382,.06]]){
  let [x,z]=local([u,v])
  for(let j=-3;j<=3;j++)b.block(x+.78*j*Math.cos(a+.37),.091,z+.78*j*Math.sin(a+.37),.41,.016,5.62,paint,a+.37)
 }
 for(let j=0;j<6;j++){
  line([280+j*2,657+j*4,316-j*.38,659+j*4],.092,.014,.3,paint)
  line([367+j*6,681+j*4,359+j*5.8,697+j*3],.09,.014,.29,paint)
 }
 for(let j=0;j<11;j++)line([434+j*19,722+j*12.7,443+j*19,728+j*12.7],.092,.016,.115,paint)
 for(let a of [[-8,426,35,442,61,450,165,470,187,478],[10,443,25,576,77,640,130,658],[434,359,520,364,510,705],[352,586,351,618,417,619,425,475],[517,734,526,528,695,532],[439,373,430,665],[195,609,178,631,210,664,233,678,267,638]]){
  line(a,0,.81,.26,0xdbd3bc);line(a,.81,.1,.34,0xab9d80)
  for(let y of [1,1.71])line(a,y,.05,.05,iron)
  let p=path(a)
  for(let i=1;i<p.length;i++){
   let [x,z]=p[i-1],[u,v]=p[i],n=Math.ceil(Math.hypot(u-x,v-z)/.31)
   for(let j=0;j<n;j++)b.block(x+(u-x)*j/n,.89,z+(v-z)*j/n,.036,.96,.036,iron)
  }
 }
 for(let j=0;j<=11;j++){
  let u=99+j*8.6,v=424+j*2.7
  line([u,v,u-5,v+15],.09,.012,.09,paint)
  if([1,4,9,11].includes(j))continue
  let [x,z]=local([u+1.6,v+9]),a=.69,k=[0xe8e8e3,0x954035,0x40525d,0x73777b][j%4]
  b.block(x,.28,z,4.07,.62,1.73,k,a);b.block(x,.9,z,2.52,.47,1.6,0x35424b,a);b.block(x,1.37,z,2.23,.11,1.56,k,a)
  for(let d of [-1,1])for(let f of [-1,1])b.block(x+.99*d-.51*f,.09,z+.82*d+.64*f,.57,.53,.19,iron,a)
 }
 for(let [x,z] of path([550,416,536,595,521,705,429,683,286,407,125,410,262,622,221,786,489,760,655,691])){
  b.block(x,.03,z,.11,5.25,.11,iron);b.block(x,5.25,z,.67,.13,.59,0xebe4ce)
 }
 // Árboles medidos por copas. Ramas y grupos de follaje con profundidad y luz.
 let cards=[],branches=[],shadows=[]
 function tree(x,z,R,H){
  shadows.push([x,z,R*1.6])
  branches.push([[x,0,z],[x,H*.61,z],R*.066])
  for(let i=0;i<10;i++){
   let a=i*2.4,r=R*(.31+.46*rand()),u=x+Math.sin(a)*r,v=z+Math.cos(a)*r,y=H*(.51+i*.041)
   branches.push([[x,H*(.22+i*.025),z],[u,y,v],R*.031])
   for(let j=0;j<11;j++){
    let t=j*2.4,k=rand()*.45*R
    cards.push([u+Math.sin(t)*k,y+(rand()-.49)*R*.77,v+Math.cos(t)*k,R*(.37+rand()*.44),a+j,(y/H-.5)])
   }
  }
 }
 for(let [u,v,r] of [[271,506,6.1],[291,412,4],[283,384,4],[280,344,4],[296,313,2.7],[361,482,3],[396,515,3],[396,485,3.8],[281,611,3.1],[147,638,4.5],[88,663,3],[43,701,5],[6,642,4],[21,589,5],[12,504,4],[58,579,3],[493,678,4.6],[472,676,4.5],[544,412,5],[526,483,3],[523,534,3.7],[747,610,3.6],[686,618,2.6],[186,491,1.9],[276,717,1.6],[261,742,1.7],[379,649,1.6],[404,657,1.9],[202,475,2.5]])tree(...local([u,v]),r,2.1+r*1.72)
 let branch=new T.InstancedMesh(new T.CylinderGeometry(.42,1,1,7),new T.MeshLambertMaterial({color:0x594637}),branches.length),o=new T.Object3D()
 branches.forEach(([a,b,r],i)=>{
  let A=new T.Vector3(...a),B=new T.Vector3(...b)
  o.position.lerpVectors(A,B,.5);o.scale.set(r,A.distanceTo(B),r);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());o.updateMatrix();branch.setMatrixAt(i,o.matrix)
 })
 branch.castShadow=true;group.add(branch)
 let c=document.createElement('canvas');c.width=c.height=128
 let ctx=c.getContext('2d')
 for(let i=0;i<375;i++){
  let t=i*2.39,r=rand()**.63*59
  ctx.fillStyle='hsl(80,10%,'+(56+rand()*43)+'%)';ctx.beginPath();ctx.ellipse(64+r*Math.cos(t),64+r*Math.sin(t),2.1,4.2,t,0,Math.PI*2);ctx.fill()
 }
 let leaves=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshLambertMaterial({map:new T.CanvasTexture(c),side:T.DoubleSide,alphaTest:.39}),cards.length)
 cards.forEach(([x,y,z,r,a,k],i)=>{
  o.position.set(x,y,z);o.rotation.set(-rand()*3,a,rand()*3);o.scale.setScalar(r);o.updateMatrix();leaves.setMatrixAt(i,o.matrix)
  leaves.setColorAt(i,new T.Color().setHSL(.21+rand()*.065,.29+rand()*.14,.09+k*.37+rand()*.085))
 })
 leaves.castShadow=true;leaves.receiveShadow=true;group.add(leaves)
 let sh=document.createElement('canvas');sh.width=sh.height=96
 let cx=sh.getContext('2d'),gr=cx.createRadialGradient(48,48,0,48,48,48)
 gr.addColorStop(0,'#1c1c19aa');gr.addColorStop(1,'#191a1800');cx.fillStyle=gr;cx.fillRect(0,0,96,96)
 let shade=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(sh),transparent:true,depthWrite:false}),shadows.length)
 shadows.forEach(([x,z,r],i)=>{o.position.set(x,.12,z);o.rotation.set(0,0,0);o.scale.setScalar(r);o.updateMatrix();shade.setMatrixAt(i,o.matrix)})
 group.add(shade)
 materialize(g,'Suelos',2);materialize(b,'Cierres y viario',0)
}
