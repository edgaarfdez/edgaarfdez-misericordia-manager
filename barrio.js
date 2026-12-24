import {rigidoHuella} from './altimetria'
import * as T from 'three'
import houses from './manzanas.json'
import {jardin} from './jardin'
export const replaced=new Set('151347627 186051496 585356339 186051617 186005457 186038294 186039574 198778965 198778974 198778976 198778980 204520314 204520315 204520318 204520319 204520320 204520323 1050747128 204520316 204520321 204520324 198778968 198778966 186039572'.split(' '))
export function local([u,v]){
 const e=u/3.44-71.259,n=171.057-v/3.44
 return [.362*e+.93218*n,.93218*e-.362*n]
}
const cream=0xf5efe2, iron=0x383538,red0=0x813735,stone=0xb3a083, dark=0x393e47
export function barrio(scene,batch){
 const group=new T.Group()
 group.name='Misericordia C1 C2 B1'
 scene.add(group)
 let seed=298,rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
 function materialize(b,name,kind,base=0){
  const m=b.mesh();m.name=name
  const p=m.geometry.attributes.position
  if(!p.count)return
  const uv=[],n=m.geometry.attributes.normal,col=m.geometry.attributes.color
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),z=p.getZ(i),y=p.getY(i)-base
   if(kind===0){
    const t=.69+.31*Math.min(1,Math.max(0,y)/2)
    col.setXYZ(i,t*col.getX(i),t*col.getY(i),t*col.getZ(i))
   }
   uv.push((Math.abs(n.getX(i))>.78?z:x)/6,(Math.abs(n.getY(i))>.6?z:y)/6)
  }
  m.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  if(!m.material.userData.territorio38)m.material.map=textures[kind];group.add(m)
 }
 const textures=['stucco','slate','ground'].map((type,i)=>{
  let c=document.createElement('canvas');c.width=c.height=512
  let g=c.getContext('2d')
  g.fillStyle='#fcfcfc';g.fillRect(0,0,512,512)
  if(i===1)for(let y=0;y<32;y++)for(let x=-1;x<20;x++){
   let a=(x+.5*(y%2))*25.6,r=215+rand()*40
   g.fillStyle='rgb('+r+','+r+','+r+')';g.fillRect(a,16*y,26,16)
   g.fillStyle='#16141b66';g.fillRect(a,y*16,25.6,1.3);g.fillRect(a,16*y,1,16)
  }
  let im=g.getImageData(0,0,512,512)
  for(let j=0;j<im.data.length;j+=4){
   let v=rand()*(i===2?50:17)
   for(let k=0;k<3;k++)im.data[j+k]-=v
  }
  g.putImageData(im,0,0)
  let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
 })
 // 0.41: estos edificios se levantan uno a uno en mise41/edificios41.js
 const propios41=new Set(['villa','naveAzul','naveSur','taller','casona','granate','sala','canteria','galeria','garaje','aulas','roja','pabellon','instituto','escuela'])
 for(let {name,p,h,f,facades,wall,roof,faces,sign} of houses){
  if(propios41.has(name))continue
  const points=p.map(local),ancla=rigidoHuella(points,0),b=batch({ancla}),r=batch({ancla})
  const bloque=name==='residencial'
  if(bloque)wall=0xdedbd2
  // 0.41: colores y medianeras leídos en Street View (jul 2026)
  const k41={patio:0xa3a5a3,mostaza:0x6b4b39}[name];if(name==='patio')wall=0xe9e7e0;if(name==='mostaza'){wall=0xcdb98a;facades='M-a-'}
  if(name==='naveAzul'||name==='naveSur'){
   const [a,b1,c,d]=points, count=name==='naveAzul'?1:2
   const pt=(A,B,t,v)=>[A[0]+(B[0]-A[0])*t,h+v,A[1]+(B[1]-A[1])*t]
   for(let j=0;j<count;j++){
    const ridge=pt(a,b1,(j+.5)/count,1.78),back=pt(d,c,(j+.5)/count,1.78)
    for(let i=0;i<2;i++){
     let u=pt(a,b1,(j+i)/count,0),v=pt(d,c,(j+i)/count,0)
     r.quad(u,v,back,ridge,i?0x75797e:0x858889)
     for(let k=1;k<16;k++){
      let m=(A,B,t)=>A.map((v,l)=>v+(B[l]-v)*t+(l===1?.037:0))
      r.quad(m(u,ridge,k/16),m(v,back,k/16),m(v,back,k/16+.012),m(u,ridge,k/16+.012),0xb2b1aa)
     }
    }
    b.tri(pt(a,b1,j/count,0),pt(a,b1,(j+1)/count,0),ridge,wall)
    b.tri(pt(d,c,j/count,0),pt(d,c,(j+1)/count,0),back,wall)
   }
  }else if(!faces.length)r.flat(points,()=>h,roof)
  for(let face of faces){
   let a=face.map(([u,v,y])=>{let [x,z]=local([u,v]);return [x,h+y,z]})
   for(let t of T.ShapeUtils.triangulateShape(a.map(([x,y,z])=>new T.Vector2(x,z)),[]))r.tri(...t.map(i=>a[i]),roof)
   for(let j=0;j<a.length;j++){
    const [x,y,z]=a[j],[u,v,w]=a[(j+1)%a.length]
    if(y===h&&v===h)continue
    let l=Math.hypot(u-x,w-z),dx=(w-z)*.085/l,dz=(x-u)*.085/l
    r.quad([x-dx,y+.035,z-dz],[x+dx,y+.035,z+dz],[u+dx,v+.035,w+dz],[u-dx,v+.035,w-dz],0x64636a)
   }
  }
  if(name==='canteria'||name==='galeria'){
   for(let [j,u] of [[1,.25],[2,.75]]){
    let [x,z]=points[j], [X,Z]=points[(j+1)%p.length]
    x=x*.6+X*.4;z=z*.6+Z*.4
    let a=Math.atan2(Z-z,X-x)
    x-=Math.sin(a)*1.5*sign;z+=Math.cos(a)*1.5*sign
    b.block(x,h-.16,z,.94,1.74,.65,wall,a);b.block(x,h+1.57,z,1.1,.12,.87,dark,a)
   }
  }
  const red=name==='mostaza'?0x7c5138:red0
  for(let i=0;i<p.length;i++){
   const [x,z]=points[i],[X,Z]=points[(i+1)%p.length],L=Math.hypot(X-x,Z-z),a=Math.atan2(Z-z,X-x),c=Math.cos(a),s=Math.sin(a),type=facades[i]
   const Q=(u,y,v)=>[x+c*u+s*v*sign,y,z+s*u-c*v*sign]
   const B=(u,y,v,w,t,d,k)=>b.block(...Q(u,y,v),w,t,d,k,a)
   const W=(y,t,d,k)=>B(L/2,y,0,L,t,d,k)
   b.quad(Q(0,-.17,0),Q(L,-.17,0),Q(L,h,0),Q(0,h,0),wall)
   W(h-.19,.18,.43,dark);W(h-.36,.16,.22,wall);W(0,.41,.13,stone)
   if(type==='-'||L<1.6)continue
   if(["patio","esquina","miradores","ocre","residencial","mostaza","instituto"].includes(name)){
    B(L/2,.06,.10,L,.58,.21,0x908679)
    if(L>5){
     B(.16,.06,.2,.115,h-.2,.12,0x656964)
     B(L/2,h-.25,.18,L,.16,.46,0xaaa79f)
    }
   }
   const glass=()=>[0x475159,0x35434d,0x69808a,0x536670,0x283544][Math.floor(rand()*5)]
   function pane(u,y,w,t,k,depth=.12,cols=2,rows=2){
    B(u,y,depth*.5,w+.15,t+.15,depth, k)
    if(f<4&&depth<.3)B(u,y+t+.12,.105,w+.29,.115,.29,stone)
    B(u,y,depth+.019,w,t,.04,glass())
    for(let j=1;j<cols;j++)B(u+w*(j/cols-.5),y,depth+.047,.046,t,.045,k)
    for(let j=1;j<rows;j++)B(u,y+t*(j/rows-.5),depth+.047,w,.05,.045,k)
    B(u,y-.084,depth+.06,w+.25,.1,.16,k)
   }
   function balcony(u,y,w,k){
    B(u,y-.18,.38,w+.23,.19,.92,stone)
    for(let j=0;j<=12;j++)B(u+w*(j/12-.5),y,.79,.035,.92,.035,k)
    for(let d of [-1,1])B(u+d*w/2,y+.88,.45,.055,.06,.74,k)
    for(let e of [.09,.88])B(u,y+e,.79,w,.055,.065,k)
   }
   function entry(u,w,t,k){
    B(u,.08,.08,w+.32,t+.2,.24,stone);B(u,.08,.22,w,t,.12,k)
    for(let j=1;j<9;j++)B(u+w*(j/9-.5),.11,.289,.019,t-.04,.023,iron)
   }
   if(type==='M'){
     const cells=7,w=L/cells
     W(0,5.92,.17,0xc0beba)
     B(L/2,5.86,.52,L,.22,1.18,dark)
     for(let j=0;j<cells;j++){
      let u=w*(j+.5),inset=j===1||j===4
      if(j%2===0)entry(u,w*.9,2.88,red)
      pane(u,3.98,w*.61,1.04,iron)
      if(!inset)B(u,6,.45,w,h-6.21,.89,j===2||j===5?0xc1ada0:wall)
      for(let m=0;m<5;m++){
       let y=6.06+3.03*m
       if(inset){
        pane(u,y+.12,w*.7,2.51,red)
        B(u,y,1,w,.91,.14,red);B(u,y,.58,w,.16,1.13,stone)
        B(u,y+1.02,1,w,.054,.09,iron)
       }else{
        pane(u,y+.76,w*.58,1.74,red,.94,3,2)
        if((j+2*m)%4===0)B(u,y+1.04,1.012,w*.59,1.5,.04,cream)
       }
      }
     }
   }else if('amo'.includes(type)){
    let mir=type==='m',o=type==='o',k=k41??(mir?0x593638:o?0x704c30:0x684745)
    const count=Math.max(1,Math.round(L/(mir?3.5:3.13))),w=L/count,base=o?5.7:3.9,dy=(h-base)/(f-(o?2:1))
    W(.15,base-.17,.13,o?0xd4bf8d:0xc9bbab)
    for(let j=0;j<count;j++){
     let u=(j+.5)*w
     if(bloque&&i===3){
      B(u,.14,.12,w-.12,2.78,.24,iron)
      B(u,.47,.26,w-.29,2.25,.04,0x43505c)
      B(u,2.9,.37,w,.44,.78,j<3?0x3e5b79:0x716359)
      B(u-w/2,.01,.28,.22,3.8,.34,stone)
      if(j%4!==0&&w>2)glass()
     }else if(!o&&j%4===0)entry(u,w*.76,3.04,iron)
     else if(w>2)pane(u,base-1.09,w*.54,.64,k)
     let bay=mir&&j%3!==2
     if(name==="patio"&&w>2){
      B(u,base-.29,.19,w,.22,.46,stone)
      if(j%4===0){B(u,3.15,.42,w-.16,.18,.96,iron);B(u,.08,.28,w-.15,.09,.75,stone)}
     }
     if(bay)B(u,base+.14,.35,w+.015,h-base-.3,.78,k)
     for(let q=0;q<f-(o?2:1);q++){
      let y=base+q*dy
      if(bloque&&i===3){
       B(u,y,.32,w,dy,.7,j%3===0?0xb76849:0xbdb6a9)
       B(u,y,.64,w,.15,.24,stone)
       pane(u,y+.66,w*.84,1.58,cream,.7,3,2)
       for(const m of [-1,1])B(u+m*w*.46,y,.75,.084,dy,.16,cream)
      }else if(bloque&&i===0){
       if(j%2===0)pane(u,y+.8,.92,1.36,cream,.1,2,1)
       else glass()
      }else if(bay){
       for(let j2=-1;j2<=1;j2++)pane(u+j2*w/3,y+.16,w/3-.105,dy-.27,k,.79,1,3)
      }else if(o&&j%3!==1){
       B(u,y,.08,w*.86,dy,.56,0xaa7947)
       pane(u,y+.66,w*.68,1.81,iron,.42,3)
       B(u,y-.03,.22,w,.15,.68,cream)
      }else{
       pane(u,y+.86,w*.62,1.39,k,.115,3,1)
       if(!mir&&j%3===0)B(u,y+.87,.19,w*.62,.32+rand()*.65,.05,0xcac1b2)
      }
     }
     if(j%4===1){B(u,h-.05,-1.7,.85,1.38,.8,wall);B(u,h+1.33,-1.7,1.03,.14,1,dark)}
    }
   }else if('SYsxykv'.includes(type)){
    const villa='kv'.includes(type),yellow='Yy'.includes(type),front='SYv'.includes(type),n=type==='S'?2:front?3:Math.max(1,Math.round(L/3.6))
    W(.08,.75,.19,villa?0xd6c6ab:stone)
    for(let d of [.16,L-.16])for(let j=0;j<14;j++)B(d,j*.51,.045,j%2?.34:.53,.48,.14,villa?cream:stone)
    for(let j=0;j<n;j++){
     let u=(j+.5)*L/n,mid=front&&j===1&&type!=='S'
     if(mid)entry(u,1.5,2.88,0x51382b)
     else pane(u,1.18,villa&&j===0?2.16:1.26,1.73,villa?cream:stone,.16,3,4)
     if(mid&&yellow){
      B(u,3.39,.46,3.22,.3,1.05,stone)
      pane(u,3.75,3.01,2.98,cream,.97,6,6)
      for(let d of [-1,1]){
       B(u+d*.58,3.71,1.042,.086,3.08,.08,cream)
       B(u,5.25+d*.64,1.038,3.1,.08,.08,cream)
      }
      for(let d of [-1,1])B(u+d*1.52,3.74,.47,.12,3,.94,cream)
     }else{
      B(u,3.8,.06,1.69,2.27,.17,villa?cream:stone)
      pane(u,3.98,1.25,1.91,cream,.18,3,3)
      if(type==='S')balcony(u,3.91,1.82,iron)
      if(!villa&&!yellow){
       for(let d of [-1,1])for(let q=0;q<4;q++){
        let y=1.08+q*.5,w=q%2?.27:.45
        B(u+d*.82,y,.098,w,.48,.16,stone)
        B(u+d*.82,y+2.86,.098,w,.48,.16,stone)
       }
       B(u,3.02,.08,1.85,.19,.32,stone)
       B(u,6.09,.098,1.81,.21,.23,stone)
       B(u,6.31,.09,1.08,.72,.16,stone)
      }
      if(!villa) pane(u,6.45,.64,.41,stone,.13,1,1)
     }
    }
    if(villa&&front){
     B(L/2,5.87,0,3.04,2.63,2.8,wall)
     b.tri(Q(L/2-1.52,8.48,1.4),Q(L/2+1.52,8.48,1.4),Q(L/2,9.45,1.4),wall)
     for(let d of [-1,1])r.quad(Q(L/2+d*1.7,8.42,1.61),Q(L/2,9.52,1.61),Q(L/2,9.52,-2.7),Q(L/2+d*1.7,8.42,-2.7),dark)
     pane(L/2,6.52,1.18,1.62,cream,1.45,3,3)
     B(L/2,3.25,.78,4.52,.32,1.84,stone)
     for(let d of [-1,1])B(L/2+d*1.79,0,1.34,.33,3.32,.33,cream)
     for(let j=-9;j<=9;j++)B(L/2+j*.23,3.52,1.58,.089,.74,.1,cream)
     B(L/2,4.23,1.58,4.55,.14,.26,stone)
    }
    W(h-.27,.12,.43,yellow?dark:villa?stone:red)
   }else if('PpIihH'.includes(type)){
    let gym='hH'.includes(type),school='Ii'.includes(type),portico=type==='P',n=Math.max(1,Math.round(L/(gym?5.4:school?4.7:4)))
    if(portico){
     B(L/2,3.44,1.49,L+.3,.83,3.2,dark)
     for(let j=0;j<=n;j++)B(.2+(L-.4)*j/n,0,2.6,.61,3.51,.64,wall)
    }
    for(let j=0;j<n;j++){
     let u=L*(j+.5)/n,w=L/n
     B(u-w/2,0,.105,.25,h,.32,gym?0xaaa79d:wall)
     if(gym){pane(u,5.42,w-.43,1.26,cream,.12,6);if(j===1)entry(u,3.74,4.39,0x545e5d)}
     else for(let m=0;m<f;m++){
      if(portico&&j===1)entry(u,w-.52,2.92,dark)
      else if(type!=='i'||m===1)pane(u,m*h/f+1.05,w*.83,1.84,cream,.12,5,2)
     }
    }
    if(school)for(let m=1;m<=3;m++)W(m*h/3-.32,.26,.56,cream)
   }else if('rRjJ'.includes(type)){
    W(.1,.62,.22,red);W(3.47,.15,.28,red)
    let n=Math.round(L/3.4)
    for(let j=0;j<n;j++){
     let u=(j+.5)*L/n
     if(j%3===0||type==='J')entry(u,L/n*.76,2.96,red)
     else pane(u,1.19,1.24,1.76,red)
     for(let m=1;m<f;m++){
      if(type==='J'||(type==='j'&&j===1))pane(u,3.23*m,L/n-.14,2.83,cream,.78,5,5)
      else pane(u,3.2*m+.93,1.26,1.9,cream,.15,3,3)
     }
     if(type==='R'&&j%3===0)balcony(u,4,1.57,iron)
    }
   }else if(type==='T'){
    W(.18,h,.26,0xb6a58e)
    for(let j=1;j<=7;j++)pane(j*L/8,2,1.3,1.9,iron)
    entry(3,3.4,3.1,dark);B(4,3.5,1.04,8,.35,2.33,cream)
   }else{
    let n=Math.max(1,Math.round(L/6))
    for(let j=0;j<n;j++){
     const u=(j+.5)*L/n
     if(type==='u')pane(u,4.4,L/n-.7,1.7,cream,.11,9,4)
     else if(type==='g')pane(u,2.84,L/n*.59,.56,iron)
     else {entry(u,L/n*.79,h-1.36,type==='G'?0x805038:type==='N'?0x386c97:0x858780);pane(u,h-.99,L/n*.66,.45,cream,.19,7,1)}
    }
   }
  }
  materialize(b,name,0,ancla);materialize(r,name+' · cubierta',1,ancla)
 }
 jardin(group,batch,local,rand,materialize)
 // La antigua lámina de sombra de 330 m atravesaba las cubiertas al aplicar el MDT.
 return group
}
