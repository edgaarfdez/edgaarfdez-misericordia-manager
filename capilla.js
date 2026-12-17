import * as T from 'three'
export function capilla({box:B,col:C,lathe:L,put:P,arc:A,band:D,mats,layer}){
 const pi=Math.PI,G='bronce',S='sillar',W='nogal',M=0x94b9b0,I=0x282125,F=0xf5ebd7,R=0x853929
 mats[G]=new T.MeshStandardMaterial({color:0xe9b968,roughness:.36,metalness:.33})
 mats[S]=mats.stone.clone(); mats[S].color.set(0xdce5f1)
 mats[W]=mats.floor.clone();mats[W].color.set(0x935333);mats[W].roughness=.56
 const oval=(x,y,z,w,h,d,m,a=0)=>P(new T.SphereGeometry(1,w<.11?8:14,h<.14?6:10).scale(w,h,d),m,x,y,z,a)
 const line=(pts,r,m)=>P(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),pts.length>=10?pts.length:pts.length*3,r,6),m,0,0,0)
 const ring=(x,y,z,r,m,t=.018)=>P(new T.TorusGeometry(r,t,6,36),m,x,y,z)
 layer('nave')
 B(0,3.8,9.23,8,7,.2,S)
 for(let s of [-1,1]){
  B(3.96*s,2.13,2.68,.22,3.68,13.16,0xf3efe4)
  for(let [y,w] of [[.5,.4],[.74,.47],[2.78,.44],[2.91,.54],[3.02,.61]])B(s*3.93,y,2.68,w,.115,13.14,S)
  const x=s*1.49
  B(x,1.86,9.08,1.74,3.12,.16,W)
  for(let dx of [-.42,.42])for(let j=0;j<4;j++){
   B(x+dx,.73+j*.74,8.98,.72,.64,.08,0x38221a)
   B(x+dx,.73+j*.74,8.93,.61,.53,.06,W)
  }
  for(let dx of [-1,1])B(x+dx,1.87,9,.27,3.2,.39,S)
  B(x,3.54,9,2.35,.27,.39,S)
  // Placas sin texto apócrifo y cruces del vía crucis, según Tres Gracias.
  B(s*3.82,1.94,-2.14,.075,.79,1.11,0xb8ab96)
  for(let j=0;j<4;j++){
   const z=-2.7+j*.98
   B(s*3.78,2.52,z,.066,.235,.075,I)
   B(s*3.78,2.54,z,.064,.066,.204,I)
  }
  if(s===1){
   B(3.79,1.43,-.35,.14,2.26,1.48,0x231e19)
   for(let side of [-1,1]){
    B(3.68,1.44,-.35+side*.81,.32,2.28,.19,S)
    for(let j=0;j<3;j++)B(3.69,.71+j*.72,-.35+side*.345,.108,.625,.574,0x382a20)
   }
   B(3.66,2.65,-.35,.34,.19,1.87,S)
  }
  for(let z=7.6;z>-.95;z-=1.31){
   B(s*2,1.37,z+.23,2.6,.07,.155,W)
   for(let j=-3;j<=3;j++){
    const x=s*2+j*.391
    B(x,1.045,z+.23,.074,.45,.087,W)
    if(j<3)P(new T.TorusGeometry(.194,.035,5,12,pi),0x542a1b,x+.1955,1.133,z+.23)
   }
  }
 }
 // Cenefas geométricas sobre la bóveda de la nave (capa de la bóveda: se retiran con ella)
 layer('ceiling')
 for(let z of [-3.34,2.93]){
  const xyz=(a,d)=>[3.786*Math.cos(a),2.99+3.786*Math.sin(a),z+d]
  for(let j=0;j<6;j++){
   const a=j*pi/6,b=a+pi/6
   for(let sign of [0,1]){
    const pts=Array.from({length:10},(_,i)=>xyz(a+(b-a)*i/9,.06+5.73*(sign?1-i/9:i/9)))
    line(pts,.072,0xf6f0df)
   }
   line([xyz(a,.04),xyz(a,5.81)],.078,0xf6f0df)
  }
 }
 layer('inside')
 for(let s of [-1,1]){
  for(let y of [2.77,2.95])B(s*3.54,y,-6.53,.39,.13,4.65,S)
  for(let z of [-8.52,-4.59])B(s*3.45,3.62,z,.33,1.36,.41,S)
 }
 // Cascarón de la cabecera y transición al arco
 D(0,3.03,-9.04,3.69,.29,.28,0,pi,S)
 for(let i=0;i<22;i++){
  const x=(i-10.5)*.34,h=Math.sqrt(3.77**2-x*x)
  B(x,3+h/2,-9.075,.342,h,.08,S)
 }
 for(let s of [-1,1])for(let i=0;i<14;i++){
  let z=-8.94+i*.35,h=Math.sqrt(Math.max(0,3.7**2-(z+6.36)**2))
  B(s*(h+.17),4.95,z,.46,.39,.36,S)
 }
 for(let s of [-1,1]){
  for(let i=0;i<17;i++){
   let a=(i+.5)*pi/17
   P(new T.BoxGeometry(.24,.34,.414),S,s*3.48,3.01+2.17*Math.sin(a),-6.46+2.17*Math.cos(a),0,0,-a)
  }
  // Frontones sobre los paramentos laterales del presbiterio
  for(let sign of [-1,1]){
   P(new T.BoxGeometry(.31,.14,2.23),S,s*3.38,3.54,-6.46+sign*1.03,0,0,sign*.383)
  }
  for(let z of [-8.59,-4.33]){
   B(s*3.43,1.9,z,.4,2.4,.4,S)
   for(let y of [2.77,2.88,3.02])B(s*3.43,y,z,.58,.087,.57,S)
  }
 }
 // Basamento de madera tallada y campos centrales en relieve
 for(let side of [-1,1]){
  const x=side*1.5
  B(x,1.46,-8.25,1.08,.64,.16,R)
  for(let dx of [-.49,.49])B(x+dx,1.46,-8.12,.048,.62,.08,G)
  for(let y of [1.18,1.74])B(x,y,-8.12,1,.045,.08,G)
  for(let j=0;j<8;j++){
   const a=j*pi/4
   oval(x+.19*Math.cos(a),1.46+.158*Math.sin(a),-8.09,.105,.041,.045,G,a)
  }
  for(let j=0;j<9;j++){
   let y=2.04+j*.255
   for(let k of [-1,1])oval(x+k*.33,y,-8.31,.045,.097,.04,G,k*.5)
  }
 }
 // Retablo policromado
 B(0,2.79,-8.78,4.64,3.92,.34,0xddd4bc)
 for(let j of [-1,0,1]){
  let x=j*1.48,w=j?.43:.61
  B(x,2.97,-8.58,2*w,2.17,.12,j?0x915741:0x35565c)
  oval(x,4,-8.56,w,w,.09,j?R:M)
  for(let r of [w,w+.085])A(x,4,-8.39,r,.032,G)
  for(let s of [-1,1])B(x+s*w,2.98,-8.4,.065,2.06,.21,G)
  for(let y of [1.32,1.87,4.55])B(x,y,-8.37,w*2+.23,.08,.32,G)
  for(let i=0;i<3;i++){
   ring(x+(i-1)*.28,1.6,-8.38,.115,G)
   oval(x+(i-1)*.28,1.6,-8.4,.054,.075,.04,M)
  }
 }
 for(let s of [-1,1])for(let u of [.86,2.18]){
  let x=s*u
  L(x,1.14,-8.28,[[.18,0],[.18,.54],[.135,.66],[.158,1.1],[.112,3.06],[.21,3.26],[.18,3.35]],R)
  for(let y of [1.24,1.71,1.82,4.21,4.38,4.47])C(x,y,-8.28,.197,.064,G)
  for(let i=-2;i<=2;i++)oval(x+i*.074,4.31,-8.12,.04,.14,.037,G,-i*.31)
  for(let j=0;j<8;j++){
   let y=1.47+j*.397,X=x+s*.28
   A(X,y,-8.36,.155,.023,G,j%2?0:pi,pi*1.69)
   oval(X,y,-8.34,.048,.095,.035,G,s*.64)
  }
 }
 for(let [y,w,m] of [[1.03,5.19,M],[1.14,5.12,G],[4.58,4.85,G],[4.69,5.02,R],[4.79,5.15,G]])B(0,y,-8.43,w,.106,.61,m)
 for(let i=-12;i<=12;i++){
  let x=i*.18,h=Math.sqrt(2.42**2-x*x)*.52
  B(x,4.8+h/2,-8.72,.181,h,.17,M)
  oval(x,4.8+h,-8.58,.116,.085,.09,G)
  if(i%2===0)ring(x,4.91+h*.43,-8.57,.14,G)
 }
 for(let j=0;j<3;j++)B(0,1+j*.29,-6.42,2.76,.28,.84,W)
 B(0,1.67,-6.42,3.1,.12,1.12,F)
 B(0,1.48,-5.86,3.08,.42,.036,F)
 B(0,1.46,-5.82,.38,.53,.04,0x56244d)
 B(0,1.45,-5.85,3.09,.028,.034,G)
 for(let s of [-1,1]){
  B(s*2.83,1.04,-6.74,1.36,.74,1.65,W)
  B(s*2.83,1.46,-6.74,1.46,.12,1.76,0x542348)
  B(s*2.83,1.395,-6.74,1.48,.04,1.8,G)
  B(s*2.66,.86,-5.52,1.36,.41,.42,W)
  for(let i=-6;i<=6;i++){
   C(s*2.66+i*.095,1.16,-5.52,.038,.18,F)
   oval(s*2.66+i*.095,1.28,-5.52,.019,.054,.019,'glow')
  }
 }
 layer('grille')
 for(let j=-16;j<=16;j++){
  const x=j*.21
  C(x,1.84,-4.15,.019,3.03,I,.019,8)
  L(x,.54,-4.15,[[.025,0],[.029,.58],[.056,.69],[.03,.76],[.055,.81],[.023,.94],[.019,2.5],[.064,2.57],[.019,2.61],[.036,2.74],[.001,2.97]],I,8)
  if(j%2===0)A(x,3.19,-4.15,.195,.014,I)
 }
 for(let y of [.46,3.13,3.18])B(0,y,-4.15,7,.048,.086,I)
 for(let x of [-1,0,1])B(x,1.82,-4.15,.07,2.68,.089,I)
 for(let side of [-1,1]){
  for(let j=0;j<3;j++){
   const x=side*(.4+j*1.04)
   for(let k of [-1,1])A(x+k*.189,3.33,-4.13,.173,.015,I,k>0?0:pi*.34,pi*1.66)
   oval(x,3.47,-4.15,.064,.092,.064,I)
  }
 }
 for(let i=0;i<32;i++){
  let a=i*pi/16
  B(.44*Math.cos(a),3.88+.44*Math.sin(a),-4.14,i%2?.45:.74,.028,.032,G,a)
 }
 oval(0,3.88,-4.11,.22,.22,.08,M);ring(0,3.88,-4.02,.21,G,.029)
 layer('ceiling')
 for(let r of [3.58,3.64,3.72])P(new T.TorusGeometry(r,.046,6,72),r===3.64?M:G,0,5.13,-6.36,0,0,pi/2)
 for(let i=0;i<12;i++){
  const a=i*pi/6
  for(let j=0;j<3;j++){
   const h=7.51-.065*j,r=.4+.228*j
   oval(r*Math.sin(a),h,-6.36+r*Math.cos(a),.067,.056,.067,j===1?M:G)
  }
 }
 layer('EcceHomo')
 // Estudio de la talla sobre la columna, en coordenadas locales
 const skin=0xc08d70,hair=0x34211c
 L(0,0,0,[[.45,0],[.45,.07],[.39,.11],[.39,.18],[.34,.22]],W)
 for(let s of [-1,1]){
  line([[s*.12,.22,.05],[s*.14,.55,.01],[s*.085,.92,-.1]],.082,skin)
  oval(s*.13,.24,.1,.082,.055,.14,skin)
 }
 L(0,.82,0,[[.275,0],[.23,.29],[.2,.34]],F)
 oval(0,1.32,-.045,.24,.36,.158,skin)
 C(0,1.65,0,.088,.2,skin)
 oval(0,1.815,.037,.148,.194,.14,hair)
 oval(0,1.8,.093,.116,.15,.117,skin)
 oval(0,1.69,.135,.097,.083,.073,hair)
 for(let s of [-1,1]){
  for(let i=0;i<4;i++)oval(s*(.126+i*.007),1.76,-.044+i*.035,.031,.155,.044,hair,s*.14)
  line([[s*.18,1.51,0],[s*.266,1.28,.13],[-s*.076,1.32+s*.046,.31]],.066,skin)
  oval(-s*.102,1.31+s*.046,.34,.108,.042,.054,skin,-s*.44)
  C(s*.091,1.31-s*.046,.312,.062,.025,G)
 }
 L(0,.18,.32,[[.189,0],[.189,.071],[.14,.11],[.133,.98],[.16,1.01],[.167,1.064]],0x434149)
 for(let j=-1;j<=1;j++)for(let i=-2;i<=2;i++){
  let a=j*.78+i*.07
  B(.29*Math.sin(a),1.82+.29*Math.cos(a),0,.014,.235-.027*Math.abs(i),.017,G,-a)
 }
 for(let i=0;i<12;i++){
  let a=i*pi/6
  line([[.215*Math.cos(a),1.136,.215*Math.sin(a)],[.25*Math.cos(a),.98,.25*Math.sin(a)],[.28*Math.cos(a),.83,.28*Math.sin(a)]],.018,F)
 }
 layer('Clemencia')
 // Estudio aislado, sin atribuir un emplazamiento
 for(let j=0;j<44;j++){
  let a=j*pi/22,r=.54+.036*Math.cos(a*12)
  line([[r*Math.sin(a),0,r*Math.cos(a)*.74],[.37*Math.sin(a),.84,.29*Math.cos(a)],[.245*Math.sin(a),1.33,.16*Math.cos(a)]],.048,j%3?0xe1d6be:F)
 }
 oval(0,1.31,0,.268,.319,.18,F)
 oval(0,1.68,0,.176,.24,.16,F)
 oval(0,1.669,.072,.118,.165,.132,0xe1bda0)
 for(let s of [-1,1]){
  line([[s*.05,1.89,0],[s*.18,1.72,.034],[s*.29,1.35,0],[s*.4,.66,-.19],[s*.6,.04,-.26]],.101,F)
  line([[s*.2,1.41,0],[s*.28,1.12,.17],[s*.06,1.22,.31]],.079,F)
  oval(s*.045,1.24,.329,.065,.044,.091,0xe1bda0)
 }
 ring(0,1.68,-.08,.342,G,.01)
 for(let j=0;j<12;j++){
  let a=j*pi/6
  for(let i=0;i<3;i++)B(.35*Math.cos(a),1.68+.35*Math.sin(a),-.08,.066,.01,.012,G,i*pi/3)
 }
}
