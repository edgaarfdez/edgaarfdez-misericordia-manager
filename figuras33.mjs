import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
// Secciones transversales en metros. Se agrupan las superficies por articulación,
// con un único material y colores por vértice, sin texturas externas.
const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const moldes=new Map()
function pieza(nombre,dibujar){
 if(!moldes.has(nombre)){
  const xyz=[],rgb=[],idx=[]
  function punto(x,y,z,c){
   const i=xyz.length/3
   xyz.push(x,y,z);rgb.push(...new T.Color(c).toArray());return i
  }
  function tejido(c,secciones,n=10){
   let ini=xyz.length/3
   for(const [y,rx,rz,z=0,x=0] of secciones)for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n
    punto(x+rx*Math.sin(a),y,z+rz*Math.cos(a),c)
   }
   for(let j=0;j<secciones.length-1;j++)for(let i=0;i<n;i++){
    let a=ini+j*n+i,b=ini+j*n+(i+1)%n
    idx.push(a,b,a+n,b,b+n,a+n)
   }
   const fin=ini+n*(secciones.length-1)
   for(let i=1;i<n-1;i++)idx.push(ini,ini+i+1,ini+i,fin,fin+i,fin+i+1)
  }
  function paño(c,...p){
   const ids=p.map(q=>punto(...q,c))
   for(let j=2;j<ids.length;j++)idx.push(ids[0],ids[j-1],ids[j])
  }
  dibujar(tejido,paño)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(idx);g.computeVertexNormals();moldes.set(nombre,g)
 }
 const mesh=new T.Mesh(moldes.get(nombre),material)
 mesh.name=nombre;return mesh
}
const sombraMat=new T.MeshBasicMaterial({transparent:true,opacity:.26,color:0x151825,depthWrite:false})
const base=new T.CircleGeometry(1,18).rotateX(-Math.PI/2)
function sombra(grupo,w,d){
 const m=new T.Mesh(base,sombraMat);m.name='Contacto';m.scale.set(w,1,d);m.position.y=.024;grupo.add(m)
}
const ropa=[0x202637,0x99394a,0xd19332,0xc0ad99,0x356057,0x344760,0x71899e,0x984e31,0xb7b0a1,0x536576,0x20697c,0x765573]
export function persona(indice=0,estilo=0){
 const i=indice%ropa.length,formal=i===0||i===5,mayor=i===3||i===8
 const piel=[0xe2ac86,0xc68a6b,0xa56951,0xe0b496,0xdb9768][i%5]
 const pelo=mayor?0xb7b2ac:[0x302423,0x533529,0x241e1b,0x7e553c,0x342820][i%5]
 const traje=ropa[i],pantalon=formal?traje:[0x293d54,0x3e3740,0x5c5146,0x3e4d59][i%4]
 const suela=formal?0x211c20:i%2?0x504438:0xddd8c9
 const root=new T.Group(),cadera=new T.Group(),ext=[]
 root.name=formal?'Traje de calle':'Paseante'
 root.add(cadera);sombra(root,.35,.23)
 const alto=i?[.98,.92,1.04,.94,1.01][i%5]:1
 root.scale.set(i?[1.09,.92,.99,1.14,.91][i%5]:1,alto,1)
 const cuerpo=pieza('Torso_'+i,(f,p)=>{
  f(traje,[[.79,.187,.136],[.91,.176,.124],[1.08,.157,.112],[1.31,.203,.146],[1.416,.226,.122,-.012],[1.47,.111,.085],[1.49,.077,.068]])
  f(piel,[[1.445,.061,.059],[1.58,.058,.06,.012]])
  if(formal){
   f(0xfaf8ed,[[1.446,.095,.102],[1.51,.073,.068]])
   p(0xfffcf4,[-.096,1.45,.094],[0,1.148,.154],[.096,1.45,.094])
   p(0x921e3d,[0,1.472,.104],[-.022,1.395,.139],[0,1.15,.161],[.022,1.395,.139])
   for(const s of [-1,1]){
    p(0x3d4558,[s*.077,1.48,.094],[s*.158,1.37,.105],[s*.112,1.34,.138],[0,1.125,.144])
    p(0x30374a,[s*.14,1.327,.12],[s*.105,1.36,.137],[0,1.123,.149])
   }
   p(0xfffaeb,[.087,1.307,.141],[.139,1.319,.113],[.13,1.339,.119])
   f(0xe4c273,[[1.37,.014,.01,.131,.099],[1.397,.014,.01,.131,.099]],6)
  }else{
   f(i%2?0xebe0cb:0x2d3947,[[1.414,.122,.125],[1.493,.093,.092]])
   if(i%3===1)f(0x53362c,[[.91,.032,.04,.119,.09],[1.46,.027,.028,.09,-.132]])
   if(i===2||i===6)f(0x443936,[[.98,.123,.065,-.145],[1.32,.154,.086,-.152],[1.39,.112,.053,-.145]])
  }
 })
 cadera.add(cuerpo)
 const cara=pieza('Rostro_'+i+'_'+estilo,(f,p)=>{
  f(piel,[[0,.047,.05,.044],[.033,.074,.081,.027],[.09,.094,.096,.018],[.165,.094,.106,.007],[.205,.078,.09],[.236,.031,.051]],12)
  f(pelo,[[.145,.097,.113,.004],[.194,.101,.109],[.239,.075,.074,-.005],[.259,.034,.039,-.013]],12)
  f(pelo,[[.052,.07,.031,-.052],[.14,.096,.068,-.045],[.189,.093,.059,-.05]])
  if(estilo===1||!estilo&&(i===1||i===4||i===7))f(pelo,[[-.113,.092,.049,-.08],[.1,.105,.079,-.04],[.18,.094,.062,-.05]])
  if(estilo===2)f(pelo,[[.19,.102,.116],[.253,.119,.124,-.01],[.296,.076,.087,-.025],[.307,.028,.034,-.04]])
  for(const s of [-1,1]){
   f(piel,[[.064,.014,.014,.007,s*.091],[.114,.016,.02,.004,s*.09]],6)
   p(0x3e3029,[s*.022,.106,.114],[s*.055,.104,.103],[s*.035,.098,.114])
   p(pelo,[s*.018,.121,.113],[s*.055,.128,.099],[s*.057,.119,.101])
  }
  p(piel,[-.016,.071,.113],[0,.068,.134],[.016,.071,.113],[0,.117,.111])
  p(0x975e51,[-.023,.04,.109],[.023,.04,.109],[0,.036,.113])
  if(i===2)f(0xdac6a0,[[.183,.149,.153],[.198,.15,.154],[.201,.103,.119],[.267,.085,.092]])
 })
 cara.position.set(0,1.533,.017);cadera.add(cara)
 for(const s of [-1,1]){
  const muslo=pieza('Muslo_'+pantalon,f=>f(pantalon,[[-.43,.071,.075,.003],[-.29,.078,.082],[0,.084,.111]]))
  const pierna=pieza('Pierna_'+i,f=>{
   f(pantalon,[[-.41,.066,.071],[-.24,.061,.067,-.012],[-.117,.076,.079,-.018],[.023,.071,.074]])
   f(suela,[[-.493,.073,.139,.058],[-.458,.075,.14,.058],[-.419,.066,.084,.006],[-.392,.057,.063]])
  })
  muslo.position.set(s*.087,.905,0);pierna.position.y=-.402
  const brazo=pieza('Manga_'+i,f=>f(traje,[[-.327,.056,.06],[-.15,.062,.073],[.003,.069,.08],[.052,.042,.053]]))
  const mano=pieza('Antebrazo_'+i,f=>{
   f(traje,[[-.254,.045,.052],[-.103,.057,.061],[.015,.057,.06]])
   f(formal?0xf9f8f2:traje,[[-.277,.044,.048],[-.245,.046,.054]])
   f(piel,[[-.397,.025,.026,.008],[-.35,.037,.048],[-.271,.035,.034]])
  })
  brazo.position.set(s*.211,1.373,0);brazo.rotation.z=.074*s;mano.position.y=-.31
  cadera.add(muslo,brazo);muslo.add(pierna);brazo.add(mano)
  ext.push({s,muslo,pierna,brazo,mano})
 }
 let paso=i*1.6,peso=0
 // En vista de conjunto la silueta ocupa menos de unos 30 píxeles.
 // Una malla compartida por fase conserva la forma y el color del modelo.
 let silueta
 function compacto(fase){
  const key='Silueta_'+i+'_'+fase
  if(!moldes.has(key)){
   const piezas=[]
   function incluir(o,padre){
    o.updateMatrix()
    const m=new T.Matrix4().multiplyMatrices(padre,o.matrix)
    if(o.isMesh)piezas.push(o.geometry.clone().applyMatrix4(m))
    for(const hijo of o.children)incluir(hijo,m)
   }
   incluir(cadera,new T.Matrix4())
   const g=mergeGeometries(piezas)
   g.computeBoundingSphere()
   moldes.set(key,g)
  }
  if(!silueta){
   silueta=new T.Mesh(moldes.get(key),material);silueta.name='Silueta';root.add(silueta)
  }
  silueta.geometry=moldes.get(key);silueta.visible=true
 }
 function animar(dt=0,ritmo=0,giro=0,reloj=0,lejos=false,saludo=false,carga=false){
  if(!Number.isFinite(dt+ritmo+giro+reloj))throw Error('Pose inválida '+[dt,ritmo,giro,reloj].join('/'))
  peso+=((ritmo>.04?1:0)-peso)*(1-Math.exp(-dt*9))
  paso+=dt*Math.min(11,ritmo*5.45)
  root.rotation.y+=Math.atan2(Math.sin(giro-root.rotation.y),Math.cos(giro-root.rotation.y))*(1-Math.exp(-dt*10))
  const fase=lejos&&peso>.42?Math.round(paso*2/Math.PI)%4:-1
  cadera.visible=!lejos
  if(silueta)silueta.visible=lejos
  if(lejos&&moldes.has('Silueta_'+i+'_'+fase)){compacto(fase);return}
  const ang=lejos?fase*Math.PI/2:paso,w=lejos?Number(fase>=0):peso
  cadera.position.y=.008+(lejos?0:.006*Math.sin(reloj*2+i))+w*(.019-.017*Math.cos(2*ang))
  const correr=Math.max(0,Math.min(1,(ritmo-1.6)/1.2))
  cuerpo.rotation.x=mayor?.064:(.024+.14*correr)*w
  cuerpo.rotation.y=.071*Math.sin(ang)*w
  cara.rotation.y=lejos?0:.13*Math.sin(reloj*1.1+i)*(1-w)
  for(const {s,muslo,pierna,brazo,mano} of ext){
   let swing=Math.sin(ang)*s*w, flex=Math.max(0,Math.cos(ang)*s)*w
   muslo.rotation.x=-(.415+.28*correr)*swing-.16*flex
   pierna.rotation.x=.034+.63*flex
   brazo.rotation.x=.32*swing+.07
   mano.rotation.x=-.15-.18*flex-.81*correr
   if(carga){brazo.rotation.x=-.57;mano.rotation.x=-2.08}
   if(saludo&&s===1){brazo.rotation.x=-1.05;mano.rotation.x=-1.28+.22*Math.sin(reloj*3)}
  }
  if(lejos)compacto(fase)
 }
 return {root,animar}
}

export function turismo(i){
 const g=new T.Group(),c=[0x234568,0x9e3435,0xeae8df,0x617469,0x686b78,0xb48f69][i%6]
 const coche=pieza('Turismo_'+(i%6),(f,p)=>{
  // Perfiles de carrocería con esquinas recortadas, lunas, montantes y pilotos.
  function banda(t,y,w,cola,morro,h,W,C,M){
   const aro=(y,w,a,b)=>[[-w+.12,y,a],[w-.12,y,a],[w,y,a+.18],[w,y,b-.18],[w-.12,y,b],[-w+.12,y,b],[-w,y,b-.18],[-w,y,a+.18]]
   const A=aro(y,w,cola,morro),B=aro(h,W,C,M)
   for(let k=0;k<8;k++){let j=(k+1)%8;p(t,A[k],A[j],B[j],B[k])}
   p(t,...B)
  }
  const alto=i%3===0?1.47:1.35,tras=i%3===1?-.98:-1.43
  banda(0x292c33,.16,.74,-1.89,1.91,.33,.798,-1.955,1.958)
  banda(c,.33,.799,-1.955,1.96,.68,.812,-1.93,1.86)
  banda(c,.68,.812,-1.93,1.86,.828,.785,-1.83,1.18)
  banda(0x273b4d,.828,.765,-1.813,1.164,alto,.633,tras,.45)
  banda(c,alto,.64,tras,.46,alto+.052,.59,tras+.08,.39)
  for(const s of [-1,1]){
   for(const z of [-.38,tras+.18])p(c,[s*.77,.83,z-.05],[s*.77,.83,z+.05],[s*.64,alto,z+.04],[s*.64,alto,z-.04])
   for(const z of [-1.32,1.29])for(const [r,t,w] of [[.301,0x191c21,.826],[.169,0xabb0b5,.831]]){
    const anillo=x=>Array.from({length:14},(_,j)=>[x*s,.302+Math.cos(j*.449)*r,z+Math.sin(j*.449)*r])
    let A=anillo(w),B=anillo(.674)
    p(t,...A)
    for(let k=0;k<14;k++){let j=(k+1)%14;p(t,A[k],A[j],B[j],B[k])}
   }
   for(const [z,t] of [[1.94,0xfff3cf],[-1.954,0xd22929]])p(t,[s*.36,.51,z],[s*.67,.51,z],[s*.68,.648,z],[s*.4,.65,z])
   f(c,[[.874,.065,.09,.65,s*.819],[.968,.076,.105,.65,s*.819]])
  }
  p(0x23252c,[-.32,.35,1.97],[.32,.35,1.97],[.32,.53,1.97],[-.32,.53,1.97])
 })
 g.name='Automóvil';g.add(coche);sombra(g,1,2.13)
 return g
}
