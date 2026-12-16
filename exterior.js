import detail from './pulido.json'
const granite=0xa8a397, iron=0x354149, ivory=0xede9d8
export function calle(b,fine,segments,strip){
 const B=b.block
 for(const [i,[x,z,a]] of detail.cars.entries()){
  const body=[0xd4d7d4,0x44607a,0x843d39,0x3e464c,0xebece5,0x838991][i%6]
  const at=(u,y,v)=>[x+Math.cos(a)*u-Math.sin(a)*v,y,z+Math.sin(a)*u+Math.cos(a)*v]
  const box=(u,y,v,w,h,d,c)=>B(...at(u,y,v),w,h,d,c,a)
  box(0,.098,0,4,.012,1.67,0x41444a)
  box(0,.32,0,4.14,.6,1.75,body)
  for(const s of [-1,1]){
   const A=at(s*1.52-.15,.92,-.82),C=at(s*1.52-.15,.92,.82)
   const D=at(s*1.01-.18,1.44,.68),E=at(s*1.01-.18,1.44,-.68)
   b.quad(A,C,D,E,0x40525c)
   b.quad(at(-1.67,.92,s*.82),at(1.37,.92,s*.82),at(.83,1.44,s*.68),at(-1.19,1.44,s*.68),0x293d49)
   for(const t of [-1,1]){
    // Perfil circular y llanta sobre el mismo lote de geometría del paseo.
    const wheel=(r,k,d)=>at(1.31*t+r*Math.cos(k*Math.PI/6),.39+r*Math.sin(k*Math.PI/6),s*d)
    for(let k=0;k<12;k++){
     b.quad(wheel(.3,k,.74),wheel(.3,k,.92),wheel(.3,k+1,.92),wheel(.3,k+1,.74),0x212324)
     b.tri(wheel(0,k,.92),wheel(.3,k,.92),wheel(.3,k+1,.92),0x28292b)
     if(fine)b.tri(wheel(0,k,.924),wheel(.166,k,.924),wheel(.166,k+1,.924),granite)
    }
    if(fine){

     box(s*2.07,.68,t*.58,.034,.14,.4,s>0?ivory:0xbb3226)
    }
   }
  }
  box(-.18,1.44,0,2.04,.08,1.39,body)
  box(-.18,.92,0,.1,.54,1.61,body)
 }
 // Junta longitudinal y losas alternas en la banda del paseo ya cartografiada.
 segments(strip.walk,(L,a,p)=>{
  const n=Math.ceil(L/2.5)
  for(let i=0;i<n;i++){
   const l=(i+.5)*L/n
   for(const s of [-1,1]){const pt=(u,v)=>p(l+u*(L/n-.024)*.5,.092,s*.734+v*.7235);b.quad(pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1),[0xd5caba,0xcac0b1,0xcfc6b6][(i+1+s)%3])}
  }
 })
 segments(strip.bank,(L,a,p)=>{
  B(...p(L/2,.116,-.23),L,.105,.69,granite,a)
  if(fine)for(let i=0;i<L;i+=1.65)B(...p(i,.221,-.23),.022,.006,.67,0x746e63,a)
 })
 for(const [id,type,P] of strip.zones){
  if(type!=='pitch'||id==='413171949')continue
  const [x,z]=P.reduce(([x,z],[u,v])=>[x+u/4,z+v/4],[0,0])
  const [u,v]=id==='187918554'?[P[1],P[2]]:[P[0],P[3]]
  const a=Math.atan2(v[1]-u[1],v[0]-u[0]),L=Math.hypot(v[0]-u[0],v[1]-u[1])
  const pos=(l,r)=>[x+l*Math.cos(a)-r*Math.sin(a),z+l*Math.sin(a)+r*Math.cos(a)]
  const ring=(l,r,start,end)=>Array.from({length:25},(_,j)=>pos(l+r*Math.cos(start+(end-start)*j/24),r*Math.sin(start+(end-start)*j/24)))
  let lines=[ring(0,3,0,Math.PI*2)]
  for(const s of [-1,1]){
   const l=s*(L/2-1.6)
   lines.push(ring(l,5.3,s>0?Math.PI/2:-Math.PI/2,s>0?1.5*Math.PI:Math.PI/2))
   const [u,v]=pos(l,0)
   B(u,2.08,v,.1,.095,3.15,ivory,a)
   for(const d of [-1,1]){
    const [X,Z]=pos(l,d*1.52)
    B(X,.05,Z,.11,2.04,.11,ivory,a)
    B(X+s*.48*Math.cos(a),.058,Z+s*.48*Math.sin(a),.96,.07,.07,iron,a)
   }
  }
  segments(lines,(l,t,p)=>B(...p(l/2,.081),l+.01,.008,.113,ivory,t))
 }
}
export const grove=detail.grove
