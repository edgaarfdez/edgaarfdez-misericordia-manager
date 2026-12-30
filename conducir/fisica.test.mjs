import test from 'node:test'
import assert from 'node:assert/strict'
import {crearCoche,conducir,huella,COCHE} from './fisica.mjs'

const rueda=(c,mando,seg,choca,dt=1/60)=>{let golpes=0;for(let t=0;t<seg-1e-9;t+=dt){if(conducir(c,mando,dt,choca).golpe)golpes++}return golpes}

test('acelera hacia delante desde parado sin pasar del límite urbano',()=>{
 const c=crearCoche({x:0,z:0,rumbo:0})
 rueda(c,{avance:1},2);assert.ok(c.v>4&&c.v<COCHE.vmax,'v='+c.v);assert.ok(c.z>3&&Math.abs(c.x)<1e-9)
 rueda(c,{avance:1},30);assert.ok(c.v>COCHE.vmax*.95&&c.v<=COCHE.vmax)
})
test('al soltar pierde velocidad y acaba completamente parado',()=>{
 const c=crearCoche({x:0,z:0,rumbo:0});rueda(c,{avance:1},3);const v=c.v
 rueda(c,{},1);assert.ok(c.v<v&&c.v>0)
 rueda(c,{},30);assert.equal(c.v,0)
})
test('atrás frena primero y solo después mete la marcha atrás',()=>{
 const c=crearCoche({x:0,z:0,rumbo:0});rueda(c,{avance:1},3);const v=c.v,libre=crearCoche({...c});libre.v=v
 rueda(c,{avance:-1},.5);rueda(libre,{},.5)
 assert.ok(c.v>0&&c.v<libre.v-1,'frena más que dejar rodar');assert.ok(c.freno&&!c.atras)
 rueda(c,{avance:-1},5);assert.ok(c.v<0&&c.v>=-COCHE.vatras);assert.ok(c.atras&&!c.freno)
 const z=c.z;rueda(c,{avance:1},.3);assert.ok(c.freno&&c.z<=z,'acelerar en marcha atrás frena antes de avanzar')
})
test('el freno de mano detiene antes que el pedal suelto y nunca invierte la marcha',()=>{
 const c=crearCoche({x:0,z:0,rumbo:0});rueda(c,{avance:1},3)
 rueda(c,{mano:true,avance:1},3);assert.equal(c.v,0)
})
test('parado no gira sobre sí mismo',()=>{
 const c=crearCoche({x:0,z:0,rumbo:0});rueda(c,{giro:1},2);assert.equal(c.rumbo,0);assert.ok(c.volante!==0,'las ruedas sí se orientan')
})
test('girar a la derecha lleva a la derecha, y marcha atrás invierte el rumbo',()=>{
 // Con Y arriba y mirando a +z, la derecha es -x
 const c=crearCoche({x:0,z:0,rumbo:0});rueda(c,{avance:1,giro:1},2);assert.ok(c.x<-.5&&c.rumbo<0)
 const r=crearCoche({x:0,z:0,rumbo:0});rueda(r,{avance:-1,giro:1},2);assert.ok(r.z<0&&r.rumbo>0)
})
test('el radio de giro es el de un turismo y a velocidad alta no derrapa en seco',()=>{
 const c=crearCoche({x:0,z:0,rumbo:0});c.v=3;rueda(c,{avance:.2,giro:1},1)
 const a=c.rumbo,x=c.x,z=c.z;rueda(c,{avance:.2,giro:1},.5)
 const radio=Math.hypot(c.x-x,c.z-z)/Math.abs(c.rumbo-a);assert.ok(radio>3.8&&radio<7,'radio='+radio)
 const r=crearCoche({x:0,z:0,rumbo:0});rueda(r,{avance:1},20);rueda(r,{avance:1,giro:1},1)
 const antes=r.rumbo;rueda(r,{avance:1,giro:1},.25)
 assert.ok(Math.abs(r.rumbo-antes)/.25*r.v<=COCHE.lateral*1.05,'aceleración lateral limitada')
})
test('un muro detiene el coche, avisa del golpe y deja salir marcha atrás',()=>{
 const muro=(x,z,rumbo)=>huella(x,z,rumbo).some(p=>p[1]>6)
 const c=crearCoche({x:0,z:0,rumbo:0})
 const golpes=rueda(c,{avance:1},4,muro)
 assert.ok(golpes>0);assert.ok(c.z+COCHE.largo/2<=6+1e-6);assert.ok(Math.abs(c.v)<1.5)
 rueda(c,{avance:-1},3,muro);assert.ok(c.z<2,'z='+c.z)
})
test('un fotograma largo no atraviesa un obstáculo fino',()=>{
 const poste=(x,z,rumbo)=>huella(x,z,rumbo).some(p=>p[1]>6&&p[1]<6.2)
 const c=crearCoche({x:0,z:0,rumbo:0});c.v=COCHE.vmax
 conducir(c,{avance:1},.5,poste);assert.ok(c.z+COCHE.largo/2<=6+1e-6,'z='+c.z)
})
test('si ya está solapado con algo, puede moverse para salir',()=>{
 const zona=(x,z)=>Math.hypot(x,z)<.5
 const c=crearCoche({x:0,z:0,rumbo:0});rueda(c,{avance:1},2,zona);assert.ok(c.z>1)
})
test('la huella cubre esquinas y costados girada con el coche',()=>{
 const p=huella(10,20,Math.PI/2),xs=p.map(q=>q[0]),zs=p.map(q=>q[1])
 assert.ok(Math.abs(Math.max(...xs)-(10+COCHE.largo/2))<1e-9);assert.ok(Math.abs(Math.max(...zs)-(20+COCHE.ancho/2))<1e-9)
 assert.ok(p.length>=8)
})

test('solapado, puede salir pero no hundirse más',()=>{
 const muro=(x,z,rumbo)=>huella(x,z,rumbo).filter(p=>p[1]>1.5).length   // empieza ya metido
 const c=crearCoche({x:0,z:0,rumbo:0}),n=muro(0,0,0);assert.ok(n>0)
 rueda(c,{avance:1},2,muro);assert.ok(muro(c.x,c.z,c.rumbo)<=n&&c.z<.7,'z='+c.z)
 rueda(c,{avance:-1},2,muro);assert.ok(c.z<-1)
})

test('un bolardo no se cuela entre los puntos de la carrocería',()=>{
 // Con el radio de contacto que usa el coche (0,2 m) no puede quedar hueco en el contorno
 const m=.2,p=huella(0,0,0,m),a=COCHE.ancho/2-m,l=COCHE.largo/2-m,borde=[]
 for(let t=-1;t<=1;t+=.02)borde.push([a*t,l],[a*t,-l],[a,l*t],[-a,l*t])
 assert.ok(Math.max(...borde.map(([x,z])=>Math.min(...p.map(q=>Math.hypot(q[0]-x,q[1]-z)))))<=m)
})
