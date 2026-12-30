import D from './chamorro.json'
import {arbol44,mata44} from './cero/verde44.js'
import {asentar,frente} from './asiento'
import {ShapeUtils,Vector2} from 'three'
const iron=0x424844,white=0xe6e1d6,stone=0xaf9e85,glass=0x465b62,clay=0xab5b3e
function face(b,p,c){
 for(const f of ShapeUtils.triangulateShape(p.map(([x,y,z])=>new Vector2(x,z)),[]))b.tri(...f.map(i=>p[i]),c)
}
export function casa21(b,id,H,fine,part='todo'){
 const p=D.models[id];if(!p)return false
 const small=id==='90000000000',base=small?17.54:24.55,top=base+(small?2.82:5.82)
 // Fachadas de acceso medidas en 0.21.0: 3 en la casa menor, 9 y 11 en la principal.
 const fila={p,s:p.map((_,j)=>(small?[3]:[9,11]).includes(j)?2:1),h:small?1:2},paso=small?2.5:2.75
 asentar(b,id,fila,[fila],()=>base,paso)
 if(part!=='muros'){
  D[id].forEach((f,i)=>face(b,f.map(([x,z,y])=>[x,top+y,z]),[clay,0xc37853,0xb86a49,0x99533c][i%4]))
  if(!small)face(b,D.upper.map(([x,z])=>[x,top+2.55,z]),0xb66845)
 }
 if(part==='cubierta')return true
 if(!small)D.upper.forEach(([x,z],i)=>{
  const [u,v]=D.upper[(i+1)%D.upper.length]
  b.quad([x,top,z],[u,top,v],[u,top+2.55,v],[x,top+2.55,z],0xe0d4bc)
 })
 p.forEach(([x,z],i)=>{
  const [u,v]=p[(i+1)%p.length],L=Math.hypot(u-x,v-z),a=Math.atan2(v-z,u-x),c=Math.cos(a),s=Math.sin(a)
  const pt=(l,y,d)=>[x+c*l+s*d,base+y,z+s*l-c*d]
  const B=(l,y,d,w,h,t,k)=>b.block(...pt(l,y,d),w,h,t,k,a)
  const rect=(l,y,d,w,h,k)=>b.quad(pt(l-w/2,y,d),pt(l+w/2,y,d),pt(l+w/2,y+h,d),pt(l-w/2,y+h,d),k)
  const e=top-base
  b.quad([x,H(z)-.19,z],[u,H(v)-.19,v],[u,top,v],[x,top,z],small?0x948775:0xb8aca0)
  B(L/2,e-.12,.04,L,.12,.19,iron)
  B(L/2,e-.01,.07,L,.075,.22,clay)
  if(fine){
   for(let j=0;j<Math.floor(L/.23);j++)B(j*.23+.11,e+.01,.095,.105,.055,.23,0xcb805a)
   if(L>3)B(.12,-.28,.071,.074,e+.2,.08,iron)
  }
  const F=frente(b,x,z,u,v,base,paso,fila.h)
  function window(l,y,w,h,n,col=white){
   if(F.alta(l,w)>base+y+.02)return            // vano contra el terreno
   rect(l,y,.073,w+.18,h+.12,col)
   rect(l,y+.06,.09,w,h,glass)
   for(let j=1;j<n;j++)rect(l-w/2+j*w/n,y+.06,.104,.045,h,col)
   B(l,y-.07,.09,w+.26,.095,.22,stone)
  }
  if(small){
   if(fine)for(let j=0;j<10;j++){
    const step=L/Math.ceil(L/(i===3?.67:.46))
    for(let k=0;k<L-.1;k+=step){
     const l=(k+step*.5+(j%2)*step*.46)%L
     if(l<step/2||l>L-step/2)continue
     B(l,j*.303-.33,.015,step-.018,.287,.045,[0xb19e86,0xbaa98c,0xa89984,0x988b7e][(j+Math.floor(k*3))%4])
    }
   }
   if(i===3){
    window(2.53,.91,.72,1.34,1,iron)
    B(1.05,0,.09,1.01,2.32,.11,iron)
    rect(1.05,.82,.16,.81,1.37,glass)
    for(let j=0;j<7;j++)rect(.69+j*.12,.07,.17,.107,.72,0x455448)
    for(let l of [.43,1.68,2.01,3.05])B(l,0,.07,.19,2.44,.15,stone)
    B(1.75,2.33,.08,2.93,.19,.16,0xc7b99f)
    B(1.05,-.39,.42,1.4,.40,.8,0xaaa18d)
    B(1.05,-.46,1.02,1.4,.29,.45,stone)
    B(2.09,2.6,-2.14,.42,1.6,.46,stone)
    B(2.09,4.24,-2.14,.64,.1,.66,iron)
    for(let l of [1.71,3.18])B(l,-.37,1.8,.046,1.24,.046,iron)
    for(let y of [.36,.84])B(2.45,y,1.8,1.51,.047,.05,iron)
   }
  }else if(i===11){
   B(L/2,2.69,.67,L+.22,.24,1.6,0x8e8272)
   B(.22,-.46,.68,.32,3.16,1.36,0xa6a198)
   rect(4.21,-.26,.025,4.6,2.96,0xa55d49)
   if(fine)for(let j=0;j<15;j++)rect(4.21,j*.195,.032,4.58,.013,stone)
   B(4.15,-.45,.1,3.35,2.86,.15,white)
   for(let j=0;j<22;j++)rect(2.55+j*.15,-.26,.19,.014,2.6,0xbcb9ae)
   B(4.15,-.41,.21,.045,2.65,.05,iron)
   B(5.83,2.94,.09,1.02,2.24,.13,white)
   window(3.43,3.83,2.27,1.13,3)
   B(3.43,4.74,.15,2.38,.29,.12,0xc7bdae)
   B(3.48,5.61,.62,7.36,.16,1.36,0xa79987)
  }else if(i===9){
   window(3.97,.83,2.05,1.13,3);window(3.24,3.76,1.94,1.31,3)
   B(2.87,2.65,.69,5.86,.24,1.54,0x978c7a)
   B(.89,0,.07,1.06,2.08,.12,iron)
   for(let j=0;j<16;j++)B(.82,-.64,5.91-j*.29,1.45,.10+.209*(j+1),.3,0x978a76)
   B(.82,2.60,1.41,1.46,.26,.65,stone)
   B(1.34,4.19,.25,.49,1.02,.52,white)
   B(2.37,5.36,-1.56,.54,1.87,.55,0xad6c52)
   B(2.37,7.23,-1.56,.73,.11,.73,iron)
   for(let l of [3.2,5.1])B(l,-.38,3.58,.2,1.15,.66,stone)
   B(4.15,.77,3.58,2.44,.12,.89,0xb79979)
  }else if(L>3.5){
   const count=Math.floor(L/3)
   for(let j=0;j<count;j++)for(let y of [1.32,3.86])window((j+.5)*L/count,y,1.38,1.22,2)
  }
 })
 return true
}
export function campo21(b,H,fine,suelo){
 for(const [color,f] of D.faces)b.tri(...f.map(([x,z])=>[x,H(z)-.035,z]),color)
 for(const edge of D.edges)edge.slice(1).forEach(([u,v],i)=>{
  const [x,z]=edge[i],L=Math.hypot(u-x,v-z),a=Math.atan2(v-z,u-x),n=Math.ceil(L/2.5)
  for(let j=0;j<=n;j++){
   const Z=z+(v-z)*j/n
   if(!j&&i)continue
   b.block(x+(u-x)*j/n,H(Z)-.13,Z,.13,1.18,.13,0x827765,a)
  }
  for(const h of [.32,.86])b.quad([x,H(z)+h,z],[u,H(v)+h,v],[u,H(v)+h+.07,v],[x,H(z)+h+.07,z],0x665b4c)
 })
 for(const [x,z,r] of D.trees){
  if(suelo){arbol44(x,z,r,suelo(x,z),.42);for(let j=0;j<5;j++){const a=j*2.4+x,u=x+r*.72*Math.cos(a),v=z+r*.72*Math.sin(a);if(r>3)mata44(u,v,.55+.35*Math.abs(Math.sin(j+z)),suelo(u,v))}continue}   // 0.44: arbolado instanciado; la geometría antigua queda para la exportación
  const y=H(z),N=fine?9:6
  // Sotobosque dentro del radio libre, sin cruzar los accesos.
  for(let j=0;j<(fine?9:5);j++){
   const a=j*2.4+x,u=x+r*.64*Math.cos(a),v=z+r*.64*Math.sin(a),h=H(v)-.08
   const R=r*.32,peak=[u,h+R*(.65+.21*Math.sin(j+z)),v]
   const edge=k=>[u+R*Math.cos(k*1.257),h-.15,v+R*Math.sin(k*1.257)]
   for(let k=0;k<5;k++)b.tri(edge(k),peak,edge((k+1)%5),[0x4f7439,0x628846,0x739046][(k+j)%3])
  }
  b.block(x,y-.2,z,r*.13,r*1.3,r*.13,0x655844)
  function point(i,j){
   const a=i*2*Math.PI/N+j*.24,t=j*Math.PI/5,R=r*Math.sin(t)*(.88+.11*Math.cos(3*a+z+j))
   return [x+R*Math.cos(a),y+r*(1.65-1.17*Math.cos(t)),z+R*Math.sin(a)]
  }
  for(let i=0;i<N;i++)for(let j=0;j<5;j++){
   const A=point(i,j),B=point(i+1,j),C=point(i+1,j+1),E=point(i,j+1)
   const k=(r>4?[0x304c35,0x375c3e,0x426e45,0x56834b,0x709454]:[0x455935,0x536939,0x658442,0x77994c,0x91ab5d])[j]
   if(j)b.tri(A,B,C,k)
   if(j<4)b.tri(A,C,E,k)
  }
 }
}
export function export21(scene,batch,H){
 function add(name,draw){const b=batch();draw(b);const m=b.mesh();m.name='Astra21_'+name;scene.add(m)}
 for(const id in D.models)for(const part of ['muros','cubierta'])add(id+'_'+part,b=>casa21(b,id,H,true,part))
 add('Chamorro',b=>campo21(b,H,true))
}
