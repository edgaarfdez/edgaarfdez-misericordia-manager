// Sonido del mundo: pasos según el suelo, puertas, coche, viento, lluvia, ría, chimenea y conversación lejana.
// Todo se sintetiza aquí: no hay grabaciones ni licencias de terceros. Usa el volumen de efectos de los ajustes.
let ctx,sal,ruido,eco
const lim=(v,a,b)=>Math.min(b,Math.max(a,v))
function abre(){
 if(ctx||typeof AudioContext==='undefined')return;ctx=new AudioContext();sal=ctx.createGain();sal.gain.value=.4;const c=ctx.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=4;sal.connect(c).connect(ctx.destination)
 ruido=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);const d=ruido.getChannelData(0);let s=77;for(let i=0;i<d.length;i++){s=(Math.imul(s,1664525)+1013904223)>>>0;d[i]=s/2147483648-1}
 // Sala: reverberación corta para los interiores
 const n=ctx.sampleRate*.55,b=ctx.createBuffer(2,n,ctx.sampleRate);for(let k=0;k<2;k++){const e=b.getChannelData(k);for(let i=0;i<n;i++)e[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2)}eco=ctx.createConvolver();eco.buffer=b;const g=ctx.createGain();g.gain.value=.55;eco.connect(g).connect(sal)
}
const lazo={}
function bucle(id,tipo,f,q){if(lazo[id])return lazo[id];const s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=ruido;s.loop=true;s.playbackRate.value=1;b.type=tipo;b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b).connect(g).connect(sal);s.start(0,Math.random()*2);return lazo[id]={g:g.gain,f:b.frequency,s}}
const pon=(p,v,t=.25)=>p.setTargetAtTime(v,ctx.currentTime,t)
function golpe({f=900,q=1,v=.2,d=.08,tipo='bandpass',dentro=false,pan=0,t=0,ataque=.003}){
 const a=ctx.currentTime+t,s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain(),p=ctx.createStereoPanner();s.buffer=ruido;b.type=tipo;b.frequency.value=f;b.Q.value=q;p.pan.value=pan;g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(v,a+ataque);g.gain.exponentialRampToValueAtTime(.0001,a+d);s.connect(b).connect(g).connect(p).connect(sal);if(dentro)p.connect(eco);s.start(a,Math.random()*2.5,d+.05)
}
function tono(f,f2,v,d,t=0,tipo='sine',dentro){const a=ctx.currentTime+t,o=ctx.createOscillator(),g=ctx.createGain();o.type=tipo;o.frequency.setValueAtTime(f,a);o.frequency.exponentialRampToValueAtTime(f2,a+d);g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(v,a+.004);g.gain.exponentialRampToValueAtTime(.0001,a+d);o.connect(g).connect(sal);if(dentro)g.connect(eco);o.start(a);o.stop(a+d+.02)}
// [talón Hz, volumen, duración, roce Hz, roce volumen]
const SUELO={piedra:[1500,.15,.055,3600,.030],asfalto:[720,.12,.07,2300,.045],hierba:[420,.07,.11,1500,.085],madera:[330,.20,.085,1500,.022],baldosa:[1900,.15,.05,4200,.020],alfombra:[230,.09,.10,900,.020],museo:[1250,.17,.07,3300,.022]}
export const sueloDe=t=>({acera:'piedra',borde:'piedra',calzada:'asfalto',parking:'asfalto',plaza:'piedra'})[t]??'hierba'
let camino=0,lado=1
export function paso45(tipo,v,dentro){const [f,g,d,r,h]=SUELO[tipo]??SUELO.piedra,k=lim(.55+v*.22,.5,1.5)*(.88+Math.random()*.24);lado=-lado;golpe({f:f*(.93+Math.random()*.14),q:1.1,v:g*k,d,dentro,pan:lado*.12});tono(105,58,g*.55*k,.07,0,'sine',dentro);golpe({f:r,q:.7,v:h*k,d:d*1.5,t:.055,dentro,pan:lado*.12})}
export function puerta45(tipo){if(!ctx||ctx.state!=='running')return
 if(tipo==='coche'){golpe({f:240,q:.8,v:.5,d:.16});tono(92,48,.42,.16);golpe({f:2100,q:2,v:.09,d:.05,t:.012})}else if(tipo==='coche-abre'){golpe({f:1700,q:3,v:.16,d:.05});golpe({f:620,q:1,v:.13,d:.13,t:.05})}
 else if(tipo==='casa'){golpe({f:1300,q:3,v:.13,d:.05,dentro:true});tono(210,120,.05,.22,.06,'triangle',true);golpe({f:300,q:.8,v:.30,d:.15,t:.52,dentro:true})}else{golpe({f:1100,q:4,v:.07,d:.04,dentro:true});golpe({f:420,q:.9,v:.055,d:.10,t:.05,dentro:true})}}
let motor
function pinta(v){if(!motor){const o=ctx.createOscillator(),p=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();o.type='sawtooth';p.type='triangle';f.type='lowpass';f.frequency.value=240;g.gain.value=0;o.connect(f);p.connect(f);f.connect(g).connect(sal);o.start();p.start();motor={o,p,f,g}}const on=v!=null,x=on?v:0,marcha=x<4?0:x<8?1:2,rpm=26+[x*7,(x-3)*5.2+6,(x-6)*4+8][marcha];pon(motor.o.frequency,rpm,.12);pon(motor.p.frequency,rpm*2.01,.12);pon(motor.f.frequency,170+rpm*4+x*14,.15);pon(motor.g.gain,on?.055+x*.0045:0,.2);const r=bucle('rueda','bandpass',520,.5);pon(r.g,on?lim(x*.013,0,.12):0,.2);pon(r.f,420+x*45,.2)}
let habla=0
function murmullo(n,cerca){habla-=1;if(habla>0||!n)return;habla=8+Math.random()*26;const f0=[112,196,150,225][Math.floor(Math.random()*4)]*(.93+Math.random()*.14),k=1+Math.floor(Math.random()*3);for(let i=0;i<k;i++){const a=ctx.currentTime+i*.19,o=ctx.createOscillator(),b=ctx.createBiquadFilter(),c=ctx.createBiquadFilter(),g=ctx.createGain(),p=ctx.createStereoPanner();o.type='sawtooth';o.frequency.setValueAtTime(f0*(1+.08*Math.sin(i*2.1)),a);o.frequency.linearRampToValueAtTime(f0*(.9+Math.random()*.2),a+.16);b.type='bandpass';b.frequency.setValueAtTime(420+Math.random()*350,a);b.frequency.linearRampToValueAtTime(380+Math.random()*420,a+.15);b.Q.value=4;c.type='lowpass';c.frequency.value=1500;p.pan.value=Math.random()*1.2-.6;g.gain.setValueAtTime(.0001,a);g.gain.linearRampToValueAtTime(.05*cerca,a+.04);g.gain.linearRampToValueAtTime(.0001,a+.17);o.connect(b).connect(c).connect(g).connect(p).connect(sal);o.start(a);o.stop(a+.2)}}
/** Un fotograma. s: {vol, dentro, sala, suelo, rapidez, escalera, aire, coche:null|v, viento, lluvia, orilla(0–1), gente, fuego, pausa} */
export function sonido45(dt,s){
 if(!ctx||ctx.state!=='running')return;const v=s.pausa?0:s.vol;pon(sal.gain,v,.15);if(s.pausa)return
 if(s.rapidez>.25&&!s.aire&&s.coche==null){const z=s.escalera?.42:s.rapidez>2.6?1.02:.56+.13*s.rapidez;camino+=s.rapidez*dt;if(camino>=z){camino-=z;if(camino>z)camino=0;paso45(s.suelo,s.rapidez,s.dentro)}}else camino=.3
 const f=s.dentro?.10:1,raf=.72+.28*Math.sin(ctx.currentTime*.31)+.18*Math.sin(ctx.currentTime*.83+1);let l=bucle('viento','bandpass',340,.55);pon(l.g,(.035+.11*s.viento)*raf*f,.6);pon(l.f,s.dentro?190:300+260*s.viento*raf,.8);l=bucle('lluvia','highpass',1900,.4);pon(l.g,s.lluvia*.10*(s.dentro?.32:1),.8);pon(l.f,s.dentro?900:1900,.5);l=bucle('ria','lowpass',430,.4);pon(l.g,s.dentro?0:s.orilla*(.10+.05*Math.sin(ctx.currentTime*.55)),.5)
 l=bucle('fuego','bandpass',700,.6);pon(l.g,s.fuego*.03,.4);if(s.fuego>.05&&Math.random()<dt*5*s.fuego)golpe({f:1400+Math.random()*2200,q:3,v:.07*s.fuego*Math.random(),d:.025,dentro:true});pinta(s.coche);if(s.gente&&!s.dentro)murmullo(s.gente,lim(s.gente/4,.25,1))
}
const despierta=()=>{abre();ctx?.resume?.()}
if(typeof addEventListener!=='undefined')for(const e of ['pointerdown','keydown'])addEventListener(e,despierta,{once:false,passive:true,capture:true})
export const estado45=()=>ctx?.state??'sin iniciar'
