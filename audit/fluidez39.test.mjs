import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
import {crearSuave} from '../fluido/suave39.mjs'
import {crearCadencia} from '../fluido/cadencia39.mjs'
import {crearRitmo} from '../grafico/ritmo.mjs'
import {porPasos,agotar} from '../pasos39.mjs'
import {tejados} from '../tejados.js'
import {armar,enMarcha} from '../fluido/armar39.js'

test('Vecinos y vehículos se dibujan entre los dos últimos pasos, sin tocar la simulación',()=>{
 const S=crearSuave(),n={giro:0,a:{punto:{x:0,y:0,z:0}}},via={en:s=>({x:s,y:0,z:0})},c={s:10,via,p:via.en(10)}
 S.antes([n],[c]);n.a.punto={x:.1,y:0,z:0};n.giro=.4;c.s=10.5;c.p=via.en(10.5);S.alfa=.5
 const e=S.persona(n);assert.ok(Math.abs(e.p.x-.05)<1e-9&&Math.abs(e.giro-.2)<1e-9)
 S.vehiculo(c,a=>assert.ok(Math.abs(a.s-10.25)<1e-9&&Math.abs(a.p.x-10.25)<1e-9))
 assert.equal(c.s,10.5);assert.equal(c.p.x,10.5);assert.equal(n.a.punto.x,.1)
})
test('Un traslado no se convierte en un deslizamiento y el giro toma el camino corto',()=>{
 const S=crearSuave(),n={giro:3.1,a:{punto:{x:0,y:0,z:0}}};S.antes([n]);n.a.punto={x:40,y:0,z:0};S.alfa=.3;assert.equal(S.persona(n).p.x,40)
 n.a.punto={x:0,y:0,z:0};n.giro=3.1;S.antes([n]);n.giro=-3.1;S.alfa=.5;const g=S.persona(n).giro;assert.ok(Math.abs(Math.abs(g)-Math.PI)<.05,'giro '+g)
})
test('El límite de imágenes reparte los avisos de la pantalla sin deriva',()=>{
 for(const [hz,lim,espera] of [[120,60,60],[120,30,30],[144,60,60],[60,30,30],[120,90,90],[60,120,60]]){
  const c=crearCadencia();let n=0;for(let i=0;i<hz*10;i++)if(c.toca(i*1000/hz,lim))n++
  assert.ok(Math.abs(n/10-espera)<=espera*.12,`${hz} Hz con límite ${lim}: ${n/10}`)
 }
})
test('La calidad automática nunca persigue más imágenes de las que da la pantalla',()=>{
 const c=crearCadencia();for(let t=0;t<4000;t+=16.67)c.latido(t);assert.equal(c.hercios,60)
 c.configurar({fps39:120});assert.ok(c.objetivo(c.limite())>16)
 const d=crearCadencia();for(let t=0;t<4000;t+=8.333)d.latido(t);assert.equal(d.hercios,120);d.configurar({fps39:120});assert.ok(Math.abs(d.objetivo(d.limite())-8.33)<.1)
 // A 30 imágenes elegidas por el jugador, 33 ms no es lentitud
 const r=crearRitmo();r.objetivo(33.3);for(let t=0;t<20000;t+=33.3)r.medir(t,33.3,true);assert.equal(r.escala,1)
})
test('Ahorro y ventana sin foco reducen el ritmo',()=>{
 const c=crearCadencia();c.configurar({energia39:'eficiencia'});assert.equal(c.limite(),30);assert.equal(c.limite({pie:true}),60);assert.equal(c.limite({foco:false}),15)
})
test('El trabajo por pasos da el mismo resultado y suelta el hilo',async()=>{
 function* g(){let s=0;for(let i=0;i<40;i++){const t=performance.now();while(performance.now()-t<2);s+=i;yield}return s}
 let turnos=0;const id=setInterval(()=>turnos++,1);const r=await porPasos(g(),4);clearInterval(id);assert.equal(r,780);assert.equal(agotar(g()),780);assert.ok(turnos>3,'turnos '+turnos)
})
test('Armar el tejado deja los materiales cortados y la cubierta opaca, con sus dos variantes ensayadas',()=>{
 const R=tejados(),muro=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial()),tapa=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial()),vistos=[]
 R.register({id:'x',marco:{X0:0,Z0:0,A:0},rect:[-1,1,-1,1],suelo:0,luz:4,ocultar:()=>[tapa],cortar:()=>[muro]})
 const cam={a:.3,elev:1}
 for(const f of armar(R,'x',{tapas:()=>[tapa],cortadas:()=>[muro]},l=>l.forEach(m=>vistos.push([m===tapa?'tapa':'muro',m.material.transparent])),cam))f()
 assert.ok(muro.material.clippingPlanes?.length);assert.deepEqual(vistos,[['tapa',true],['tapa',false],['muro',false]])
 assert.equal(tapa.material.transparent,false);assert.equal(tapa.visible,true);assert.equal(tapa.position.y,0);assert.equal(R.abierto('x'),false);assert.equal(enMarcha(R),false)
 R.toggle('x',true);assert.equal(enMarcha(R),true)
})
test('El menú no arrastra el mundo y el interior antiguo no entra en el juego',async()=>{
 const {build}=await import('esbuild'),{compactar}=await import('../compactar.mjs')
 const menu=await build({entryPoints:['start.js'],bundle:true,write:false,metafile:true,minify:true,logLevel:'silent'});assert.ok(menu.outputFiles[0].contents.length<160e3)
 const mundo=await build({entryPoints:['mundo39.js'],bundle:true,write:false,metafile:true,plugins:[compactar],define:{TEXTURAS_3612:'""'},loader:{'.bin':'empty'},logLevel:'silent'})
 for(const f of ['retablo.bin','ecce-homo.bin','clemencia.bin','capilla-interior/src/index.js','carga35.js'])assert.ok(!Object.keys(mundo.metafile.inputs).some(k=>k.includes(f)),f)
 // Los originales siguen en el repositorio para poder recuperarlos
 for(const f of ['retablo','ecce-homo','clemencia'])assert.ok(fs.existsSync('modules/capilla-interior/modelos/'+f+'.bin'))
})
