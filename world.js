import {pintarPasos} from './luz37'
import {espejo} from './espejo3610'
import {adaptarCapilla} from './interior33'
import {paseo32} from './paseo32'
import {motor} from './grafico/motor'
import {revestir} from './grafico/revestir'
import {crearLente} from './grafico/camara'
import {AJUSTES} from './grafico/presets.mjs'
import {crearTercera} from './mise41/tercera'
import {prepararHumanos} from './mise41/avatar/humanos'
import {enlace41} from './mise41/enlace'
import {farolas38} from './fachadas35.js'
import {enlace43} from './vehiculos43/enlace.js'
import {iniciar46} from './texturas46/comprime46.js'
import {crearFlota} from './vehiculos43/flota43.js'
import {crearInfra} from './vehiculos43/infra43.js'
import {puntos41,lugar41} from './mise41/puntos'
import {ambiente} from './ambiente31'
import {lluvia} from './grafico/lluvia'
import {recorrido29} from './recorrido29.mjs'
import {instalarTramos} from './fluido/sectores'
import {M,relojGPU} from './fluido/medidor'
import {crearPanel} from './fluido/panel'
import {crearPrueba} from './fluido/prueba'
import {crearEnsayo} from './fluido/ensayo'
import {armar,enMarcha} from './fluido/armar39'
import {crearAutomatico} from './fluido/automatico.mjs'
import {cuentaNiveles} from './escena35'
import {crearCadencia} from './fluido/cadencia39.mjs'
import {celda} from './atlas31.mjs'
import {crearCine} from './interfaz50/cine50.js'
import {crearRetratos} from './interfaz50/retrato50.js'
import {crearInterfaz} from './interfaz50/interfaz50.js'
import {peticiones} from './rutas32.mjs'
import {setTide} from './landro'
import {frame} from './bounds.mjs'
import mapData from './city.json' with {type:'json'}
const fit=frame(mapData.edge)
import { sectorManager } from "./routes";
import {porPasos,cede} from './pasos39.mjs'
import { urbanPorPasos, fits, contains as within, H, places, routePath, anclaTemplo } from "./urban";
import { suelo, transitable, adaptarEscena, rigidoHuella, prepararTopografia, modoTopografia, aUTM, pendiente, niveles, perfil } from "./altimetria";
import * as T from "three";
import { IN as SMI, SM_FIGURES } from "./santamaria_interior";
import { SM } from "./santamaria";
import { build } from "./model";
import { tejados } from "./tejados";
import {crearCapilla45} from './capilla45/capilla45'
import { PRIMERA_PERSONA } from "./config";
/** Levanta el mundo cediendo el turno entre piezas: el menú responde mientras tanto. avisa(0..1) informa del avance. */
const MEDIDA39=typeof location!=='undefined'&&/captura/.test(location.hash)
export async function world(canvas, onSelect, marker, {prefs={},avisa=()=>{}}={}) {
  let montado=false;   // hasta que todo está en su sitio no se dibuja ni un fotograma
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: false,   // 0.38: el suavizado MSAA vive en el destino HDR
    alpha: false,
    powerPreference: "high-performance",
  });
  instalarTramos(renderer);
  renderer.debug.checkShaderErrors = MEDIDA39;   // la comprobación obliga a esperar a cada programa: solo en pruebas
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 180);
  enlace43.flota=crearFlota()
  iniciar46(renderer)
  scene.matrixWorldAutoUpdate = false;   // se actualiza una vez por fotograma, no en cada pasada (sombra móvil, reflejo, escena)
  renderer.localClippingEnabled = true;
  scene.background = new T.Color(0xc3d6d5);
  scene.fog = new T.Fog(0xc3d6d5, 0, 1e9);   // la perspectiva aérea la calcula grafico/global.js
  await cede();const grafico = motor(renderer, scene, { suelo });avisa(.08);await cede()
  const sun = grafico.cerca;
  const city = await porPasos(urbanPorPasos(scene)),
    route = sectorManager(scene);
  const diag = document.createElement("pre");
  diag.id = "diag";
  diag.hidden = true;
  document.body.append(diag);
  let run = null,
    prev = 0,
    summary = "",
    travel = null;
  const gl = renderer.getContext(),
    gpu = gl.getExtension("WEBGL_debug_renderer_info");
  const gpuName = String(
    gl.getParameter(gpu ? gpu.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  );
  const path = recorrido29(T,routePath,transitable);
  const car = new T.Mesh(
    new T.BoxGeometry(1.2, 1.35, 2.4),
    new T.MeshStandardMaterial({ color: 0xffae33 }),
  );
  scene.add(car);
  car.visible = false;
  const trace = new T.Mesh(
    new T.TubeGeometry(path, 920, 0.135, 5, false),
    new T.MeshBasicMaterial({ color: 0x15ced6 }),
  );
  trace.visible = false;
  scene.add(trace);
  function locate(i) {
    let [, x, z, v, a, elev] = places[i];
    Object.assign(goal, {
      x,
      z,
      v,
      a,
      elev,
      y: transitable(x, z).y + (i === 2 ? 5 : i === 1 ? 0 : 4),
    });
  }

  let peaton
  function salir32(){peaton?.salir()}
  let probeStart = null;
  function stop() {
    if(peaton)salir32()
    travel = null;
    trace.visible = car.visible = false;
    run = null;
    route.unload(6);
    route.unload(2);
    probeStart = null;
  }
  const ensayar=crearEnsayo(renderer,scene);avisa(.3);await cede()
  const groups = build(scene);
  avisa(.36);await cede()
  // Altimetría (0.28.0): la capilla y sus capas interiores son un cuerpo rígido asentado en la cota media
  // de su huella; el resto del entorno del modelo (capa town) y los objetos sueltos se adaptan al terreno.
  const capillaY = rigidoHuella([[-10,-10],[10,-10],[10,10],[-10,10]], 0, 'media');
  for (const [k, g] of Object.entries(groups)) if (k !== 'town' && g?.isObject3D) g.userData.rigido = capillaY;
  adaptarEscena(scene, T);
  await cede()
  const applyProfile = () => {};   // 0.38: los perfiles los aplica grafico/motor.js
  revestir(groups);
  avisa(.42);await cede()
  // --- Tejados desmontables (0.24.0) ---
  const roofs = tejados();
  roofs.register({
    id: "capilla", nombre: "Capilla de la Misericordia", landmark: 0,
    marco: { X0: 0, Z0: 0, A: 0 }, rect: [-4.75, 4.75, -10.1, 10.05],
    suelo: 0.3 + capillaY, luz: 7.6, factor: 0.36, minCorte: 2.45, maxCorte: 6.6, poche: 0xe6dfd2,
    ocultar: () => [groups.cubierta],
    cortar: () => [groups.base, groups.shell],   // los muros del interior cuelgan de la envolvente
    mostrar: () => [],                           // el interior lo enciende interior33.js
  });
  const sincronizarCapilla=adaptarCapilla(scene,groups,capillaY,renderer,wake,camera,{ensayar,armar:()=>armar(roofs,'capilla',{tapas:()=>[groups.cubierta],cortadas:()=>[groups.base,groups.shell]},ensayar,{a:now.a,elev:Math.max(.22,now.elev)})})
  const capilla45=sincronizarCapilla.fisica=crearCapilla45({scene,groups,cota:capillaY,wake,ensuciar:()=>grafico?.ensuciar()})   // 0.45: portalón, entrada a pie y techo
  let humanosPedidos=false,capillaPedida=false,sombraTejado=false,ultimaSombraTejado=0
  let consecutive = false,
    raf = 0,
    lost = false;
  function wake() {
    dirty = true;
    if (montado && !raf && !lost && !document.hidden) raf = requestAnimationFrame(frame);
  }
  renderer.outputColorSpace = T.SRGBColorSpace;
  pintarPasos(scene,suelo)
  if(location.hash==='#perfil37')window.perfil37=()=>({...renderer.info.render,...renderer.info.memory})
  const glow = new T.PointLight(0xffbb60, 0, 15, 2),
    altarLight = new T.PointLight(0xffe6c6, 0, 10, 2);
  glow.position.set(-2, 3.8 + capillaY, 12.85);
  altarLight.position.set(.25, 4.52 + capillaY, -1.55);
  // Dos luces puntuales en la escena (fachada e interior), siempre encendidas aunque sea a cero. Encender o apagar luces cambia su número y obliga a
  // recompilar todos los materiales de la villa: era el parón al abrir el tejado y el del anochecer. glow, altarLight y fill
  // quedan como fichas; la de fachada copia glow y la de interior, altarLight o fill.
  const lamparas=['Lampara_fachada','Lampara_interior'].map(n=>{const l=new T.PointLight(0xffffff,0,15,2);l.name=n;scene.add(l);return l})
  const alumbrar=(lampara,l)=>{lampara.color.copy(l.color);lampara.intensity=l.intensity;lampara.distance=l.distance;lampara.decay=l.decay;lampara.position.copy(l.position)}
  let night = false,
    mode = "auto",
    level = 2,
    medido=0,gpuMs=null;
  function illuminate(dark) {
    night = dark;
    glow.intensity = night && !inside ? 59 : 0;
    altarLight.intensity = inside ? (night ? 32 : 22) : 0;
    for (let g of Object.values(groups))
      for (let child of g.children) {
        const mat = child.material;
        if (mat.name === "glow") mat.emissiveIntensity = night ? 3 : 0.82;
        if (mat.name === "glass") mat.emissive.set(night ? 0x955922 : 0x000000);
      }
    wake();
  }
  let bias = 0,
    targetBias = 0,
    menu = true,
    inside = false,
    reduce = false,
    dirty = true,
    ratio,
    aspect,
    width,
    height;
  let modoCamara = 'iso', activa = camera;
  const lente = crearLente({ suelo });
  // 0.50 · planos de la portada y retratos hechos con el propio motor
  const cine50=crearCine({velo:v=>document.body.style.setProperty('--velo50',v.toFixed(3)),rotulo:n=>{const e=document.getElementById('plano50');if(e)e.textContent=n},abre:()=>{document.body.dataset.vivo50=''}}),retratos50=crearRetratos({wake:()=>wake()});let toma50=null,serie50
  // 0.39 · exploración en tercera persona. Se crea al entrar por primera vez.
  let tercera = null, opc41 = {}, libreta41 = null, ojo41 = null;
  const goal = { x: 0, z: 0, a: -0.6, v: 24, elev: 0.52, y: 3.1 },
    now = { ...goal },
    ray = new T.Raycaster();
  // Consola de captura y diagnóstico: solo con #captura en la dirección
  enlace43.infra=crearInfra(enlace43.flota);scene.add(enlace43.infra.grupo)
  if(/captura|medir/.test(location.hash))window.__cap={cine50,T,scene,renderer,camera,get activa(){return activa},modo:m=>{modoCamara=m},goal,now,groups,city,ambiente,grafico,suelo:(x,z)=>transitable(x,z).y,pose:p=>{Object.assign(goal,p);Object.assign(now,p);wake()},wake,ojo:p=>{ojo41=p;wake()},get tercera(){return tercera},get vida(){return peaton},get fisica45(){return capilla45},farolas:farolas38}
  function resize() {
    width = innerWidth;
    height = innerHeight;
    aspect = width / height;
    renderer.setSize(width, height, false);
    wake();
  }
  window.addEventListener("resize", resize);
  // Inspección topográfica de desarrollo (0.28.0): solo por consola, sin acceso en la interfaz del jugador.
  window.__altimetria = { suelo, transitable, niveles, pendiente, perfil }   // consulta de desarrollo
  {
    let marcas = null, clic = null
    window.__topografia = (modo, datos) => {
      prepararTopografia(scene)
      if (modo === 'clic') {
        if (!clic) {
          const caja = document.createElement('pre'); caja.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99;background:#000c;color:#cfe;font:11px monospace;padding:6px;pointer-events:none'
          document.body.append(caja)
          clic = (e) => {
            const r = canvas.getBoundingClientRect(), p = new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1)
            ray.setFromCamera(p, activa); const h = ray.intersectObjects(scene.children, true).find(i => i.object.visible)
            if (!h) return
            const { x, y, z } = h.point, [E, N] = aUTM(x, z), t = transitable(x, z)
            caja.textContent = `x ${x.toFixed(2)}  z ${z.toFixed(2)}\nUTM 29N ${E.toFixed(2)} ${N.toFixed(2)}\ny ${y.toFixed(2)}  altitud ${(y + 4.37).toFixed(2)} m\nterreno ${(suelo(x, z) + 4.37).toFixed(2)} m · ${t.superficie}\npendiente ${(pendiente(x, z).valor * 100).toFixed(1)} %`
          }
          canvas.addEventListener('pointerdown', clic)
        }
        return 'clic'
      }
      if (modo === 'puntos') {
        if (marcas) { scene.remove(marcas); marcas = null }
        if (datos?.length) {
          marcas = new T.InstancedMesh(new T.SphereGeometry(.9, 8, 6), new T.MeshBasicMaterial(), datos.length)
          const m = new T.Matrix4(), c = new T.Color()
          datos.forEach(([x, z, e], i) => { marcas.setMatrixAt(i, m.makeTranslation(x, suelo(x, z) + 1.2, z)); marcas.setColorAt(i, c.setHSL(Math.max(0, .33 - Math.min(1, Math.abs(e) / .5) * .33), .9, .5)) })
          marcas.name = 'Puntos_de_control'; scene.add(marcas)
        }
        wake(); return datos?.length || 0
      }
      const v = modoTopografia(modo); wake(); return v
    }
  }
  document.addEventListener("visibilitychange", wake);
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    lost = true;
    cancelAnimationFrame(raf);
    raf = 0;
  });
  canvas.addEventListener("webglcontextrestored", () => {
    lost = false;
    grafico.ensuciar();
    wake();
  });
  let claveGrafica=''
  const cadencia=crearCadencia(),MEDIDA=/captura|medir/.test(location.hash)
  let opciones35={},precalentado=false,auto=crearAutomatico(),cuadros=0
  const cronoGPU=relojGPU(gl)
  function quality(q,opciones=opciones35) {
    opciones35=opciones;cadencia.configurar(opciones)
    mode = q;
    auto=crearAutomatico();
    level =
      q === "auto"
        ? (navigator.hardwareConcurrency || 4) < 5 || innerWidth < 960
          ? 0
          : 1
        : Math.max(0, ["low", "medium", "high", "ultra"].indexOf(q));
    aplicar38(q === 'minimal' ? q : ["low", "medium", "high", "ultra"][level], opciones);
  }
  function aplicar38(q, opciones) {
    // Rehacer sombreadores y texturas solo si algo de la imagen ha cambiado: el resto de preferencias no debe parar el juego
    const clave=JSON.stringify([q,opciones.perfil38,opciones.adaptable38,...Object.keys(AJUSTES).map(k=>opciones[k])])
    const aj = clave===claveGrafica?grafico.ajustes:grafico.ajustar(q, opciones);claveGrafica=clave
    ratio = Math.min(devicePixelRatio, aj.dpr, Math.sqrt(aj.tope / innerWidth / innerHeight)) * aj.escala;
    renderer.setPixelRatio(ratio);
    city.ajustes = { fino: aj.fino, alcance: aj.alcance, progresivo: location.hash.includes('captura') ? 0 : 9, reserva: [8, 12, 20, 32][aj.nivel] };
    resize();
  }
  const eye=new T.PerspectiveCamera(64,1,.045,34),fill=new T.PointLight(0xfff8ec,0,14)
  fill.position.set(0,3.8+capillaY,6)
  let walk=false,study=false
  // --- Interior de Santa María do Campo ---
  let smGroup=null,smWalk=false,smPlan=false,smSaved=null
  const smH=H(694.02)+anclaTemplo(mapData.buildings.find(r=>r[0]==='151228821')),smC=Math.cos(SM.A),smS=Math.sin(SM.A)
  const smWorld=(u,v)=>[SM.X0+smC*u-smS*v,SM.Z0+smS*u+smC*v]
  const smLocal=(x,z)=>{const dx=x-SM.X0,dz=z-SM.Z0;return [smC*dx+smS*dz,-smS*dx+smC*dz]}
  const smYaw=(du,dv)=>{const dx=smC*du-smS*dv,dz=smS*du+smC*dv;return Math.atan2(-dx,-dz)}
  function smFree(u,v){
    const I=SMI,C=I.chapel,P=I.pass,A=I.arch
    for(const cu of I.colU)for(const cv of I.colV)if(Math.hypot(u-cu,v-cv)<.85)return false
    const nave=u>I.S+.45&&u<I.N-.45&&v>I.towerV+.4&&v<I.E-.35
    const pies=u>I.stU+.4&&u<I.ntU-.4&&v>I.W+.45&&v<=I.towerV+.4
    const arco=v>=I.E-.35&&v<20.7&&Math.abs(u-A.u)<A.half-.45
    const pres=(v>=20.6&&v<24.1&&u>I.pres.u0+.45&&u<I.pres.u1-.45||v>=24.1&&Math.hypot(u-.6,v-24.1)<2.4)&&!(v>21.2&&v<22.6&&Math.abs(u-.6)<1.6)&&!(v>26.2)
    const paso=v>P.v0+.45&&v<P.v1-.45&&u<=I.S+.45&&u>C.u1-.6
    const capilla=u>C.u0+.45&&u<C.u1-.45&&v>C.v0+.45&&v<C.v1-.45&&!(u<C.u0+1.75&&v>7.2&&v<13)&&!(u>-9&&v<8.4)
    return nave||pies||arco||pres||paso||capilla
  }
  const smPoses={
    'sm-entrada':[.2,2.2,1.65,0,1,.04,27],'sm-altar':[.6,24.9,2.15,0,-1,-.03,27],
    'sm-calvario':[-8.75,10.1,1.6,-1,0,.18,28],'sm-nave-sur':[-5.6,4.6,1.65,.55,1,.06,28],
    'sm-planta':[.2,13,30,0,1,-1.5,31]
  }
  function smPose(id){
    const [u,v,y,du,dv,elev,fov]=smPoses[id]||smPoses['sm-entrada']
    const [x,z]=smWorld(u,v)
    smPlan=id==='sm-planta'
    Object.assign(goal,{x,z,y:smH+y,a:smYaw(du,dv),elev,v:fov})
    if(smGroup)smGroup.userData.techo.visible=!smPlan
    smUI();wake()
  }
  function smInterior(){
    if(!smGroup){smGroup=city.santaInterior();smGroup.visible=false;scene.add(smGroup)}
    return smGroup
  }
  roofs.register({
    id: "santa-maria", nombre: "Santa María do Campo", landmark: 4,
    marco: SM, rect: [-14.3, 9.7, -2.3, 28.9],
    suelo: smH, luz: 15.8, factor: 0.33, minCorte: 3.2, maxCorte: 9.1, poche: null,
    preparar: smInterior,
    ocultar: () => [city.part("151228821", "cubierta"), smGroup?.userData.techo],
    cortar: () => [city.part("151228821", "estructura"), smGroup?.userData.muros, smGroup?.userData.vanos],
    mostrar: () => [smGroup],
  });
  roofs.register({
    id:"san-francisco",nombre:"San Francisco",landmark:5,
    marco:{X0:74.22,Z0:616.82,A:-.23},rect:[-14.2,15.7,-2.4,57.7],
    suelo:6.60,luz:12,factor:.33,minCorte:2.9,maxCorte:8,poche:null,
    ocultar:()=>[city.part("151229065","cubierta")],
    cortar:()=>[city.part("151229065","estructura")],
    mostrar:()=>[]
  })
  // 0.36.0: la cubierta de los claustros de San Francisco permanece fija.
  function enterSM(id='sm-entrada'){
    if(!PRIMERA_PERSONA)return
    roofs.cerrarTodo()
    smInterior()
    if(!smWalk){
      if(inside)view(false)
      smSaved={...goal};smWalk=true;walk=true;study=false
    }
    smPose(id)
  }
  function exitSM(){
    if(!smWalk)return
    smWalk=false;walk=false;smPlan=false
    if(smSaved)Object.assign(goal,smSaved)
    smUI();wake()
  }
  function smMove(dx,dy){
    if(smPlan){
      const [u,v]=smLocal(goal.x,goal.z),k=.03
      const nu=T.MathUtils.clamp(u-dx*k,-12,9),nv=T.MathUtils.clamp(v-dy*k,-2,28);[goal.x,goal.z]=smWorld(nu,nv);wake();return
    }
    goal.a+=dx*.005
    const step=-dy*.02,fx=-Math.sin(goal.a)*step,fz=-Math.cos(goal.a)*step
    let [u,v]=smLocal(goal.x,goal.z)
    for(const [ax,az] of [[fx,fz],[fx,0],[0,fz]]){
      const [nu,nv]=smLocal(goal.x+ax,goal.z+az)
      if(smFree(nu,nv)){goal.x+=ax;goal.z+=az;break}
    }
    const [cu,cv]=smLocal(goal.x,goal.z)
    goal.y=smH+(cv>20.5||(cv>SMI.E-.4&&Math.abs(cu-SMI.arch.u)<SMI.arch.half)?SMI.pres.y:0)+1.65
    wake()
  }
  const armados=new Set();let armando=false
  const templos39=[
    ['santa-maria',...smWorld(0,12),()=>[city.part("151228821","cubierta"),smGroup?.userData.techo],()=>[city.part("151228821","estructura"),smGroup?.userData.muros,smGroup?.userData.vanos]],
    ['san-francisco',84,645,()=>[city.part("151229065","cubierta")],()=>[city.part("151229065","estructura")]]
  ]
  // Botonera propia del interior: entrar, vistas y salida.
  const smBar=document.createElement('div')
  smBar.setAttribute('role','toolbar');smBar.setAttribute('aria-label','Santa María do Campo')
  smBar.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(88px + env(safe-area-inset-bottom));z-index:30;display:none;gap:6px;flex-wrap:wrap;justify-content:center;max-width:94vw;font:600 13px/1 system-ui,sans-serif'
  document.body.appendChild(smBar)
  const smBtn=(label,fn,id)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.id=id
    b.style.cssText='padding:9px 12px;border-radius:999px;border:1px solid #ffffff55;background:#1d2228e6;color:#f3efe6;cursor:pointer;min-height:36px'
    b.onclick=e=>{e.stopPropagation();fn()};return b}
  let smMode=''
  function smUI(){
    const mode=!PRIMERA_PERSONA?'':smWalk?'in':smNear()?'near':''
    if(mode===smMode&&!(smWalk))return
    smMode=mode;smBar.replaceChildren()
    smBar.style.display=mode?'flex':'none'
    if(mode==='near')smBar.append(smBtn('Entrar en Santa María',()=>enterSM('sm-entrada'),'sm-enter'))
    if(mode==='in'){
      for(const [id,l] of [['sm-entrada','Nave'],['sm-altar','Desde el altar'],['sm-calvario','Capilla del Calvario'],['sm-planta','Planta sin cubierta']]){
        const b=smBtn(l,()=>smPose(id),id);if((id==='sm-planta')===smPlan&&id==='sm-planta')b.style.background='#7a5a2ee6';smBar.append(b)}
      smBar.append(smBtn('Salir al exterior',exitSM,'sm-exit'))
    }
  }
  function smNear(){
    if(menu||inside||walk)return false
    const [x,z]=smWorld(0,12)
    return Math.hypot(now.x-x,now.z-z)<Math.max(28,now.v*.45)&&now.v<85
  }
  // Pasa a la vista a pie desde donde está el presidente, sin reiniciar mundo ni simulación
  function entrar41(donde){
    if(!peaton||menu)return modoCamara
    if(inside||smWalk)view(false)
    roofs.cerrarTodo();stop()
    const grupo41=libreta41??=(()=>{const g=new T.Group();g.name='Exploracion41';g.userData.noColision=true;scene.add(g);return g})()
    tercera??=crearTercera({capilla:sincronizarCapilla,canvas,scene,wake,transitable,grupo:grupo41,t:opc41.t,puntos:puntos41,prefs:opc41.config||{},vida:()=>peaton,textos:lugar41,
      alSalir:()=>{camara41('iso')},
      alAccion:q=>{if(q.tipo==='persona')opc41.contacto?.('persona',q.n);else if(q.p.accion)opc41.abrir?.(q.p.accion);else opc41.noticia?.(opc41.t(...q.p.aviso))}})
    const iso={...now}
    if(!tercera.entrar(iso,{reducido:reduce,donde}))return modoCamara
    modoCamara='tercera';grafico.ensuciar();wake();return 'tercera'
  }
  function salir41(m='iso'){
    const p=tercera.pos
    Object.assign(goal,{x:p.x,y:p.y+1.55,z:p.z,v:17,a:tercera.yaw,elev:.74})
    enlace41.vecinos=null
    tercera.salir({...goal},{reducido:reduce||menu||m!=='iso'})
    if(!tercera.activa){modoCamara=m;Object.assign(now,goal);if(m==='persp')goal.v=now.v=60}
    grafico.ensuciar();wake()
  }
  function camara41(m){const r=api41.camara(m);opc41.cambio?.(m);return r}
  function view(i) {
    // Sin primera persona, la vista interior queda desactivada (los interiores se
    // ven quitando el tejado).
    if(i&&!PRIMERA_PERSONA)i=false
    if(i)roofs.cerrarTodo()
    if(smWalk){smWalk=false;smPlan=false;smUI()}
    study=false
    walk=i
    groups.EcceHomo.visible=i
    groups.nave.visible=groups.ceiling.visible=i
    groups.Clemencia.visible=false
    stop();
    inside = i;
    groups.shell.visible = !i;
    groups.cubierta.visible = !i;
    groups.inside.visible = i;
    groups.ribs.visible = groups.grille.visible = i;
    Object.assign(goal, {
      x: 0,
      z: 0,
      a: i ? -0.27 : -0.6,
      v: i ? 29 : 25,
      elev: i ? 0.92 : 0.52,
      y: i ? 1.95 : 3.15,
    });
    if(i)Object.assign(goal,{a:0,v:24,z:6.7,elev:.07})
    illuminate(night);
    grafico.ensuciar();
    wake();
  }
  view(false);
  await cede()
  quality(prefs.q??"auto",prefs);
  avisa(.5);await cede()
  await porPasos(city.levantar());avisa(.85);await cede()
  await porPasos(grafico.arbolado.completar())
  let last = 0,
    interactive = false,
    coarse = false,
    fullRatio = 1;

  const crowns = groups.town.children.filter((o) => o.isInstancedMesh);
  function moving() {
    if (mode === "auto" || mode === "low") interactive = true;
  }
  function motionLOD(next) {
    if (coarse === next) return;
    coarse = next;
    if (next) fullRatio = renderer.getPixelRatio();
    renderer.setPixelRatio(next ? Math.min(fullRatio * 0.71, 0.72) : fullRatio);

  }

  let tideTimer=0
  function frame(t) {
    raf = 0;
    if (document.hidden) return;
    cadencia.latido(t)
    const limite=MEDIDA||M.prueba?0:cadencia.limite({foco:document.hasFocus(),pie:!!tercera?.activa})
    if(!menu&&!cadencia.toca(t,limite)){raf=requestAnimationFrame(frame);return}
    if (menu && !reduce && t - last < 32) return wake();   // portada: unos 30 fotogramas por segundo bastan para un movimiento lento
    let dt = Math.min(0.09, (t - last) / 1000);
    last = t;
    if(tercera?.activa&&!menu)dirty=true;
    toma50=menu?cine50.toma(t,{pendiente:!!city.pendiente,reducido:reduce}):null
    if(toma50){Object.assign(goal,toma50.foco);Object.assign(now,toma50.foco);ambiente.hora50=toma50.hora;if(!reduce||city.pendiente)wake()}
    if (!dirty) return;
    // Perfil automático: la resolución adaptable va primero; el perfil solo cambia si no basta, con histéresis (fluido/automatico.mjs)
    if(mode==='auto'&&!menu&&!M.prueba){
      const s=auto.medir(t,t-medido,consecutive,{escala:grafico.ajustes.adaptable?grafico.escala:.62,gpu:cronoGPU.hay?gpuMs:null,nivel:level,objetivo:cadencia.objetivo(limite)})
      if(s){level+=s;aplicar38(["low","medium","high","ultra"][level],opciones35);wake()}
    }
    medido=t;grafico.objetivo(cadencia.objetivo(limite))
    M.inicio(t,consecutive)
    dirty = false;
    enlace41.camara={camara:activa,alto:renderer.domElement.height}
    if(!menu)peaton?.actualizar(t,now,night,level,activa)
    M.marca('resto')
    if (travel !== null) {
      let f = Math.min(1, (t - travel) / 108000),
        p = path.getPoint(f),
        d = path.getTangent(f);
      if (!within(p.x, p.z) || (Math.abs(p.z - 519) < 3 && !fits(1.2, 1.35))) {
        stop();
        return;
      }
      car.position.copy(p);
      car.rotation.y = Math.atan2(d.x, d.z);
      Object.assign(goal, {
        x: p.x,
        z: p.z,
        a: 2.55,
        v: 42,
        elev: 0.85,
        y: p.y + 1,
      });
      if (f < 1) wake();
      else travel = null;
    }
    if (run) {
      let index = [0, 1, 2, 3, 5][Math.floor(run.n / 12)];
      locate(index);
      goal.a += (run.n % 12) * 0.045;
      Object.assign(now, goal);
      wake();
    }
    // La vista a pie lleva su propia cámara y su propio seguimiento
    let a41=null;const aspecto=innerWidth/innerHeight
    if(tercera?.activa&&!menu){
      a41=tercera.fotograma(dt,aspecto);const p=tercera.pos
      if(!tercera.transicion)Object.assign(now,{x:p.x,y:p.y+1.4,z:p.z,a:tercera.yaw,elev:tercera.pitch,v:12})
      if(tercera.modo==='si')Object.assign(goal,{x:p.x,y:p.y+1.4,z:p.z})
      enlace41.vecinos=tercera.vecinos;enlace41.x=p.x;enlace41.z=p.z
      if(a41.acabada){modoCamara='iso';enlace41.vecinos=null;Object.assign(now,goal);grafico.ensuciar();opc41.cambio?.('iso')}
      wake()
    }else for (let k in goal) {
      let d = goal[k] - now[k];
      if (Math.abs(d) > 0.00025) {
        now[k] += reduce ? d : d * (1 - Math.exp(-dt * 11));
        wake();
      } else now[k] = goal[k];
    }
    const a = now.a,
      s = Math.sin(a),
      c = Math.cos(a),
      persp = (modoCamara !== 'iso' && !menu || !!toma50) && !inside,
      e = persp ? now.elev : Math.max(.22, now.elev),
      requested = now.v * (height < 500 ? 1.11 : 1) * Math.max(1, 1.03 / aspect);
    city.horizonte.visible=persp   // relieve del IGN alrededor del mapa: solo a pie de calle
    const shift = 0;
    bias += reduce
      ? targetBias - bias
      : (targetBias - bias) * (1 - Math.exp(-dt * 12));
    if (Math.abs(targetBias - bias) > 0.0005) wake();
    // En perspectiva el encuadre no se recorta contra el borde del mapa: basta con que el objetivo esté dentro
    const f=persp?{x:now.x,z:now.z,v:now.v,radius:Math.min(620,now.v*.5*Math.hypot(aspect,1/Math.max(.16,Math.sin(e)))+(modoCamara==='calle'||modoCamara==='tercera'?190:60))}:fit(now.x,now.z,now.y,a,e,requested,aspect,shift+bias*aspect)
    const v=f.v,target=new T.Vector3(f.x,now.y,f.z)
    const range=Math.max(82, f.radius+75)
    camera.far = range * 2 + 65;
    camera.position
      .set(s * Math.cos(e), Math.sin(e), c * Math.cos(e))
      .multiplyScalar(range)
      .add(target);
    camera.lookAt(target);
    Object.assign(camera, {
      top: v / 2,
      bottom: -v / 2,
      left: (-aspect * v) / 2,
      right: (aspect * v) / 2,
    });
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    activa=camera
    if(persp&&a41&&!a41.acabada)activa=a41.camara
    else if(persp&&(toma50||ojo41)){const c=lente.camara,o=toma50?.ojo??ojo41;c.position.set(o.x,o.y,o.z);c.fov=o.fov||60;c.aspect=aspect;c.near=.08;c.far=14000;c.lookAt(o.u,o.k,o.w);c.updateProjectionMatrix();c.updateMatrixWorld();activa=c}
    else if(persp){lente.colocar(modoCamara==='tercera'?'calle':modoCamara,{x:f.x,y:now.y,z:f.z,v:now.v,a,e,aspect,dt});activa=lente.camara}
    const chapelOpen=roofs.activo("capilla")
    for(const [key,depth] of [["ArcoEntrada",2.65],["ArcoAltar",-3.6]]){
      const inFront=(depth-now.z)*c>0 && Math.abs(c)>.53
      groups[key].visible=(inside && !(inFront && v<18 && e<1.17))||chapelOpen
    }
    groups.detail.visible = !inside && v < 120 && level > 0;
    groups.house.visible = (!inside || v > 19) && now.elev > 0.1;
    for (const k of ["b204520321", "b204520324"])
      if (groups[k]) groups[k].visible = now.elev > 0.1;
    groups.detail.visible = groups.detail.visible && level >= 1 && !chapelOpen;
    M.marca('camara')
    ambiente.oscuridad=grafico.estado.noche;ambiente.humedad=grafico.estado.lluvia
    const alturaMar=setTide(reduce?0:t,night,level,dt)
    if(ambiente.transicionMar&&!menu&&!inside)wake()
    lluvia(scene,{x:f.x,y:now.y,z:f.z,v,persp,ojo:activa.position,visible:!menu&&!inside&&!(chapelOpen&&v<40)})
    if(!menu&&!reduce&&!inside&&(ambiente.lluvia||Math.abs(now.z-314)<256&&now.x>-585&&now.x<420)&&!tideTimer){
      tideTimer=setTimeout(()=>{tideTimer=0;wake()},level>1?80:level?145:240)
    }
    if(city.update(f.x,f.z,v,level,f.radius*(city.ajustes?.alcance??1)))grafico.ensuciar(true);
    if(city.pendiente)wake();
    M.marca('sectores')
    if(roofs.update(dt,{a,elev:e})){sombraTejado=true;wake()}
    // La sombra del edificio abierto se rehace unas nueve veces por segundo mientras se mueve y una última al parar, no en cada fotograma
    if(sombraTejado){if(!enMarcha(roofs)||t-ultimaSombraTejado>110){grafico.ensuciar();sombraTejado=false;ultimaSombraTejado=t}else wake()}
    capilla45.paso(dt,tercera?.modo==='si'&&!tercera.conduce?tercera.pos:null)
    if(capilla45.vista(activa.position,null,grafico.estado.noche)!==capilla45.antes){capilla45.antes=!capilla45.antes;grafico.ensuciar()}
    const detalle=sincronizarCapilla(roofs.activo('capilla'),night)
    // El interior se prepara al acercarse, cuando ya no falta nada por levantar alrededor
    if(!menu&&!capillaPedida&&!city.pendiente&&Math.hypot(now.x,now.z)<150){capillaPedida=true;sincronizarCapilla.precargar()}
    // Santa María y San Francisco, igual: al rondarlas se levanta el interior y se ensaya el corte
    if(!menu&&!city.pendiente&&!armando)for(const [id,x,z,tapas,cortadas] of templos39)if(!armados.has(id)&&Math.hypot(now.x-x,now.z-z)<130){
      armados.add(id);armando=true
      requestIdleCallback?.(async()=>{
        if(id==='santa-maria'){smInterior();await cede()}
        for(const f of armar(roofs,id,{tapas,cortadas},ensayar,{a:now.a,elev:Math.max(.22,now.elev)})){f();await cede(4)}
        if(id==='santa-maria')for(const m of smGroup.children){ensayar([m]);await cede(4)}
        armando=false
      },{timeout:2500})
      break
    }
    // Los cuerpos con esqueleto se preparan en segundo plano: al bajar a la calle el protagonista ya está
    if(!menu&&!humanosPedidos&&!city.pendiente&&(!capillaPedida||sincronizarCapilla.listo||sincronizarCapilla.fallo)){humanosPedidos=true;setTimeout(()=>prepararHumanos().then(()=>{enlace41.adelante=true;wake()}).catch(e=>console.warn('Cuerpos:',e)),600)}
    canvas.dataset.interior=detalle?'modulo':'base'
    scene.updateMatrixWorld()
    grafico.fotograma(t,dt,{j:ambiente.objetivo,min:ambiente.min,menu,interior:inside,reducido:reduce,x:f.x,z:f.z,radio:f.radius,v,rango:range,personas:peaton?.grupo,persp,ojo:activa.position,interiorAbierto:chapelOpen||roofs.activo("santa-maria"),seguido:consecutive&&!menu})
    if(grafico.sombraPendiente)wake()
    M.marca('luz')
    motionLOD(interactive&&!grafico.ajustes.adaptable); // la resolución adaptable sustituye al recorte fijo durante el movimiento
    if (interactive) {
      interactive = dirty && !reduce && !peaton?.enRuta;
      wake();
    }
    for (const obj of crowns) {
      obj.count = Math.floor(
        obj.instanceMatrix.count * [0, 0.24, 0.63, 1][level],
      );
      obj.visible = v < 105 && obj.count > 0;
    }
    glow.visible = night && !inside;
    altarLight.visible = inside || chapelOpen;
    if(!inside)altarLight.intensity = chapelOpen ? (night ? 24 : 7) : 0;
    if (probeStart !== null) {
      let f = Math.min(1, (t - probeStart) / 16000);
      route.step(Math.max(0, f));
      if (f < 1) wake();
      else probeStart = null;
    }
    consecutive = dirty;
    fill.intensity=walk?(night?9:24):0;fill.distance=14
    alumbrar(lamparas[0],glow);alumbrar(lamparas[1],walk?fill:altarLight)
    if(retratos50.pendiente)retratos50.dibuja(renderer)
    if(tercera?.modo==="si"&&tercera.interior393(renderer,dt,aspect)){
      M.marca("dibujo")
    }else if(walk){
      groups.ArcoEntrada.visible=groups.ArcoAltar.visible=true
      eye.aspect=aspect
      eye.fov=Math.min(94,goal.v*2.7*Math.max(1,Math.min(1.38,1/aspect)))
      eye.far=smWalk?(smPlan?80:60):34
      eye.updateProjectionMatrix()
      if(smWalk){fill.position.set(goal.x,goal.y+1.2,goal.z);fill.distance=smPlan?0:26;fill.intensity=night?14:30}
      eye.position.set(goal.x,goal.y,goal.z)
      eye.rotation.set(goal.elev,goal.a,0,'YXZ')
      const hidden=[]
      if(smGroup)smGroup.visible=smWalk
      for(const o of scene.children)if(o.visible&&!o.isLight&&!(smWalk?o===smGroup:study?o===groups.Clemencia:
        [groups.base,groups.nave,groups.inside,groups.ceiling,groups.grille,groups.ribs,groups.ArcoEntrada,groups.ArcoAltar,groups.EcceHomo].includes(o))){
        o.visible=false;hidden.push(o)
      }
      const bg=scene.background
      if(study)scene.background=new T.Color(0x211c20)
      scene.updateMatrixWorld()
      grafico.pintar(eye,8)
      scene.background=bg
      for(const o of hidden)o.visible=true
      if(smGroup)smGroup.visible=false
    }else {
      const mideGPU=cronoGPU.hay&&(M.activo||mode==='auto'&&!menu&&++cuadros%30===0)
      if(mideGPU)cronoGPU.abrir()
      capilla45.aislar(activa)
      espejo(renderer,scene,activa,alturaMar,menu||inside?0:grafico.ajustes.calidad.reflejos||(level?1:0),t,ambiente.reflejos)
      M.marca('reflejo')
      grafico.pintar(activa,v);capilla45.restaurar()
      if(mideGPU)cronoGPU.cerrar()
      const g=cronoGPU.hay?cronoGPU.leer():null;if(g!==null)gpuMs=M.gpu=gpuMs===null?g:gpuMs+(g-gpuMs)*.3
      M.marca('dibujo')
    }
    if(!smWalk&&(smMode==='near')!==smNear())smUI()
    if(M.activo){M.fin({llamadas:renderer.info.render.calls,triangulos:renderer.info.render.triangles,sectores:city.active.size,x:f.x,z:f.z});panel.actualizar()}
    let dtMs = t - prev;
    prev = t;
    if (!diag.hidden) {
      const { calls, triangles } = renderer.info.render,
        { textures, geometries } = renderer.info.memory;
      let row = {
        dtMs,
        calls,
        triangles,
        textures,
        geometries,
        tiles: city.active.size,
        width: canvas.width,
        height: canvas.height,
        level,
      };
      if (run) {
        if (run.n % 12 !== 0)
          run.samples.push({ ...row, site: Math.floor(run.n / 12) });
        if (++run.n === 60) {
          let mean =
            run.samples.reduce((a, b) => a + b.dtMs, 0) / run.samples.length;
          summary =
            "Viveiro · " +
            mean.toFixed(2) +
            " ms · " +
            (1000 / mean).toFixed(2) +
            " FPS";
          let a = document.createElement("a");
          a.href = URL.createObjectURL(
            new Blob(
              [
                JSON.stringify({
                  version: "0.36.6",
                  gpuName,
                  mean,
                  mode,
                  samples: run.samples,
                }),
              ],
              { type: "application/json" },
            ),
          );
          a.download = "Viveiro-0366.json";
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 30000);
          run = null;
        }
      }
      diag.textContent = [
        run ? "Test " + run.n + "/60" : summary || "Viveiro · WebGL 2",
        dtMs.toFixed(1) + " ms · " + (1000 / dtMs).toFixed(1) + " FPS · Δ RAF",
        triangles +
          " △  " +
          calls +
          " draw  " +
          geometries +
          " geo  " +
          textures +
          " tex",
        city.active.size +
          " tiles · " +
          canvas.width +
          "×" +
          canvas.height +
          " · " +
          mode +
          " " +
          level,
        gpuName.slice(0, 55),
      ].join("\n");
    }
    if(walk){marker.style.visibility=smWalk?"hidden":"visible";marker.style.left="50%";marker.style.top="35%";return}
    let p = new T.Vector3(
      inside ? -3.2 : -3.35,
      inside ? 1.3 : 1.55,
      inside ? -5.75 : 10.55,
    ).project(activa);
    marker.style.left = (p.x + 1) * 50 + "%";
    marker.style.top = (1 - p.y) * 50 + "%";
    marker.classList.toggle("far", v > 28);
    marker.style.visibility =
      Math.abs(p.x) < 0.94 && Math.abs(p.y) < 0.69 ? "visible" : "hidden";
  }
  wake();
  const pointers = new Map();
  let start = null,
    dist = 0,
    angle = 0;
  function pair() {
    let [a, b] = [...pointers.values()];
    let x = b.clientX - a.clientX,
      y = b.clientY - a.clientY;
    return [Math.hypot(x, y), Math.atan2(y, x)];
  }
  function zoom(f) {
    if(walk){goal.v=T.MathUtils.clamp(goal.v*f,10,31);wake();return}
    if(modoCamara!=='iso'){goal.v=T.MathUtils.clamp(goal.v*f,modoCamara==='calle'?3.6:6,modoCamara==='calle'?38:520);wake();return}
    const ratio=canvas.clientWidth/height,scale=(height<500?1.11:1)*Math.max(1,1.03/ratio)
    const max=fit(goal.x,goal.z,goal.y,goal.a,Math.max(.22,goal.elev),730*scale,ratio).v/scale
    goal.v=Math.min(max,Math.max(6,Math.min(goal.v,max)*f));
    wake();
  }
  function pan(dx, dy) {
    peaton?.soltar()
    if(walk){
      if(smWalk){smMove(dx,dy);return}
      if(study){groups.Clemencia.rotation.y+=dx*.008;wake();return}
      goal.a+=dx*.005
      if(!study&&goal.z>=-3.72)goal.z=T.MathUtils.clamp(goal.z-dy*.018,-3.72,8.52)
      wake();return
    }
    let a = goal.a,
      k = goal.v / height;
    dy /= Math.sin(Math.max(modoCamara==='iso'?.01:.35,goal.elev));
    if(modoCamara!=='iso'){
      const x=goal.x-k*(dx*Math.cos(a)+dy*Math.sin(a)),z=goal.z+k*(dx*Math.sin(a)-dy*Math.cos(a))
      if(within(x,z)){goal.x=x;goal.z=z;goal.y=transitable(x,z).y+3}
      wake();return
    }
    const ratio=canvas.clientWidth/height, scale=(height<500?1.11:1)*Math.max(1,1.03/ratio)
    const clip=(x,z)=>fit(x,z,goal.y,a,Math.max(.22,goal.elev),goal.v*scale,ratio)
    const old=clip(goal.x,goal.z)
    k=old.v/height
    const next=clip(old.x-k*(dx*Math.cos(a)+dy*Math.sin(a)),old.z+k*(dx*Math.sin(a)-dy*Math.cos(a)))
    goal.x=next.x;goal.z=next.z;goal.y=transitable(next.x,next.z).y+3
    wake()
  }
  canvas.oncontextmenu = (e) => e.preventDefault();
  canvas.onpointerdown = (e) => {
    if (menu) return;
    if(tercera?.modo==='si'){canvas.setPointerCapture(e.pointerId);tercera.puntero.down(e);return}
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, e);
    start = pointers.size === 1 ? e : null;
    if (pointers.size === 2) [dist, angle] = pair();
  };
  canvas.onpointermove = (e) => {
    if(tercera?.modo==='si'){tercera.puntero.move(e);return}
    let old = pointers.get(e.pointerId);
    if (!old) return;
    moving();
    pointers.set(e.pointerId, e);
    if (pointers.size === 2) {
      let [d, a] = pair();
      if (d && dist) zoom(dist / d);
      goal.a += Math.atan2(Math.sin(a - angle), Math.cos(a - angle));
      pan((e.clientX - old.clientX) * 0.5, (e.clientY - old.clientY) * 0.5);
      angle = a;
      dist = d;
      return;
    }
    let x = e.clientX - old.clientX,
      y = e.clientY - old.clientY;
    if (
      start &&
      Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) > 5
    )
      start = null;
    if (e.buttons === 2 || e.shiftKey) {
      goal.a -= x * 0.012;
      if(smWalk&&!smPlan)goal.elev=T.MathUtils.clamp(goal.elev-y*.006,-.6,1.25);
      else if(modoCamara!=='iso')goal.elev=T.MathUtils.clamp(goal.elev+y*.005,modoCamara==='calle'?-.12:.12,1.45);
      wake();
    } else if(modoCamara==='calle'&&!walk){goal.a-=x*.006;goal.elev=T.MathUtils.clamp(goal.elev+y*.004,-.12,1.2);wake()} else pan(x, y);
  };
  canvas.onpointercancel = (e) => {
    if(tercera?.activa){tercera.puntero.up(e);return}
    start = null;
    pointers.delete(e.pointerId);
  };
  canvas.onpointerup = (e) => {
    if(tercera?.activa){tercera.puntero.up(e);return}
    pointers.delete(e.pointerId);
    if (start && e.button === 0) {
      if(walk){start=null;if(!smWalk)onSelect();return}
      ray.setFromCamera(
        { x: (e.clientX / width) * 2 - 1, y: 1 - (2 * e.clientY) / height },
        activa,
      );
      if(peaton?.elegir(ray)){start=null;return}
      if (!inside) {
        let i = city.select(ray);
        if (i > 0) {
          onSelect(i);
          start = null;
          return;
        }
      }
      const hit = ray.intersectObjects(
        Object.values(groups).filter((g) => g.visible),
        true,
      )[0];
      if (
        hit &&
        [
          groups.shell,
          groups.base,
          groups.inside,
          groups.grille,
          groups.ribs,
        ].includes(hit.object.parent)
      )
        {onSelect();start=null;return}
      // 0.50 · nada con nombre debajo: el punto del suelo o de la fachada abre el menú contextual
      if(!inside&&peaton?.toque50)opc41.suelo?.(peaton.toque50)
    }
    start = null;
  };
  canvas.onwheel = (e) => {
    if (!menu) {
      e.preventDefault();
      if(tercera?.activa){tercera.puntero.wheel(e);return}
      moving();
      if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        goal.a += (e.deltaX || e.deltaY) * 0.004;
        wake();
      } else
        zoom(
          Math.exp(
            T.MathUtils.clamp(
              e.deltaY * (e.ctrlKey ? 0.009 : 0.0012),
              -0.38,
              0.38,
            ),
          ),
        );
    }
  };
  addEventListener("keydown", (e) => {
    if (menu || /INPUT|SELECT/.test(e.target.tagName)) return;
    if (
      [
        "q",
        "e",
        "+",
        "-",
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright",
      ].includes(e.key.toLowerCase())
    )
      moving();
    switch (e.key.toLowerCase()) {
      case "q":
        if(study)groups.Clemencia.rotation.y+=.27;else goal.a += 0.27;
        break;
      case "e":
        if(study)groups.Clemencia.rotation.y-=.27;else goal.a -= 0.27;
        break;
      case "+":
        zoom(0.85);
        break;
      case "-":
        zoom(1.15);
        break;
      case "arrowup":
        pan(0, 36);
        break;
      case "arrowdown":
        pan(0, -36);
        break;
      case "arrowleft":
        pan(36, 0);
        break;
      case "arrowright":
        pan(-36, 0);
        break;
      default:
        return;
    }
    wake();
  });
  // Panel de rendimiento y prueba guiada (fluido/)
  // Recuento para el panel: solo se hace cuando el panel lo pide, cuatro veces por segundo
  const marco39=new T.Frustum(),mat39=new T.Matrix4(),esf39=new T.Sphere()
  function censo39(){
    let vistos=0,descartados=0;marco39.setFromProjectionMatrix(mat39.multiplyMatrices(activa.projectionMatrix,activa.matrixWorldInverse))
    scene.traverse(o=>{if(!o.isMesh)return;let v=true;for(let p=o;p;p=p.parent)if(!p.visible){v=false;break}
      if(v&&o.frustumCulled&&!o.isInstancedMesh){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();v=marco39.intersectsSphere(esf39.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld))}
      v?vistos++:descartados++})
    const c=new Set();for(const [k] of city.active){const [i,j]=k.split(',').map(Number),q=celda(i*72+36,j*72+36);if(q)c.add(q)}
    const j=tercera?.jugador,k=tercera?.cuerpo,tareas=[city.pendiente&&'manzanas',capillaPedida&&!sincronizarCapilla.listo&&!sincronizarCapilla.fallo&&'capilla',tercera?.activa&&!j&&'cuerpos'].filter(Boolean).join(', ')
    const lim=cadencia.limite({foco:document.hasFocus(),pie:!!tercera?.activa})
    return {vistos,descartados,celda:celda(now.x,now.z),celdas:c.size,cuadriculas:[...c].sort(),precarga:city.enCola??0,tareas,hercios:cadencia.hercios,limite:lim,objetivo:cadencia.objetivo(lim),energia:cadencia.energia,
      animacion:j&&tercera.activa?(j.w>.5?'marcha '+j.mezcla39.map(([e,w])=>e.nombre+' '+Math.round(w*100)+'%').join(' + '):j.nombre)+(k.capas?.length?' · '+k.capas.join(', '):''):'vista de gestión'}
  }
  function leer41(){
    const n=peaton?.datosFluido?.()??{}
    return {equipo:{grafica:gpuName,nucleos:navigator.hardwareConcurrency,pantalla:screen.width+'×'+screen.height+' ×'+devicePixelRatio,lienzo:canvas.width+'×'+canvas.height,navegador:navigator.userAgent,gpuMedible:cronoGPU.hay},
      geometrias:renderer.info.memory.geometries,texturas:renderer.info.memory.textures,programas:renderer.info.programs?.length??0,memoria:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null,
      pendiente:city.pendiente,niveles:cuentaNiveles,rutas:peticiones.rutas,colision:tercera?.activa?tercera.col.datos().triangulos:0,perfil:(mode==='auto'?'automático · ':'')+grafico.ajustes.q,escala:grafico.ajustes.adaptable?grafico.escala:1,...censo39(),vehiculosActivos:0,vecinos:0,fuera:0,vehiculos:0,esqueleto:tercera?.activa?tercera.vecinos?.total??0:0,...n}
  }
  const panel=crearPanel(leer41,{alCambiar:wake})
  const probar=crearPrueba({leer:leer41,despertar:wake,pendiente:()=>city.pendiente,
    async colocar(l,modo,min,clima){
      if(!previa41){previa41=true;quality(mode,{...opciones35,adaptable38:0})}
      const c=opc41.estado?.().ciudad;if(c){c.min=min;c.clima=clima;c.vel=1}
      if(modo==='iso'){if(modoCamara==='tercera'){salir41();if(tercera?.activa)await new Promise(r=>setTimeout(r,1300))}Object.assign(goal,{x:l.x,z:l.z,a:l.a,elev:l.elev,v:l.v,y:transitable(l.x,l.z).y+1.5});Object.assign(now,goal);grafico.ensuciar();wake()}
      else{if(modoCamara!=='tercera')entrar41();for(let i=0;i<80&&!tercera.listo;i++)await new Promise(r=>setTimeout(r,100));const [x,z,yaw]=l.pie;tercera.poner({x,z,yaw,pitch:.16,giro:yaw+Math.PI,dist:3.6})}
    },
    recorrer(x,z){
      const pose={x,z,y:transitable(x,z).y+1.5}
      Object.assign(goal,pose);Object.assign(now,pose);wake()
    },
    mover(modo,l,f,via){
      if(modo==='iso'){goal.a=l.a+f*1.2}
      else if(modo==='pie')tercera.poner({yaw:l.pie[2]+Math.sin(f*Math.PI*2)*1.5})
      else{const q=f*(via.length-1),k=Math.min(via.length-2,Math.floor(q)),u=Math.min(1,q-k),a=via[k],b=via[k+1],x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u;tercera.pos.set(x,transitable(x,z).y,z);tercera.poner({yaw:Math.atan2(a[0]-b[0],a[1]-b[1])})}
      wake()
    }})
  let previa41=false,tejadoEnEspera=false
  const api41 = {
    rendimiento:{panel,probar,leer:leer41},
    entrar41,
    get tercera(){return tercera},
    fly(i) {
      if(modoCamara==='tercera')salir41()
      view(false);
      if (i) locate(i);
      wake();
    },
    drive() {
      view(false);
      travel = performance.now();
      trace.visible = car.visible = true;
      wake();
    },
    get touring() {
      return car.visible;
    },
    carrera(opciones){
      opc41=opciones
      if(peaton?.id!==opciones.perfil.id||serie50!==opciones.serie){
        serie50=opciones.serie
        peaton?.destruir()
        if(tercera){tercera.destruir();tercera=null;modoCamara='iso';if(libreta41){scene.remove(libreta41);libreta41=null}}
        peaton=paseo32({city,scene,goal,wake,groups,...opciones})
      }
      window.__movilidad=()=>peaton.inspeccion(activa)
      peaton.restaurar()
      if(!precalentado&&typeof requestIdleCallback==='function'){precalentado=true;const cola=city.precalentar(),sig=()=>{const f=cola.shift();if(f)requestIdleCallback(()=>{f();scene.updateMatrixWorld();sig()},{timeout:4000})};sig()}
    },
    iniciarPaseo(t,destino){
      stop();peaton.seleccionar(destino)
    },
    retratos50,cine50,ui50:null,
    interfaz(ctx){if(api41.ui50?.vida!==peaton||api41.ui50.gl!==!!ctx.prefs.gl){api41.ui50?.destruir();api41.ui50=crearInterfaz({...ctx,game:api41,canvas,wake});api41.ui50.gl=!!ctx.prefs.gl}return api41.ui50},
    get vida(){return peaton},get fisica45(){return capilla45},
    diagnostics() {
      diag.hidden = !diag.hidden;
      summary = "";
      wake();
    },
    bench() {
      view(false);
      diag.hidden = false;
      run = { n: 0, samples: [] };
      wake();
    },
    panel(w) {
      targetBias = w;
      wake();
    },
    testRoad() {
      view(false);
      route.load(2, level);
      route.load(6, level);
      route.step(0);
      Object.assign(goal, { x: -3, z: 25, a: -0.22, elev: 1.04, v: 31, y: 1 });
      probeStart = performance.now();
      wake();
    },
    get testing() {
      return route.active.has(6);
    },
    // 0.38: 'iso' (de partida), 'persp' (ciudad en perspectiva) o 'calle' (tercera persona, a la altura de los ojos)
    camara(m){
      if(!m)return modoCamara
      if(m===modoCamara)return m
      if(m==='tercera')return entrar41()
      if(modoCamara==='tercera'){salir41(m);return m}
      const previo=modoCamara;modoCamara=m
      if(m==='calle'){Object.assign(goal,{v:12,elev:.13});peaton?.seguir?.()}
      else if(previo==='calle')Object.assign(goal,{v:26,elev:.62})
      Object.assign(now,goal);grafico.ensuciar();wake();return m
    },
    get graficos(){return grafico},
    quality,
    illuminate,
    get night() {
      return night;
    },
    pose(id) {
      if(!PRIMERA_PERSONA){
        // Vistas heredadas del recorrido interior: se sustituyen por el tejado quitado.
        if(id==='sm-planta'){view(false);roofs.toggle('santa-maria',true);locate(4);wake();return}
        if(id.startsWith('sm-')||['entrada','regreso','retablo','ecce','clemencia','cupula'].includes(id))return
        if(id==='titular-ecce'||id==='titular-clemencia'){
          view(false);api41.tejado('capilla',true)
          Object.assign(goal,id==='titular-ecce'?{x:2,z:-3.35,y:capillaY+1.9,a:-.79,elev:.42,v:3.3}:{x:1.55,z:-4.38,y:capillaY+1.9,a:-.19,elev:.38,v:3.5})
          wake();return
        }
        if(id==='interior'||id==='altar'){
          view(false);api41.tejado('capilla',true)
          Object.assign(goal,id==='altar'?{x:0,z:-4.2,y:capillaY+3.45,a:-.08,elev:.44,v:8.6}:{x:0,z:0,y:2.2,a:-0.6,elev:0.86,v:27})
          wake();return
        }
      }
      if(id.startsWith('sm-')){enterSM(id);return}
      const visits={entrada:[0,8.5,1.94,0,.06,24],regreso:[0,-3.84,2.38,Math.PI,.04,26],retablo:[0,-4.52,2.52,0,.16,27],ecce:[1,-4.55,2.53,-.665,.023,21],clemencia:[0,-4.56,2.48,0,0,22],cupula:[0,-5.3,2.2,0,1.34,31]}
      if(visits[id]){
        view(true)
        const [x,z,y,a,elev,v]=visits[id]
        study=id==='clemencia'
        groups.Clemencia.visible=study
        Object.assign(goal,{x,z,y,a,elev,v})
        return
      }
      let poses = {
        panorama: [-1, 6, 2.1, -0.69, 0.75, 39],
        front: [0, 9.3, 6.3, 0, 0.038, 16.3],
        side: [-2, 0, 4.5, -1.47, 0.62, 24],
        rear: [0, -3, 5.2, 3.36, 0.91, 34],
        above: [0, 0, 3, -0.08, 1.49, 33],
        interior: [0, 0, 2.45, -0.29, 1.06, 29],
        altar: [0, -7.55, 3.07, 0.06, 0.42, 8.48],
        standard: [0, 0, 3.15, -0.6, 0.52, 25],
      };
      const [x, z, y, a, elev, v] = poses[id];
      if (!within(x, z)) return;
      view(["interior", "altar"].includes(id));
      walk=false
      groups.nave.visible=groups.ceiling.visible=false
      if (id === "altar") {
        groups.ribs.visible = groups.grille.visible = false;
      }

      Object.assign(goal, { x, z, y, a, elev, v });
    },
    view,
    reduce(r) {
      reduce = r;
      wake();
    },
    menu(m) {
      if(m&&modoCamara==='tercera'){menu=true;salir41()}
      menu = m;
      if(peaton)peaton.grupo.visible=!m;   // en la portada la gente no se mueve: mejor la villa sola
      if(m){delete document.body.dataset.vivo50;cine50.reinicia()}else document.body.style.setProperty('--velo50','0');
      view(false);
      if (!m && !reduce) {
        now.v = 32;
        now.a = -1.05;
      }
    },
    rotate() {
      moving();
      goal.a += Math.PI / 4;
      wake();
    },
    get inside() {
      return inside;
    },
    enterSM, exitSM,
    smCam(p){if(!PRIMERA_PERSONA)return;enterSM();smPoses.custom=p;smPose('custom');if(p[7])smPlan=true,smGroup.userData.techo.visible=false},
    get sm(){return smWalk},
    get primeraPersona(){return PRIMERA_PERSONA},
    tejado(id,on){
      if(on!==false&&inside)view(false)
      const abrir=on??!api41.tejadoAbierto(id)
      if(id==='capilla'){
        if(!abrir)tejadoEnEspera=false
        else if(!sincronizarCapilla.listo){
          // Todavía se está leyendo: se abre solo en cuanto el interior está entero
          tejadoEnEspera=capillaPedida=true
          sincronizarCapilla.precargar(true).then(()=>{if(tejadoEnEspera){tejadoEnEspera=false;roofs.toggle(id,true);wake()}})
          opc41.noticia?.(opc41.t('Preparando el interior de la capilla…','Preparando o interior da capela…'));return true
        }
      }
      const r=roofs.toggle(id,abrir);wake();return r
    },
    tejadoAbierto:id=>roofs.abierto(id)||id==='capilla'&&tejadoEnEspera,
    tejadoActivo:id=>roofs.activo(id),
    tejadoProgreso:id=>roofs.progreso(id),
    tejadoCorte:(id)=>roofs.corte(id,Math.max(.22,now.elev)),
    get tejados(){return roofs.lista()},
    get smFigures(){return SM_FIGURES},
  };
  // Los programas se compilan en paralelo antes del primer fotograma: si se dejan para el dibujo, el hilo se para en cada uno
  scene.updateMatrixWorld();await cede()
  await renderer.compileAsync(scene,camera).catch(()=>{});avisa(.9);await cede()
  // Y un ensayo por material: deja listos los programas exactos con sus luces, uno por turno, en vez de todos en el primer fotograma
  {
    const vistos=new Set(),lista=[];ensayar([]);
    scene.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes.position)return;for(const m of [].concat(o.material)){const k=m.uuid+(o.isInstancedMesh?'i':'')+(o.geometry.attributes.color?'c':'');if(!vistos.has(k)){vistos.add(k);lista.push(o);break}}})
    for(const [i,o] of lista.entries()){ensayar([o]);avisa(.9+.1*(i+1)/lista.length);await cede()}
  }
  montado=true;wake()
  return api41;
}
