// Patio de servicio abierto que se distingue entre las crujías en la ortofoto.
export function trasera({T,box,put,white,wood,trim}){
 const dark=0x5b5754
 function wing(x,z,w,d,y,rise){
  box(x,(y-.16)/2,z,w,y+.16,d,white)
  const long=w>d,m=Math.min(w,d)/2+.14,l=Math.max(w,d)/2+.14
  const p=(u,v,t)=>new T.Vector3(x+(long?u:v),y+t,z+(long?v:u))
  function facet(a,b,c){
   const g=new T.BufferGeometry().setFromPoints(long?[a,c,b]:[a,b,c])
   g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1],2))
   g.computeVertexNormals();put(g,'roof',0,0,0)
  }
  function ridge(a,b){put(new T.TubeGeometry(new T.LineCurve3(a,b),1,.076,6),dark,0,0,0)}
  ridge(p(m-l,0,rise),p(l-m,0,rise))
  for(let f of [-1,1]){
   let a=p(-l*f,m*f,0),b=p(l*f,m*f,0),c=p((l-m)*f,0,rise),e=p((m-l)*f,0,rise),d=p(l*f,-m*f,0)
   facet(a,c,b);facet(a,e,c);facet(b,c,d);ridge(b,c);ridge(c,d)
  }
 }
 wing(12,-25.58,23.13,6.12,6.24,1.42)
 wing(4.44,-19.09,7.88,7.08,6.19,1.56)
 wing(19.97,-19.08,7.85,7.09,6.2,1.48)
 wing(12.26,-16.46,7.87,2.14,5.84,.51)
 box(12.17,-.014,-20.01,7.8,.12,5.07,'walk')
 for(let [x,z,n,span,a] of [[12,-28.66,8,22,Math.PI],[12,-22.49,3,7,0],[.465,-19.1,3,6.64,-Math.PI/2],[8.41,-20,2,4.6,Math.PI/2],[16.02,-20,2,4.6,-Math.PI/2],[23.94,-19,2,6,Math.PI/2]]){
  for(let j=0;j<n;j++){
   let u=span*((j+.5)/n-.5)
   function part(y,v,w,h,d,m){box(x+u*Math.cos(a)+v*Math.sin(a),y,z-u*Math.sin(a)+v*Math.cos(a),w,h,d,m,0,a)}
   for(let y of [1.73,4.64]){
    part(y,.02,1.49,1.81,.16,trim);part(y,.11,1.15,1.53,.08,'glass')
    part(y,.18,.069,1.55,.064,wood);part(y,.18,1.21,.058,.06,wood);part(y-.92,.13,1.6,.105,.32,trim)
   }
  }
 }
}
