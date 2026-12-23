// Posición real del sol y de la luna para Viveiro. Módulo puro, con pruebas.
export const LUGAR={lat:43.6615,lon:-7.5945}
const R=Math.PI/180
// Hora peninsular española: UTC+1, UTC+2 entre el último domingo de marzo y el último de octubre (01:00 UTC)
export function desfase(ms){
 const f=new Date(ms),a=f.getUTCFullYear()
 const ultimo=m=>{const d=new Date(Date.UTC(a,m+1,0,1));d.setUTCDate(d.getUTCDate()-d.getUTCDay());return d.getTime()}
 return ms>=ultimo(2)&&ms<ultimo(9)?2:1
}
// fecha: medianoche civil en UTC (como la usa el calendario del juego) · hora: hora civil local decimal
export function sol(fecha,hora){
 const civil=+fecha+hora*36e5,utc=civil-desfase(civil-36e5)*36e5
 const d=utc/864e5-10957.5,g=R*(357.529+.98560028*d),q=280.459+.98564736*d
 const L=R*(q+1.915*Math.sin(g)+.02*Math.sin(2*g)),e=R*(23.439-3.6e-7*d)
 const ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),dec=Math.asin(Math.sin(e)*Math.sin(L))
 const H=R*((280.46061837+360.98564736629*d+LUGAR.lon)%360)-ra
 return {...horizontal(H,dec),L}
}
function horizontal(H,dec){
 const f=R*LUGAR.lat,alt=Math.asin(Math.sin(f)*Math.sin(dec)+Math.cos(f)*Math.cos(dec)*Math.cos(H))
 const az=Math.atan2(-Math.sin(H),Math.tan(dec)*Math.cos(f)-Math.sin(f)*Math.cos(H))
 return {alt:alt/R,az:(az/R+360)%360}
}
export function luna(fecha,hora){
 const civil=+fecha+hora*36e5,utc=civil-desfase(civil-36e5)*36e5,d=utc/864e5-10957.5
 const L=R*(218.316+13.176396*d),M=R*(134.963+13.064993*d),F=R*(93.272+13.22935*d)
 const l=L+R*6.289*Math.sin(M),b=R*5.128*Math.sin(F),e=R*23.439
 const ra=Math.atan2(Math.sin(l)*Math.cos(e)-Math.tan(b)*Math.sin(e),Math.cos(l)),dec=Math.asin(Math.sin(b)*Math.cos(e)+Math.cos(b)*Math.sin(e)*Math.sin(l))
 const H=R*((280.46061837+360.98564736629*d+LUGAR.lon)%360)-ra
 const fase=(1-Math.cos(l-sol(fecha,hora).L))/2
 return {...horizontal(H,dec),fase}
}
// Tabla de luz por altura solar. Radiancias lineales; el sol en irradiancia.
const CLAVES=[
 // alt, cenit, horizonte, halo hacia el sol, sol, exposición
 [-18,[.0022,.0032,.0066],[.0042,.0052,.0088],[.0042,.0052,.0088],[0,0,0],3.3],
 [-9, [.0052,.0100,.026], [.015,.020,.038],  [.036,.027,.034],[0,0,0],2.75],
 [-4, [.020,.042,.105],   [.066,.066,.105],  [.32,.155,.080], [0,0,0],1.75],
 [-.8,[.050,.105,.23],    [.20,.185,.23],    [.95,.42,.16],   [.05,.02,.006],1.16],
 [2.5,[.080,.170,.36],    [.32,.33,.39],     [1.25,.68,.31],  [1.55,.78,.29],.96],
 [8,  [.098,.215,.46],    [.44,.51,.61],     [1.10,.84,.56],  [2.95,2.02,1.12],.82],
 [22, [.108,.245,.545],   [.55,.68,.84],     [.92,.92,.90],   [3.95,3.30,2.48],.71],
 [45, [.104,.245,.575],   [.57,.735,.93],    [.86,.94,1.02],  [4.35,3.92,3.30],.655],
 [70, [.100,.240,.580],   [.58,.76,.96],     [.80,.92,1.05],  [4.50,4.12,3.55],.64]
]
const mez=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export function paleta(alt){
 let i=1;while(i<CLAVES.length-1&&alt>CLAVES[i][0])i++
 const a=CLAVES[i-1],b=CLAVES[i];let t=Math.min(1,Math.max(0,(alt-a[0])/(b[0]-a[0])));t=t*t*(3-2*t)
 return {cenit:mez(a[1],b[1],t),horizonte:mez(a[2],b[2],t),halo:mez(a[3],b[3],t),sol:mez(a[4],b[4],t),exposicion:a[5]+(b[5]-a[5])*t}
}
// Encendido del alumbrado: crepúsculo civil o cielo muy cubierto. Escalonado en el sombreador.
export const alumbrado=(alt,nubes)=>Math.min(1,Math.max(0,(3.2+nubes*2.2-alt)/5.2))
// Agua en el pavimento: se moja en minutos y se seca en horas según sol, viento y nubes. dt en minutos de juego.
export function mojar(e,{lluvia,nubes,viento,alt},dt){
 const sube=1-Math.exp(-dt*lluvia*.42),seca=(.010+.030*Math.max(0,Math.sin(alt*R))*(1-nubes)+.012*viento)*dt
 e.pelicula+=(1-e.pelicula)*sube;if(lluvia<.02)e.pelicula=Math.max(0,e.pelicula-seca)
 const tope=Math.min(1,.25+lluvia)
 if(lluvia>.1)e.charco+=Math.max(0,tope-e.charco)*(1-Math.exp(-dt*lluvia*.075))
 else e.charco=Math.max(0,e.charco-seca*.36)
 return e
}
