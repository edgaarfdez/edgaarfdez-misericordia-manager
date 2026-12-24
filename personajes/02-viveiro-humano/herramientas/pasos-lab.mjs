const ev=(F,f,a)=>F.p.evaluate(f,a),clip=async(F,o,s=1)=>{await ev(F,async o=>{Object.assign(LAB.S,{gesto:'',vs:'',vsClip:'',de:'',emo:'',rampa:0,hueso:false,contacto:false,cuerpo:false,estira:false},o);if(LAB.S.modo!=='clip')await LAB.modo('clip');else await LAB.monta()},o);await F.pasa(s)},esc=(n,s)=>async F=>{await ev(F,async n=>{LAB.S.esc=n;await LAB.modo('escena')},n);await F.pasa(s)}
const tecla=(F,L,s)=>ev(F,L=>{LAB.tecla.clear();L.forEach(k=>LAB.tecla.add(k))},L).then(()=>F.pasa(s)).then(()=>ev(F,()=>JSON.stringify(LAB.walk.estado())))
export default [
['inicio',async F=>{await F.pasa(1)}],
['cara',async F=>{await clip(F,{clip:'conversar_d',emo:'alegre'},1);await ev(F,()=>{LAB.act.p.cara.dice('Boas tardes');LAB.camara('cara')});await F.pasa(.3)}],
['rostro_mujer',async F=>{await clip(F,{id:'MM-CAR-13',clip:'espera_b'},1);await ev(F,()=>LAB.camara('cara'));await F.pasa(.2)}],
['mira',async F=>{await clip(F,{id:'MM-PRO-01',clip:'espera',sigue:true},.5);await ev(F,()=>LAB.camara('perfil'));await F.pasa(1.5);await ev(F,()=>{LAB.S.sigue=false})}],
['contactos',async F=>{await clip(F,{id:'hombre',clip:'andar',hueso:true,contacto:true,cuerpo:true},1.2);return ev(F,()=>document.querySelector('#medida').textContent)}],
['estira',async F=>{await clip(F,{clip:'sentadillas',estira:true},1.1);return ev(F,()=>document.querySelector('#medida').textContent)}],
['compara',async F=>{await clip(F,{id:'nino',clip:'trote',vs:'mayora',vsClip:'andar_mayor'},1.1)}],
['mezcla',async F=>{await clip(F,{id:'MM-CAR-27',clip:'andar',gesto:'movil_llamar',zona:'brazo_der'},1.4)}],
['cuesta16',async F=>{await clip(F,{id:'hombre',clip:'espera',rampa:.16},1)}],
['bici',async F=>{await clip(F,{id:'MM-CAR-05',clip:'bici_pedalear'},.6)}],
...['escalera:3.6','cuesta:3','calle:3.6','puerta:5.6','silla:5','banco:6','vehiculo:3.4','charla:3','andas:5'].map(q=>{const [n,s]=q.split(':');return ['esc_'+n,esc(n,+s)]}),
['paseo_anda',async F=>{await ev(F,async()=>{LAB.S.id='MM-PRO-01';await LAB.modo('pasear')});await F.pasa(.5);return tecla(F,['KeyS'],1)}],
['paseo_corre',F=>tecla(F,['KeyW','ShiftLeft'],1.2)],
['paseo_salta',async F=>{await tecla(F,[],1);await ev(F,()=>LAB.walk.salta());return tecla(F,[],.3)}],
['paseo_agacha',F=>tecla(F,['KeyC'],1.4)],
['paseo_gesto',async F=>{await tecla(F,[],1.2);await ev(F,()=>LAB.walk.gesto('saludar_mano','superior'));return tecla(F,['KeyA'],.9)}],
['paseo_sienta',async F=>{await ev(F,()=>LAB.walk.pon(-2.3,6.3,3.1));await tecla(F,[],.2);await ev(F,()=>LAB.walk.usa());return tecla(F,[],4.5)}],
['paseo_levanta',async F=>{await tecla(F,['KeyW'],.2);return tecla(F,[],3)}],
['paseo_mesa',async F=>{await ev(F,()=>LAB.walk.pon(2.4,6.6,0));await tecla(F,[],.2);await ev(F,()=>LAB.walk.usa());const r=await tecla(F,[],5);await tecla(F,['KeyW'],.2);await tecla(F,[],3);return r}],
['paseo_puerta',async F=>{await ev(F,()=>LAB.walk.pon(-8,-6.8,0));await tecla(F,[],.2);await ev(F,()=>LAB.walk.usa());return tecla(F,[],2.2)}],
['paseo_cruza',async F=>{await tecla(F,[],.7);return tecla(F,['KeyW'],1.6)}],
['paseo_escalera',async F=>{await ev(F,()=>LAB.walk.pon(6.5,-16,0));await tecla(F,[],.3);return tecla(F,['KeyW'],2.6)}],
['paseo_cuesta',async F=>{await ev(F,()=>LAB.walk.pon(2.6,-15.2,0));return tecla(F,['KeyW'],3)}],
['paseo_cae',async F=>{await ev(F,()=>LAB.walk.pon(7,-11.6,1.57));await tecla(F,['KeyW'],.75);return tecla(F,[],.6)}],
['paseo_charla',async F=>{await ev(F,()=>LAB.walk.pon(.1,7.6,0));await tecla(F,[],.6);await ev(F,()=>LAB.walk.usa());return tecla(F,[],1.1)}],
...[50,100,250,500].map(n=>['multitud_'+n,async F=>{await ev(F,async n=>{if(LAB.S.modo!=='carga'){LAB.modo('carga');await new Promise(r=>setTimeout(r,2500))}LAB.prueba(n)},n);await F.p.waitForFunction(n=>document.querySelector('#carga').hidden,n);await F.p.waitForTimeout(400);
 return ev(F,n=>{const c=[];let t=performance.now();for(let i=0;i<60;i++){const r=LAB.R.render;LAB.R.render=()=>{};const a=performance.now();LAB.cuadroYa(t+=33);c.push(performance.now()-a);LAB.R.render=r}LAB.cuadroYa(t+=33);c.sort((a,b)=>a-b);const i=LAB.R.info.render;return JSON.stringify({personas:n,cpu_ms_mediana:+c[30].toFixed(2),cpu_ms_p95:+c[57].toFixed(2),dibujos:i.calls,triangulos:i.triangles})},n)}]),
['multitud_30_propias',async F=>{await ev(F,async()=>{if(LAB.S.modo!=='carga'){LAB.modo('carga');await new Promise(r=>setTimeout(r,2500))}const s=document.querySelector('#ind');s.value='30';s.onchange()});await F.p.waitForTimeout(6000);
 return ev(F,()=>{const c=[];let t=performance.now();for(let i=0;i<60;i++){const r=LAB.R.render;LAB.R.render=()=>{};const a=performance.now();LAB.cuadroYa(t+=33);c.push(performance.now()-a);LAB.R.render=r}LAB.cuadroYa(t+=33);c.sort((a,b)=>a-b);const i=LAB.R.info.render;return JSON.stringify({instanciadas:100,propias:30,cpu_ms_mediana:+c[30].toFixed(2),cpu_ms_p95:+c[57].toFixed(2),dibujos:i.calls,triangulos:i.triangles})})}],
]
