export const claves=['Saciedad','Energía','Higiene','Diversión','Social','Comodidad']
export const iniciales=(id=0)=>Object.fromEntries(claves.map((k,i)=>[k,84-(id*(i+5)+i*4)%30]))
export function sumar(n,efectos){
 for(const [k,v] of Object.entries(efectos))n.necesidades[k]=Math.max(0,Math.min(100,n.necesidades[k]+v))
}
export function animo(n,t){
 const [a,e,h,d,s,c]=claves.map(k=>n.necesidades[k])
 if(n.hasta>t&&n.afecto<0)return 'Enfadado'
 if(e<23)return 'Cansado'
 if(a<19||c<20||h<12)return 'Estresado'
 if(s<22)return 'Triste'
 if(d<27)return 'Aburrido'
 if(n.hasta>t||Math.min(a,e,h,d,s,c)>63)return 'Feliz'
 if(e>72&&d>55)return 'Motivado'
 return 'Tranquilo'
}
export function evolucion(n,dt,t,lluvia=0){
 const mov=n.v>.08,esfuerzo=mov?(n.corre?2:1):.5
 const a=n.necesidades
 sumar(n,{Saciedad:-.084*dt,Energía:-.061*dt*esfuerzo,Higiene:-.047*dt*esfuerzo,
  Diversión:dt*(mov&&n.actividad==='paseo'?.047:-.032),
  Social:dt*(n.social?.71:n.rasgo==='Reservado'?-.018:-.04),
  Comodidad:dt*(n.sentado?.47:mov?-.045-.071*lluvia:-.009)})
 n.animo=animo(n,t)
}
export function rutina(n,j,t,dt){
 evolucion(n,dt,t,j.lluvia)
 const a=n.necesidades
 if(n.dentro==='casa'){
  const noche=j.hora>=22||j.min<n.turno-39
  n.estado=noche?'Durmiendo':a.Higiene<65?'Aseo':a.Saciedad<82?(j.hora<11?'Desayunando':'Comiendo'):'Descansando'
  sumar(n,{Energía:dt*(noche?.28:.34),Comodidad:.5*dt,Higiene:n.estado==='Aseo'?dt*3:0,
   Saciedad:/Desayunando|Comiendo/.test(n.estado)?dt*3:0,Diversión:.11*dt,Social:.077*dt})
 }else if(n.dentro==='mercado'||n.sentado&&n.actividad==='terraza')sumar(n,{Saciedad:dt*.85,Diversión:dt*.27})
 else if(n.dentro==='visita'||n.dentro==='cap'||n.dentro==='sm'||n.dentro==='sf')
  sumar(n,{Social:dt*.45,Diversión:dt*.47,Comodidad:dt*.39})
 else if(n.sentado)sumar(n,{Energía:dt*.45,Diversión:.22*dt})
 else if(n.dentro==='laboral'||n.dentro==='estudio')sumar(n,{Social:.067*dt,Comodidad:.1*dt})
}
