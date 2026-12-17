// Local coordinates, metres. Y is always the base of a solid. Dimensions
// other than the surveyed footprint are editable estimates.
const stone=0xb6a084,ash=0xd2bd98,slate=0x46505c,iron=0x364049,wood=0x663b2a,dark=0x252629,pi=Math.PI
function frame(b,x,z,h,a){
 const c=Math.cos(a),s=Math.sin(a)
 const P=(u,y,v)=>[x+c*u-s*v,y+h,z+s*u+c*v]
 const B=(u,y,v,w,t,d,k=stone,r=0)=>b.block(...P(u,y,v),w,t,d,k,a+r)
 const Q=(p,q,r,t,k)=>b.quad(P(...p),P(...q),P(...r),P(...t),k)
 const T=(p,q,r,k)=>b.tri(P(...p),P(...q),P(...r),k)
 function arc(u,y,v,r,w,k,axis=false,start=0,end=pi){
  let p=(i,l)=>{let t=start+i*(end-start)/24;return [u+(axis?0:l*Math.cos(t)),y+l*Math.sin(t),v+(axis?l*Math.cos(t):0)]}
  for(let i=0;i<24;i++)Q(p(i,r),p(i+1,r),p(i+1,r+w),p(i,r+w),k)
 }
 function door(u,v,r,y,n){
  B(u,0,v,2*r,y,.14,wood)
  arc(u,y,v-.08,0,r,wood)
  for(let j=0;j<n;j++){
   let l=r+.16*j, k=j%2?stone:ash
   arc(u,y,v-.1-j*.018,l,.157,k)
   for(let f of [-1,1]){ B(u+f*(l+.08),0,v,.152,y,.24,k);B(u+f*(l+.08),y-.18,v,.21,.18,.33,ash) }
  }
  for(let i=-5;i<=5;i++)B(u+i*r/6,0,v-.08,.024,y,.03,dark)
 }
 return {B,Q,T,P,arc,door}
}
export function temple(batch,row,H,part){
 const [id,p,x,z]=row,sm=id==='151228821',h=H(z),a=sm?-.15:-.23
 const b=batch(),{B,Q,T,P,arc,door}=frame(b,...(sm?[-87.86,680.5]:[74.22,616.82]),h,a)
 const length=sm?23:48,w=sm?3.85:5.86,e=sm?11:14
 function ridge(u,v,l,r,y,rise){
  for(const f of [-1,1])Q([u+f*r,y,v],[u,y+rise,v],[u,y+rise,v+l],[u+f*r,y,v+l],slate)
  for(const t of [v,v+l])T([u-r,y,t],[u+r,y,t],[u,y+rise,t],stone)
 }
 if(part==='cubierta'){
  b.flat(p,()=>h+8.9,slate)
  ridge(0,-.26,length+.55,w+.33,e,3.35)
  if(sm)for(let f of [-1,1])Q([f*3.76,10,1],[f*8.15,8.98,1],[f*8.15,8.98,21],[f*3.76,10,21],slate)
  else for(let f of [-1,1])Q([-10,11,38+f*5],[-10,15,38],[10,15,38],[10,11,38+f*5],slate)
  const n=sm?24:5
  for(let i=0;i<n;i++){
   let point=j=>[w*Math.cos(j*pi/n),e,length+w*Math.sin(j*pi/n)]
   T(point(i),point(i+1),[0,e+3.35,length],slate)
  }
 }else if(part==='interior'){
  b.flat(p,()=>h+.06,0xb7aa96)
  if(sm)for(const f of [-1,1]){
   for(let j=1;j<=3;j++){
    const v=j*5.5
    for(let i=0;i<16;i++){
       let pt=(j,y)=>[f*3.45+.53*Math.cos(j*pi/8),y,v+.53*Math.sin(j*pi/8)]
       Q(pt(i,0),pt(i+1,0),pt(i+1,5.6),pt(i,5.6),stone)
    }
    for(let y of [.08,.32,5.26,5.5])B(f*3.45,y,v,1.22,.19,1.22,ash)
   }
   for(let i=0;i<4;i++)arc(f*3.45,5.65,2.75+i*5.5,2.38,.46,ash,true)
  }
  else {
   for(let f of [-1,1])for(let i=0;i<9;i++){
    let v=9+i*2.35
    B(3*f,.53,v,3.65,.095,.46,wood);B(3*f,.58,v-.22,3.65,.56,.09,wood)
    for(let t of [-1,1])B(3*f+t*1.6,.05,v,.13,.5,.4,wood)
   }
   for(let i=0;i<6;i++)for(let j=0;j<12;j++){
    let t=i*pi/5,r=1-j/12
    B(w*r*Math.cos(t),10+5*Math.sqrt(1-r*r),length+w*r*Math.sin(t),.27,.26,.7,ash,t-pi/2)
   }
  }
 }else{
  for(let i=0;i<p.length;i++){
   let [u,v]=p[i],[r,t]=p[(i+1)%p.length]
   b.quad([u,H(v)-.31,v],[r,H(t)-.31,t],[r,h+8.9,t],[u,h+8.9,v],stone)
  }
  for(let f of [-1,1])B(f*w,8.7,length/2,.35,e-8.7,length,stone)
  B(0,-.24,0,w*2,e+.24,.5,stone)
  for(let i=0;i<Math.floor(e/.51);i++){
    let y=i*.51, inner=y<6?2.36:sm&&y<10.5?1.88:1
    for(const f of [-1,1]){
     B(f*(inner+w)/2,y,-.261,w-inner,.019,.018,0x948067)
     B(f*(inner+(w-inner)*(.3+(i%2)*.44)),y,-.26,.019,.51,.025,0x9c8469)
    }
  }
  for(const f of [-1,1])for(const y of [.23,.62,e-.34]) B(f*(w+2.6)/2,y,-.3,w-2.6,.19,.38,ash)
  for(const f of [-1,1])for(let j=0;j<4;j++)B(f*(1.68+j*.14),.08,-.57,.095,3.06,.095,ash)
  B(0,0,-.54,.064,3.15,.048,dark)
  for(const f of [-1,1])B(f*.18,1.28,-.55,.09,.13,.06,0xa58451)
  for(let i=0;i<6;i++)B(0,e+3.46+i*.09,0,.24,.1,.24,ash)
  B(0,e+3.87,0,.8,.115,.15,ash)
  door(0,-.36,1.4,3.16,sm?5:3)
  if(sm){
   arc(0,3.16,-.475,0,1.37,ash)
   for(let j=0;j<15;j++)B((j-7)*.38,5.86,-.59,.18,.27,.39,stone)
   for(let f of [-1,1]){
    B(f*1.98,-.05,-.56,1.16,.5,.75,ash)
    B(f*1.98,3.03,-.57,1.1,.24,.68,ash)
    for(let j=0;j<5;j++)B(f*(1.46+j*.16),.45,-.66+j*.063,.135,2.58,.22,stone)
   }
   for(let j=0;j<3;j++)B(0,6.12+j*.11,-.48,6+j*.22,.1,.76+j*.13,ash)
  }
  for(let i=0;i<(sm?4:9);i++)B(0,-.14-i*.14,-.6-i*.37,sm?7.4:11.9,.18,.41,ash)
  if(sm){
   arc(0,8.6,-.32,0,1.58,iron,false,0,2*pi)
   arc(0,8.6,-.37,1.54,.21,ash,false,0,2*pi)
   for(let i=0;i<12;i++){
    const t=i*pi/6,c=Math.cos(t),s=Math.sin(t)
    arc(1.09*c,8.6+1.09*s,-.38,.21,.095,ash,false,0,2*pi)
    const p=(r,d)=>[c*r-s*d,8.6+s*r+c*d,-.414]
    Q(p(.46,-.05),p(.85,-.09),p(.85,.09),p(.46,.05),ash)
   }
   arc(0,8.6,-.41,1.39,.13,stone,false,0,2*pi)
   arc(0,8.6,-.39,.38,.16,ash,false,0,2*pi)
   B(0,6.12,-.48,5.9,.18,.56,ash)
  }else{
   door(-4.3,-.48,1.13,1.34,2);door(4.3,-.48,1.13,1.34,2)
   B(0,8.2,-.33,1.56,2.65,.2,iron);B(0,10.86,-.47,2,.22,.52,ash)
   T([-1.15,11,-.47],[1.15,11,-.47],[0,11.86,-.47],ash)
  }
  for(let f of sm?[-1,1]:[-1]){
   let u=f*(sm?5.78:7.13),v=sm?.85:7.45,y=sm?14.4:16.5
   B(u,-1,v,4.14,y+1,4.25,stone)
   for(let j of [1,8.9,y-.34,y,y+4.16,y+4.42]) B(u,j,v,4.61,.21,4.71,ash)
   if(sm&&f===-1){
    for(let k=0;k<4;k++){
     let t=k*pi/2
     const pt=(l,Y,d)=>[u+l*Math.cos(t)-d*Math.sin(t),y+Y,v+l*Math.sin(t)+d*Math.cos(t)]
     B(u+Math.sign(Math.cos(t+pi/4))*1.55,y,v+Math.sign(Math.sin(t+pi/4))*1.55,1.02,4.14,1.02,stone)
     for(let j=0;j<12;j++){
      const p=(i,d)=>pt(1.04*Math.cos(i*pi/12),2.6+1.04*Math.sin(i*pi/12),d)
      Q(p(j,2.06),p(j+1,2.06),p(j+1,1.04),p(j,1.04),ash)
      for(let d of [1.04,2.06])Q(p(j,d),p(j+1,d),pt(1.04*Math.cos((j+1)*pi/12),4.15,d),pt(1.04*Math.cos(j*pi/12),4.15,d),stone)
     }
    }
    B(u,y+4.05,v,4.4,.15,4.4,ash)
    B(u,y+2.55,v,2.21,.28,.36,wood)
    for(let j=0;j<5;j++)B(u,y+1.48+j*.22,v,1.12-.13*j,.23,1.12-.13*j,0x514b39)
   }else for(let j of [-1,1]){
    B(u+j*1.61,y,v,.66,4.2,3.95,stone)
    B(u,y,v+j*1.62,3.95,4.2,.65,stone)
    B(u,y+.25,v+j*1.97,1.85,2.55,.09,dark)
    arc(u,y+2.8,v+j*2.04,0,.93,dark)
    B(u+j*1.98,y+.25,v,.09,2.55,1.87,dark)
    arc(u+j*2.04,y+2.8,v,0,.93,dark,true)
   }
   for(let side of [-1,1]){
    B(u+side*1.92,-.27,v-2.08,.38,y,.32,ash)
    for(let j=1;j<y/.68;j++)B(u+side*1.92,j*.68,v-2.252,.39,.026,.017,0x88735d)
   }
   if(sm&&f===1){
    B(u,y,v-2.08,4.08,4.08,.22,0xe7d9ba)
    arc(u,y+2,v-2.22,1.12,.11,iron,false,0,2*pi)
    B(u,y+2,v-2.25,.07,.87,.06,iron);B(u+.32,y+2,v-2.25,.69,.07,.06,iron)
   }
   if(sm){
    for(let j=0;j<8;j++){
     let p=(i,k)=>[u+2.06*Math.cos(i*pi/4)*Math.cos(k*pi/10),y+4.61+1.96*Math.sin(k*pi/10),v+2.06*Math.sin(i*pi/4)*Math.cos(k*pi/10)]
     for(let k=0;k<4;k++)Q(p(j,k),p(j+1,k),p(j+1,k+1),p(j,k+1),slate)
     T(p(j,4),p(j+1,4),[u,y+6.57,v],slate)
     if(j%2)B(u+2.08*Math.sign(Math.cos(j*pi/4)),y+4.6,v+2.08*Math.sign(Math.sin(j*pi/4)),.23,.8,.23,ash)
    }
   }else for(let i=0;i<4;i++){
    let q=j=>[u+2.98*Math.cos(pi/4+j*pi/2),y+4.6,v+2.98*Math.sin(pi/4+j*pi/2)]
    T(q(i),q(i+1),[u,y+6.6,v],slate)
    let [X,Y,Z]=q(i);B(X,Y,Z,.22,.77,.22,ash)
   }
   B(u,y+6.56,v,.12,1.1,.12,iron)
  }
  const n=sm?3:5
  for(let j=0;j<n;j++){
   let t=pi*(j+.5)/n,u=w*Math.cos(t),v=length+w*Math.sin(t)
   let r=frame(b,...[P(u,0,v)[0],P(u,0,v)[2]],h,a+t-pi/2)
   r.B(0,0,0,2*w*Math.tan(pi/(2*n)),e,.41,stone)
   r.B(0,4,.28,1.04,e-6,.16,iron)
   for(let f of [-1,1])r.B(f*.67,3.83,.34,.19,e-5.67,.24,ash)
   r.arc(0,e-2,.46,.54,.22,ash)
   for(let k=0;k<4;k++)r.B(0,4+k*(e-6)/4,.38,1.04,.046,.078,0x927c66)
   if(!sm){
    for(let f of [-1,1])r.B(f*.26,e-1.86,.42,.12,1.12,.14,ash,f*.14)
    r.B(0,4,.4,.075,e-6,.085,ash)
   }
   r.B(w*Math.tan(pi/(2*n))-.15,0,0,.59,e,.9,ash)
  }
 }
 const m=b.mesh();m.name=(sm?'Santa_Maria':'San_Francisco')+'_'+part;return m
}
export function courtyard(b,p,H,h){
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[u,v]=p[(i+1)%p.length],d=Math.hypot(u-x,v-z),a=Math.atan2(v-z,u-x)
  const {B,Q,arc}=frame(b,x,z,h-11,a),n=5,w=d/n
  B(d/2,-1,0,d,1.52,.62,stone)
  for(const y of [.5,5.5,10.6])B(d/2,y,0,d,.26,.88,ash)
  B(d/2,4.99,0,d,.54,.53,stone)
  for(let j=0;j<n;j++){
   let l=j*w,r=w*.5-.23
   B(l,-1,0,.47,6.2,.51,stone)
   B(l,3.15,0,.73,.24,.68,ash)
   B(l,5.71,0,.36,4.9,.4,ash)
   B(l+w*.5,5.8,0,w,.81,.38,stone)
   for(let f of [-1,1]){
    for(let k=0;k<16;k++){
      const q=t=>[l+w*.5+r*Math.cos(t*pi/16),3.37+r*Math.sin(t*pi/16),f*.24]
      const A=q(k),C=q(k+1)
      Q(A,C,[C[0],5.33,C[2]],[A[0],5.33,A[2]],stone)
      if(f===1)Q(A,C,[C[0],C[1],-.24],[A[0],A[1],-.24],ash)
    }
    arc(l+w*.5,3.37,f*.27,r,.2,ash)
   }
  }
  // Inner back wall recessed towards the convent wing
  const side=Math.sign((98-x)*Math.sin(a)-(634-z)*Math.cos(a))
  B(d/2,.45,side*1.93,d,10.27,.25,0x897358)
  B(d/2,5.49,side*.93,d,.19,2.1,ash)
 }
}
export function convent(b,H){
 // Tramo occidental del convento frente a la pequeña plaza de Lourdes.
 const g=frame(b,-116.91,728.46,H(728.46),-1.566)
 const profile=[[-3,.35],[-2.63,2.4],[-1.85,3.54],[-.83,4.27],[.56,4.55],[1.41,3.94],[2.12,3.19],[2.87,.28]]
 for(let k=0;k<7;k++){
  const p=(j,l)=>[profile[j][0],profile[j][1]*l/6-.25,-.61+.54*(l/6)**3+.065*Math.sin(j*19+l*4)]
  for(let l=0;l<6;l++){
   const col=[0x685842,0x86745a,0x505432,0x534b39,0x787454][(k*7+l*3)%5]
   g.T(p(k,l),p(k+1,l),p(k,l+1),col)
   g.T(p(k+1,l),p(k+1,l+1),p(k,l+1),l%2?col:0x5a543f)
  }
 }
 g.B(0,-.16,-.71,2.22,1.96,.14,0x292620)
 g.arc(0,1.8,-.79,0,1.11,0x292620)
 g.arc(0,1.8,-.81,1.11,.22,0x817456)
 for(let f of [-1,1])g.B(f*1.22,-.16,-.72,.23,1.96,.21,0x817456)
 for(let j=-7;j<=7;j++)g.B(j*.15,-.1,-.9,.029,1.9+Math.sqrt(1.23-(j*.15)**2),.034,iron)
 for(let y of [.13,1.28,1.8])g.B(0,y,-.92,2.23,.045,.045,iron)
 g.arc(0,1.8,-.93,1.08,.054,iron)

 const {B,arc,T}=frame(b,-108.59,719.67,H(719.67),.008)
 for(let i=0;i<2;i++){
  let u=2.1+i*3.4
  B(u,0,-.17,2.13,3.22,.31,wood)
  for(let f of [-1,1])B(u+f*1.21,0,-.25,.33,3.68,.46,ash)
  B(u,3.35,-.3,3,.36,.48,ash)
  for(let j=0;j<3;j++)B(u,3.7+j*.12,-.39,3.08+j*.13,.095,.64,ash)
  B(u,4.04,-.23,1.69,1.76,.49,stone)
  for(const f of [-1,1]){
    B(u+f*.79,4,-.52,.17,1.85,.21,ash)
    B(u+f*1.3,3.94,-.44,.15,.65,.14,ash)
    B(u+f*.98,.22,-.48,.097,3.08,.14,ash)
  }
  B(u,4.18,-.51,.85,.85,.14,dark)
  arc(u,5.03,-.596,0,.425,dark)
  arc(u,5.03,-.61,.425,.11,ash)
  T([u-1.11,5.86,-.59],[u+1.11,5.86,-.59],[u,6.46,-.59],ash)
  B(u,5.72,-.49,2.12,.15,.48,ash)
  for(let j=-4;j<=4;j++)B(u+j*.217,.08,-.344,.016,3.07,.06,0x462e23)
 }
 for(let j=0;j<20;j++)B(-4+j*.64,0,-2.14,.043,2.13,.045,iron)
 for(let y of [.43,1.88])B(2.1,y,-2.14,12.4,.066,.08,iron)
 for(let i=0;i<3;i++)B(-3.9+i*.97,10.8,0,.37,1.79,.5,stone)
 for(let i=0;i<2;i++)arc(-3.415+i*.97,12.5,-.21,.31,.22,ash)
 B(-2.93,13.01,0,2.82,.21,.65,ash)
}
export function gallery(b,X,Z,a,y,w){
 const {B,Q}=frame(b,X,Z,y,a),cream=0xf5ebd6
 B(0,0,0,w,2.57,.82,0x758b90)
 for(let t of [0,.63,1.6,2.42])B(0,t,0,w,.11,.93,cream)
 for(let j=-2;j<=2;j++)B(w*j*.24,0,0,.082,2.53,.91,cream)
 for(let j=-1.5;j<2;j++)for(let f of [-1,1]){
   const u=j*w*.24
   const plane=f*.472,r=w*.094
   const strip=(x1,y1,x2,y2,t)=>{
     let dx=x2-x1,dy=y2-y1,k=t/Math.hypot(dx,dy)
     Q([x1-dy*k,y1+dx*k,plane],[x2-dy*k,y2+dx*k,plane],[x2+dy*k,y2-dx*k,plane],[x1+dy*k,y1-dx*k,plane],cream)
   }
   strip(u-r,.14,u+r,.51,.018);strip(u+r,.14,u-r,.51,.018)
   strip(u,.7,u,1.63,.02);strip(u-r,1.14,u+r,1.14,.02)
 }
 B(0,2.53,0,w+.12,.14,1.14,slate)
}
