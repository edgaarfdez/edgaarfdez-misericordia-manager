// node patrimonio45/prueba/capilla.mjs juego.html carpeta · recogimiento en la capilla con teclado: banco, arrodillarse, contemplar, techo, corona única
import {abrir} from '../../audit/fluido/arnes.mjs'
import fs from 'node:fs'
const [html,dir]=process.argv.slice(2),errores=[],dibujo=!!dir;if(dir)fs.mkdirSync(dir,{recursive:true})
const {b,p}=await abrir(html,{dibujo,ancho:1120,alto:630,q:'high',hash:'captura',errores}),js=(f,a)=>p.evaluate(f,a);let mal=0
const ok=(n,v,d='')=>{if(!v)mal++;console.log(v?'ok  ':'MAL ',n,d)},corre=(n,ms=33)=>js(({n,ms})=>{for(let i=0;i<n;i++){__cap.wake();pintar(1,ms)}},{n,ms})
const tecla=async(k,n=0)=>{await p.keyboard.down(k);if(n)await corre(n);await p.keyboard.up(k);await corre(2)},esp=async(c,max=300)=>{for(let i=0;i<max;i++){if(await js(c))return true;await corre(2);await p.waitForTimeout(40)}return false}
const foto=async n=>{if(!dir)return;await js(()=>{__gl.mudo=false;__cap.grafico.ensuciar?.();for(let i=0;i<2;i++){__cap.wake();pintar(1)}});await p.screenshot({path:dir+'/'+n+'.jpg',type:'jpeg',quality:88});await js("__gl.mudo=true")}
const opcion=async t=>{await tecla('KeyE');await js(t=>[...document.querySelectorAll('#rueda45 button')].find(b=>b.textContent.includes(t))?.click(),t);await corre(2)}
await js("__gl.mudo=true;__gl.mip=true");await p.pose({x:0,z:14,a:0,elev:.8,v:60},{min:+(process.env.MIN??720)});await p.aPie();await js("__cap.tercera.poner({x:1.41,z:10.6,yaw:0,giro:Math.PI})");await corre(20)
await tecla('KeyE');ok('El portalón carga la capilla',await esp("document.documentElement.dataset.patrimonio==='completo'"));await esp("__cap.city&&!__cap.city.pendiente",80)
const pon=(x,z,yaw,o={})=>js(({x,z,yaw,o})=>{const y=0;__cap.tercera.poner({x,z,yaw,giro:yaw+Math.PI,dist:o.dist??2.4,pitch:o.pitch??.1})},{x,z,yaw,o})
const suelo=await js("__cap.city&&0");void suelo
await js("(()=>{const f=__cap.fisica45??null})()")
await tecla('KeyW',95);await corre(20);console.log('pos',await js("JSON.stringify([__cap.tercera.pos.x,__cap.tercera.pos.y,__cap.tercera.pos.z])"))
await js(()=>{const t=__cap.tercera;t.poner({x:-.55,z:3.5,yaw:0,giro:Math.PI,pitch:.12,dist:2.6})});await corre(25)
ok('Dentro de la nave',await js("document.querySelector('.lugar41').textContent==='Capilla de la Misericordia'"),await js("document.querySelector('.lugar41').textContent"))
ok('La imagen no lleva la corona que está en el museo',await js(()=>{let n=0,v=0;__cap.scene.traverse(o=>{if(o.isMesh&&/^CC_/.test(o.material?.name??'')){n++;v+=o.visible}});return n>5&&v===0}))
await opcion('Sentarse');await corre(150);ok('Se sienta en el banco',/sentado|rezar/.test(await js("__cap.tercera.jugador.nombre")),await js("__cap.tercera.jugador.nombre+' '+__cap.tercera.pos.x.toFixed(2)+' '+__cap.tercera.pos.z.toFixed(2)"));await js("__cap.tercera.poner({yaw:.9,pitch:.16,dist:2.6})");await corre(6);await foto('banco')
await tecla('KeyW',110);ok('Se levanta y sale al pasillo',await js("!/sentado|levant/.test(__cap.tercera.jugador.nombre)&&Math.abs(__cap.tercera.pos.x+.45)<.9"),await js("__cap.tercera.jugador.nombre+' '+__cap.tercera.pos.x.toFixed(2)+' '+__cap.tercera.pos.z.toFixed(2)"))
await js("__cap.tercera.poner({x:-.35,z:.55,yaw:.0,giro:Math.PI,dist:2.6,pitch:.1})");await corre(20);await opcion('Arrodillarse');await corre(170);ok('Se arrodilla y reza',await js("__cap.tercera.jugador.nombre==='de_rodillas_rezando'"),await js("__cap.tercera.jugador.nombre"));await js("__cap.tercera.poner({yaw:.55,pitch:.12,dist:2.7})");await corre(6);await foto('rodillas')
await tecla('KeyS',120);ok('Se levanta',await js("!/rodillas/.test(__cap.tercera.jugador.nombre)"),await js("__cap.tercera.jugador.nombre"))
for(const [t,n,z] of [['Ecce-Homo','ecce',1.3],['Clemencia','clemencia',.3],['Altar mayor','altar',2.6],['techo','techo',.3]]){await js(z=>__cap.tercera.poner({x:-.35,z,yaw:0,giro:Math.PI,dist:2.2,pitch:.1}),z);await corre(10);const a=await js("[__cap.tercera.yaw,__cap.tercera.pitch]");await opcion(t);await corre(75);const c=await js("[__cap.tercera.yaw,__cap.tercera.pitch]");ok('Contempla: '+t,Math.abs(a[0]-c[0])+Math.abs(a[1]-c[1])>.05,c.map(v=>v.toFixed(2)).join());await foto(n)}
if(errores.length)console.log('ERRORES',errores.slice(0,5));console.log(mal?'FALLOS '+mal:'TODO BIEN');await b.close();process.exit(mal?1:0)
