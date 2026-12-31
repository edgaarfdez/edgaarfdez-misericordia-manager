import {cajaNegra,escuchar,exportar} from './ia394/caja.mjs'
import {portada,cabecera,enfocar,devolver,teclado,ajustes} from './interfaz/pantallas.js'
import {mercado,ilustrar} from './interfaz/tienda.js'
import {fondos} from './viva/temporada.mjs'
teclado()
const caja394=cajaNegra()
escuchar(caja394,window)
if(location.hash.includes('debug38'))window.exportarViveiro=()=>exportar({eventos:caja394.leer()})
import {mando,organizar} from './viva/direccion.js'
import {centro,etiquetas} from './centro37'
import {opciones35} from './opciones35.js'
import {opciones38} from './opciones38.js'
import {M} from './fluido/medidor.js'
import {gestionar,textos} from './gestion33'
let personaActual
import {ambiente} from './ambiente_estado.mjs'
import { places } from './lugares.mjs';
let landmark = 0;
import {
  createElement,
  Church,
  Landmark,
  Users,
  Heart,
  CalendarDays,
  Award,
  ShoppingBag,
  ScrollText,
  Coins,
  Menu,
  Play,
  Plus,
  Save,
  BookOpen,
  Settings,
  Info,
  ArrowLeft,
  ArrowRight,
  X,
  LocateFixed,
  RotateCw,
  Layers,
  GraduationCap,
  Trophy,
  House,
  DoorOpen,
  Eye,
  PersonStanding,
  Map as MapIcon,
} from "lucide";
import { balance, CATALOG, CATEGORIES } from "./engine.mjs";
import { fresh, events, play, verify } from "./simulation.mjs";
import { commit, recover, copiaGuardada } from "./store";
import { audio, ring, volumes, adjust } from "./sound";
import {cargarMundo,marcas} from './nucleo39.mjs'
const $ = (q) => document.querySelector(q),
  panel = $("aside"),
  pin = $("#pin"),
  menu = $("#menu");
let prefs = {
  gl: false,
  densidad:172,traficoMeta:60,trafico:true,hora:12,
  q: "auto",
  reduce: matchMedia("(prefers-reduced-motion: reduce)").matches,
  markers: "auto",
  vol: [...volumes],
};
let state,
  blocked = false,
  active = "",
  home = true,
  step = -1,
  timer,
  game,
  listo = false,
  entrada = null,
  category = "cultos";
try {
  Object.assign(
    prefs,
    JSON.parse(localStorage.getItem("mm.v02.settings") || "{}"),
  );
  state = recover();
} catch {
  blocked = true;
}
prefs.densidad=({8:50,18:150,32:300})[prefs.densidad]||prefs.densidad
prefs.vol.forEach((v, i) => adjust(i, v));
function settings() {
  try {
    localStorage.setItem("mm.v02.settings", JSON.stringify(prefs));
  } catch {
    notify(
      t(
        "No se pudieron guardar los ajustes",
        "Non se puideron gardar os axustes",
      ),
    );
  }
}
if(/captura|medir/.test(location.hash)){window.__marcas39=marcas;window.__estado=()=>state;Object.defineProperty(window,'__juego',{get:()=>game,configurable:true})}
const t = (es, gl) => (prefs.gl ? gl : es),
  loc = () => prefs.gl ? ["gl-ES","es-ES"] : "es-ES";
const value = (n) =>
  new Intl.NumberFormat(loc(), {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: n % 100 ? 2 : 0,
  })
    .format(n / 100)
    .replace(/^(\d)(\d{3})(?=\D|$)/, "$1.$2");
const mesesGL = "xan feb mar abr maio xuño xul ago set out nov dec".split(" ");
const date = (d) => prefs.gl
  ? new Date(d).getUTCDate() + " " + mesesGL[new Date(d).getUTCMonth()]
  : new Date(d).toLocaleDateString(loc(), {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
const stamp = (s) =>
  date(Date.UTC(s.year, 0, 1 + (s.week - 1) * 7)) + " " + s.year;
const txt = (s) => s.split(" / ")[Number(prefs.gl)] || s;
function el(p, tag, str, cls) {
  let a = document.createElement(tag);
  if (str != null) a.textContent = str;
  if (cls) a.className = cls;
  p.append(a);
  return a;
}
function ico(p, icon) {
  if (icon) {
    let svg = createElement(icon);
    svg.setAttribute("aria-hidden", "true");
    p.append(svg);
  }
}
function button(p, title, icon, fn, id, cls, compact = false) {
  let b = el(p, "button", null, cls);
  b.dataset.id = id;
  b.title = title;
  b.setAttribute("aria-label", title);
  ico(b, icon);
  if (!compact) el(b, "span", title);
  b.onclick = () => {
    try {
      audio();
    } catch {}
    fn();
  };
  return b;
}
document.addEventListener('cofradia37',e=>{
 if(home)return
 notify(e.detail)
 if(['centro','cuentas','avisos','assets','plan','pedidos'].includes(active)&&!panel.querySelector(':focus'))open(active)
 else draw()
})
function notify(text) {
  clearTimeout(timer);
  $("#status").dataset.tipo=/insuficiente|no se|cerrado|error|agotado|pendientes|completo|revisa|comprueba/i.test(text)?'error':/guardad|gardad|recibid|−|reservad/i.test(text)?'ok':'info'
  $("#status").textContent = text;
  timer = setTimeout(() => ($("#status").textContent = ""), 3200);
}
const h = (str) => el(panel, "h3", str),
  p = (str) => el(panel, "p", str);
function row(a, b) {
  let r = el(panel, "div", null, "row");
  el(r, "span", a);
  return el(r, "b", b);
}
const action = (title, fn, id, primary = false, icon) =>
  button(panel, title, icon, fn, id, primary ? "cta" : "");
// Opción contextual del sistema de tejados desmontables (0.24.0).
function roofAction(id, reopen, primary = true) {
  const off = game.tejadoAbierto(id);
  action(
    off ? t("Mostrar tejado", "Amosar tellado") : t("Quitar tejado", "Quitar tellado"),
    () => {
      game.tejado(id);
      reopen();
    },
    "roof-" + id,
    primary,
    off ? House : Eye,
  );
}
function field(title, v, type = "number", options = []) {
  let label = el(panel, "label", title),
    i = el(label, type === "select" ? "select" : "input");
  if (type === "select")
    for (let [k, name] of options) el(i, "option", name).value = k;
  else {
    i.type = type;
    i.step = ".01";
    i.min = 0;
  }
  i.value = v;
  return i;
}
function title(id) {
  return {
    ...textos(t),...etiquetas(t),
    vehiculo:t('Vehículo','Vehículo'),cofradias:t('Otras cofradías','Outras confrarías'),ciudad:t('Viveiro vivo','Viveiro vivo'),ficha34:t('Actividad','Actividade'),
    continue: "Continuar",
    new: t("Nueva partida", "Nova partida"),
    saves: "Partidas guardadas",
    tutorial: "Tutorial",
    records: t("Logros y récords", "Logros e récords"),
    book: "Enciclopedia cofrade",
    prefs: t("Configuración", "Configuración"),
    info: t("Información y créditos", "Información e créditos"),
    back: t("Volver a la app oficial", "Volver á app oficial"),
    money: "Economía",
    people: t("Hermandad", "Irmandade"),
    assets: "Patrimonio",
    agenda: "Calendario",
    shop: "Mercado",
    place: t("Capilla de la Misericordia", "Capela da Misericordia"),
    layers: "Capas",
    site: places[landmark][0],
    intro: t("Bienvenido, presidente", "Benvido, presidente"),
    guide: t("Primeros pasos", "Primeiros pasos"),
    reset: t("Nueva carrera", "Nova carreira"),
    next: "Avanzar semana",
  }[id];
}
const dept = {
  centro: Church,
  plan: Play,
  money: Landmark,
  people: Users,
  agenda: CalendarDays,
  assets: ScrollText,
  shop: ShoppingBag,
};
const names = () =>
  Object.fromEntries(
    [...CATEGORIES, "opening", "cuotas", "compra-bien", "atrasos"].map(
      (k, i) => [
        k,
        txt(
          [
            "Cultos",
            "Bandas",
            "Instalaciones / Instalacións",
            "Conservación",
            "Seguros",
            "Procesiones / Procesións",
            "Acción social",
            "Comunicación",
            "Grupo Joven / Grupo Novo",
            "Administración",
            "Imprevistos",
            "Apertura",
            "Cuotas / Cotas",
            "Compra",
            "Atrasos",
          ][i],
        ),
      ],
    ),
  );
const asset = (a) =>
  ({
    "trono-ecce": t("Trono del Ecce-Homo", "Trono do Ecce-Homo"),
    "trono-clemencia": t("Trono de la Clemencia", "Trono da Clemencia"),
    "cruz-guia": "Cruz de guía",
  })[a.id] || txt(a.name);
function mark() {
  pin.classList.toggle('assets34',prefs.markers==='assets')
  pin.replaceChildren();
  pin.hidden =
    (game.inside && prefs.markers === "auto") ||
    prefs.markers === "off" ||
    active === "place" ||
    (prefs.markers === "auto" && !!active);
  ico(pin, prefs.markers === "assets" ? ScrollText : Church);
  el(
    pin,
    "span",
    prefs.markers === "assets"
      ? title("assets")
      : game.inside
        ? "Altar"
        : t("Capilla", "Capela"),
  );
  pin.onclick = () => open(prefs.markers === "assets" ? "assets" : "place");
}
function actualizarPerfil(cambio){
  if(M.prueba)return false
  const next={...state,presidente:{...state.presidente,...cambio}}
  try{commit(next,state);state=next;return true}catch{saveError();return false}
}
function guardarPosicion(id,xyz){
  if(!state||id!==state.presidente.id||Object.keys(xyz).every(k=>state.presidente[k]===xyz[k]))return
  actualizarPerfil(xyz)
}
function editar(nombre,edad){
  if(!Number.isInteger(edad)||edad<18||edad>100)return notify(t('Edad de 18 a 100','Idade de 18 a 100'))
  if(actualizarPerfil({nombre,edad})){
    game.vida.nombre(nombre);open('presidente');notify(t('Perfil guardado','Perfil gardado'))
  }
}
let guardadoAlOcultar=false
addEventListener('pagehide',()=>{if(!guardadoAlOcultar)guardadoAlOcultar=persistir()})
addEventListener('pageshow',()=>{guardadoAlOcultar=false})
document.addEventListener('visibilitychange',()=>{guardadoAlOcultar=document.hidden&&persistir()})
function persistir(){
 if(!state||home||M.prueba)return   // la prueba de rendimiento mueve el reloj y al presidente: no debe quedar guardada
 try{game?.vida?.instantanea();commit(state,recoverCopia());caja394.registrar('guardado');return true}catch(e){caja394.registrar('error de guardado',0,e.message);saveError();return false}
}
function recoverCopia(){
 return copiaGuardada()
}
function enter(m,luego) {
 if(!m&&!listo){entrada={luego};carga.classList.add('entra39');progreso(avance);return}   // se entra en cuanto el mundo esté listo
 if(m&&!home)persistir()
  if(m)document.querySelector('#vida11:not([hidden]) [data-id=vida-cerrar]')?.click()
  home = m;
  active = "";
  step = -1;
  panel.hidden = true;panel.replaceChildren();
  menu.hidden = !m;
  $("#play").hidden = m;
  document.body.classList.toggle("home", m);
  if(m&&game.vida?.id===state?.presidente.id)game.vida?.guardarPos()
  game.menu(m);
  if(!m)game.carrera({caja:caja394,t,perfil:state.presidente,config:prefs,estado:()=>state,abrir:open,cambio(m){prefs.camara38=m;settings();if(!home)draw()},iluminar:game.illuminate,noticia:notify,persistir,guardar:guardarPosicion,contacto(id,n){
    personaActual=n;open(id)
  }})
  prefs.__guardar41=settings;
  if(!m&&(prefs.camara38==='tercera'||prefs.camara38==='calle')){prefs.camara38='tercera';game.camara('tercera')}
  draw();
  luego?.();
}
function offset() {
  game.panel(
    !home && active && innerWidth > 680
      ? (panel.offsetWidth + 14) / (innerWidth * 2)
      : 0,
  );
}
addEventListener("resize", offset);
const mostrarMando=mando({estado:()=>state,command,game:()=>game,prefs,contenedor:$('#play')})
let ultimoHUD
function cambiarArea(){
  // Un cambio de panel conserva el DOM del HUD si sus datos no han cambiado.
  if(home||active==="layers"||ultimoHUD!==state||state.hermandad.salida||document.body.classList.contains('enVivo'))return draw()
  for(const b of document.querySelectorAll('nav button,#acciones33 button')){
    const on=b.dataset.id.replace(/^hud-/,'')===active
    b.classList.toggle('active',on)
    b.setAttribute('aria-pressed',String(on))
  }
  mark()
}
function draw() {
  ultimoHUD=state
  document.body.classList.toggle('sin-movimiento',!!prefs.reduce)
  mostrarMando()
  offset();
  document.documentElement.style.setProperty("--escala37",String(prefs.escala37||1));
  document.documentElement.lang = t("es", "gl");
  $("#label").textContent = t(
    "Reconstrucción parcial",
    "Reconstrución parcial",
  );
  if (home) {
    menu.replaceChildren();
    let brand = el(menu, "div", null, "brand");
    el(brand,'i',null,'escudo34');
    el(brand, "span", "Viveiro   /   Galicia");
    let logo = el(menu, "h1", "Misericordia");
    el(logo, "span", "Manager");
    const options = {
      libre: PersonStanding,
      continue: Play,
      new: Plus,
      saves: Save,
      tutorial: GraduationCap,
      records: Trophy,
      book: BookOpen,
      prefs: Settings,
      info: Info,
      back: ArrowLeft,
    };
    for (let [k, icon] of Object.entries(options)) {
      const b = button(
        menu,
        k==="libre"?t("Vida libre","Vida libre"):title(k),
        icon,
        () => {
          if(k==="libre"){
            prefs.camara38="tercera";settings()
            if(!state)start(true);else enter(false)
          }
          else if (k === "continue") enter(false);
          else if (k === "new") state ? open("reset") : start();
          else if (k === "back")
            location.assign(
              "https://misericordia-viveiro-app-edgar.spunky-clove-1511.chatgpt.site/",
            );
          else open(k);
        },
        k,
        k === (state ? "continue" : "new") ? "cta" : "",
      );
      b.disabled = (k==="libre"&&blocked) || (k === "continue" && !state) || (k === "new" && blocked);
    }
    portada(menu,state,t)
    if (blocked)
      el(
        menu,
        "p",
        t(
          "Guardado inaccesible. No se ha sobrescrito.",
          "Gardado inaccesible. Non se sobrescribiu.",
        ),
      );
  } else {
    let head = $("header"),
      nav = $("nav"),
      cam = $("#camera");
    for (let a of [head, nav, cam]) a.replaceChildren();
    button(head, "Menú", Menu, () => enter(true), "home", "", true);
    for (let [icon, v, label] of [
      [Coins, value(balance(state)), t("Caja", "Caixa")],
      [Users, state.members, "Cofrades"],
      [Heart, state.satisfaction + " %", "Satisfacción"],
      [CalendarDays, stamp(state), "Semana " + state.week + " / 52"],
      [Award, state.level, "Nivel"],
    ]) {
      let r = el(head, "div");
      ico(r, icon);
      el(r, "span", v);
      el(r, "small", label);
    }
    const n=state.hermandad.avisos.filter(a=>!a.leido).length
    if(n)button(head,'● '+n,undefined,()=>open('avisos'),'buzon37')
    for (let [k, i] of Object.entries(dept))
      button(
        nav,
        title(k),
        i,
        () => (active === k ? close() : open(k)),
        k,
        k === active ? "active" : "",
      );
    button(
      nav,
      title("next"),
      ArrowRight,
      () => command({ type: "advance" }),
      "next",
      "cta",
    );
    button(
      cam,
      t("Centrar", "Centrar"),
      LocateFixed,
      () => game.view(game.inside),
      "focus",
      "",
      true,
    );
    const a_pie=game.camara()==='tercera'
    button(cam,a_pie?t('Vista de gestión (V)','Vista de xestión (V)'):t('Explorar a pie (V)','Explorar a pé (V)'),a_pie?MapIcon:PersonStanding,()=>{const m=game.camara()==='tercera'?'iso':'tercera';close();game.camara(m);prefs.camara38=m;settings();draw()},'explorar41',a_pie?'active':'',true);
    button(cam, "Girar", RotateCw, () => game.rotate(), "rotate", "", true);
    button(
      cam,
      title("layers"),
      Layers,
      () => open("layers"),
      "layers",
      "",
      true,
    );
    // Entrada a interiores en primera persona: solo si la modalidad está activa (config.js).
    if (game.primeraPersona)
      button(
        cam,
        game.inside ? "Exterior" : "Interior",
        game.inside ? House : DoorOpen,
        toggle,
        "inside",
        "",
        true,
      );
    const quick=$('#acciones33')
    quick.replaceChildren()
    const elegir=k=>active===k?close():open(k)
    for(const [k,icon,label] of [['presidente',LocateFixed,title('presidente')],['instalaciones',House,title('instalaciones')],['junta',ScrollText,t('Junta','Xunta')],['cofradias',Church,t('Cofradías','Confrarías')]]){
      const b=button(quick,label,icon,()=>elegir(k),'hud-'+k,k===active?'active':'')
      if(k==='junta'&&state.junta.pendiente)b.classList.add('pendiente')
    }
    cabecera(nav);mark();
    window.__ciudad35=()=>game.vida.datos35()
    window.__viveiro=()=>({...game.vida.ui.datos(),min:state.ciudad.min,vel:state.ciudad.vel})
  }
}
function toggle() {
  game.view(!game.inside);
  close();
  if (game.inside) ring();
}
function start(libre=false) {
  let s = fresh();
  try {
    commit(s, state, true);
  } catch {
    return saveError();
  }
  state = s;
  ring();
  enter(false,libre===true?undefined:()=>open("intro"));
}
function saveError() {
  notify(
    t(
      "No se guardó. Comprueba el espacio o si hay otra pestaña abierta.",
      "Non se gardou. Comproba o espazo ou se hai outra lapela aberta.",
    ),
  );
}
function command(c) {
  if(M.prueba)return
  let next;
  try {
    game.vida?.instantanea();next = play(state, c);
  } catch (e) {
    if(['salida','temporada'].includes(c.type)||state.hermandad.salida)return notify(e.message)
    if(c.type==='gestion')return notify(t('Comprueba fecha, disponibilidad, aforo y fondos libres.','Comproba data, dispoñibilidade, capacidade e fondos libres.'))
    return notify(
      e.message === "capacity"
        ? t("Almacén completo", "Almacén cheo")
        : e.message === "debt"
          ? t("Hay pagos pendientes", "Hai pagamentos pendentes")
          : t(
              "Revisa el importe y el saldo disponible.",
              "Revisa o importe e o saldo dispoñible.",
            ),
    );
  }
  try {
    commit(next, state);
  } catch {
    return saveError();
  }
  let prev = state;
  state = next;
  if(c.type==='temporada'&&c.op==='acudir'){
    close();game.camara('iso');game.vida.localizar(1,17,17);return
  }
  if(c.type==='salida'){
    if(c.op==='programar'||c.op==='cancelar'){open('plan');return}
    if(c.op==='iniciar'||c.op==='convocar'){
      prefs.vistaViva='gestión';game.view(false);game.camara('iso');game.vida?.salir();close()
    }else if(!state.hermandad.salida){
      game.camara('iso');open('plan')
    }else mostrarMando()
    return
  }
  let delta = balance(state) - balance(prev);
  let message =
    t("Guardado", "Gardado") + " · " + (delta > 0 ? "+" : "") + value(delta);
  if (c.type === "advance") {
    message = stamp(state) + " · " + (delta > 0 ? "+" : "") + value(delta);
    if (prev.week === 4)
      message =
        t("Cuotas cobradas", "Cotas cobradas") +
        " · " +
        value(prev.members * prev.fee-prev.hermandad.socios.filter(a=>a.aplazar===prev.year).length*prev.fee);
    if (state.events.length > prev.events.length) {
      let ok = state.events.at(-1).ready;
      message =
        txt(events(prev.year).find((e) => e.week === prev.week).name) +
        " · " +
        (ok ? "+5" : "−4") +
        " " +
        t("de satisfacción", "de satisfacción");
      if (ok) ring();
    }
    if (prev.week === 52)
      message = t("Nuevo año", "Novo ano") + " · " + state.year;
    if (state.arrears)
      message =
        t("Pagos pendientes", "Pagamentos pendentes") +
        " · " +
        value(state.arrears);
  }
  if(c.type==='firmar'){
    active='actas';message=t('Acta guardada','Acta gardada')+' · '+value(delta)
  }
  if(c.type==='convocar')message=t('Reunión convocada','Reunión convocada')
  if(c.type==='buy')message=txt(CATALOG.find(b=>b.id===c.id).name)+' · '+t('En almacén','No almacén')+' · '+value(delta)
  if(c.type==='gestion'&&c.op==='cita'&&CATALOG.some(b=>b.id===c.tipo))message=t('Encargo reservado','Encarga reservada')+' · '+txt(CATALOG.find(b=>b.id===c.tipo).name)
  if(c.type!=='votar')notify(message)
  let y = panel.scrollTop;
  if (active) open(active);
  else draw();
  panel.scrollTop = ['convocar','firmar','votar'].includes(c.type)?0:y;
}
function close() {
  active = "";
  panel.hidden = true;
  step = -1;
  panel.replaceChildren();cambiarArea();offset();devolver();
}
function open(id) {
  enfocar(panel,id);active = id;
  cambiarArea();
  panel.hidden = false;
  queueMicrotask(offset);
  panel.replaceChildren();
  panel.scrollTop = 0;
  panel.dataset.area=id;
  let top = el(panel, "h2", title(id));
  button(top, t("Cerrar", "Pechar"), X, close, "close", "", true);
  const go = (k, label = title(k)) =>
    action(label, () => open(k), "go-" + k, false, dept[k]);
  const s = state;
  if(id==='plan')return organizar({s,panel,command,go,value,h,p,field,row,action})
  if(Object.hasOwn(etiquetas(t),id))return centro(id,{s,t,p,h,el,panel,field,row,action,command,value,open,go,txt,title})
  switch (id) {
    case 'vehiculo':
      game.vida.visor.ficha(personaActual,{h,row,action,close});break
    case 'ciudad':case 'cofradias':case 'ficha34':
      game.vida.ui.panel(id,{h,p,row,action,field,close,open,go});break
    case 'presidente':case 'instalaciones':case 'persona':case 'junta':case 'actas':case 'sacristia':case 'casa':case 'ensayo':
      gestionar(id,{s,t,txt,title,el,panel,h,p,row,action,go,field,value,game,open,persona:personaActual,command,close,editar})
      break
    case "reset":
      p(
        t(
          "La carrera actual pasará a una copia de reserva. Solo tendrás una partida activa.",
          "A carreira actual pasará a unha copia de reserva. Só terás unha partida activa.",
        ),
      );
      action(
        t("Confirmar nueva partida", "Confirmar nova partida"),
        start,
        "confirm",
        true,
      );
      action("Cancelar", close, "cancel");
      break;
    case "intro":
      h("Viveiro · 2027");
      action("Organizar procesión",()=>open('plan'),'primeraSalida',true);
      p(
        t(
          "La junta te confía la presidencia. Tenemos 600 cofrades y 5.000 € para preparar el año. Nuestra primera cita son las Tres Gracias.",
          "A xunta confíache a presidencia. Temos 600 cofrades e 5.000 € para preparar o ano. A nosa primeira cita son as Tres Grazas.",
        ),
      );
      action(
        t("Iniciar tutorial", "Iniciar titorial"),
        () => {
          step = 0;
          open("guide");
        },
        "guide",
        true,
      );
      action(
        t("Explorar por mi cuenta", "Explorar pola miña conta"),
        close,
        "skip",
      );
      break;
    case "guide":
    case "tutorial":
      p(
        t(
          "Arrastra para recorrer el entorno. Usa la rueda o pellizca para acercarte. Gira con dos dedos, Q y E o el botón de rotación. Pulsa la capilla o Santa María y elige «Quitar tejado» para ver su interior.",
          "Arrastra para percorrer a contorna. Usa a roda ou belisca para achegarte. Xira con dous dedos, Q e E ou o botón de rotación. Preme a capela ou Santa María e escolle «Quitar tellado» para ver o seu interior.",
        ),
      );
      p(
        t(
          "Cada semana cuesta 90 €. En la 4 se cobran las cuotas al avanzar. En la 6 se pagan 960 € del seguro. Prepara los actos antes de pasar su semana.",
          "Cada semana custa 90 €. Na 4 cóbranse as cotas ao avanzar. Na 6 páganse 960 € do seguro. Prepara os actos antes de pasar a súa semana.",
        ),
      );
      if (!home)
        action(
          t("1 · Ver el interior sin tejado", "1 · Ver o interior sen tellado"),
          () => {
            game.view(false);
            game.tejado("capilla", true);
            ring();
            step = 1;
            open("place");
          },
          "tour",
          true,
        );
      break;
    case "saves":
      if (s) {
        row(stamp(s), "S" + s.week);
        row("Cofrades", s.members);
        row(t("Saldo", "Saldo"), value(balance(s)));
        action("Continuar", () => enter(false), "resume", true);
      } else
        p(
          t(
            "Todavía no hay una carrera activa.",
            "Aínda non hai unha carreira activa.",
          ),
        );
      if (!s && !blocked) {
        const file = field(
          t(
            "Recuperar copia JSON de esta versión",
            "Recuperar copia JSON desta versión",
          ),
          "",
          "file",
        );
        file.accept = ".json";
        file.onchange = async () => {
          if (!file.files[0]) return;
          try {
            if (file.files[0].size > 8000000) throw Error();
            const copy = verify(JSON.parse(await file.files[0].text()));
            if (
              state ||
              copy.inventory.some((a) => !/^([a-z0-9-]+)$/.test(a.id)) ||
              copy.members < 1
            )
              throw Error();
            commit(copy, null, true);
            state = copy;
            open("saves");
          } catch {
            notify(
              t(
                "No se pudo recuperar esa copia",
                "Non se puido recuperar esa copia",
              ),
            );
          }
        };
      }
      if (s)
        action(
          t("Descargar copia de seguridad", "Descargar copia de seguridade"),
          () => {
            const a = document.createElement("a"),
              url = URL.createObjectURL(
                new Blob([JSON.stringify(s)], { type: "application/json" }),
              );
            a.href = url;
            a.download = "Misericordia-" + s.year + "-S" + s.week + ".json";
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 2000);
          },
          "export",
        );
      p(
        t(
          "Autoguardado local en este navegador. Conserva el archivo en la misma ruta.",
          "Autogardado local neste navegador. Conserva o ficheiro na mesma ruta.",
        ),
      );
      break;
    case "records":
      if (!s) {
        p(
          t(
            "Inicia una partida para registrar tus récords.",
            "Inicia unha partida para rexistrar os teus récords.",
          ),
        );
        break;
      }
      row("Cofrades · máx.", s.peak);
      row("Nivel " + s.level, s.xp + " XP");
      for (let [label, ok] of [
        [t("Primera campaña", "Primeira campaña"), s.peak > 600],
        [
          t("Un acto preparado", "Un acto preparado"),
          s.events.some((e) => e.ready),
        ],
        [t("Primer aniversario", "Primeiro aniversario"), s.year > 2027],
      ])
        row(label, ok ? "✓" : "—");
      for (let r of s.history.slice(-10).reverse()) row(r.year, value(r.total));
      break;
    case "book":
      h(title("place"));
      p(
        t(
          "Junto al pazo, la fachada tiene dos portadas, una ventana y una espadaña con dos campanas. Una reja separa la nave del altar.",
          "Xunto ao pazo, a fachada ten dúas portadas, unha xanela e unha espadana con dúas campás. Unha reixa separa a nave do altar.",
        ),
      );
      h("Ecce-Homo · Clemencia");
      p(
        t(
          "El Santísimo Ecce-Homo de la Misericordia y Nuestra Señora de la Clemencia son los titulares de la Cofradía. Sus esculturas no están modeladas en esta versión.",
          "O Santísimo Ecce-Homo da Misericordia e Nosa Señora da Clemencia son os titulares da Confraría. As súas esculturas non están modeladas nesta versión.",
        ),
      );
      break;
    case "info":
      h("Misericordia Manager · 0.46 · Interfaz");
      p(
        "Relieve / Relevo · MDT50cm-cob3 y MDT02-cob2 · IGN/CNIG · CC BY 4.0 scne.es",
      );
      p(
        t(
          "Versión local de desarrollo. Economía y calendario simulados. Planta de referencia de OpenStreetMap. Alturas, entorno e interior aproximados.",
          "Versión local de desenvolvemento. Economía e calendario simulados. Planta de referencia de OpenStreetMap. Alturas, contorna e interior aproximados.",
        ),
      );
      p("Three.js · MIT / Lucide · ISC / fflate · MIT / Web Audio");
      for (let [name, url] of [
        [
          "IGN · Modelos digitales de elevaciones",
          "https://centrodedescargas.cnig.es/CentroDescargas/modelos-digitales-elevaciones",
        ],
        [
          "© OpenStreetMap · ODbL 1.0",
          "https://www.openstreetmap.org/copyright",
        ],
        [
          "Campaners · Viveiro",
          "https://campaners.com/php/campanar.php?numer=13713",
        ],
        [
          "Wikimedia Commons · Fachada",
          "https://commons.wikimedia.org/wiki/File:Capilla_de_la_Misericordia_@_Viveiro.jpg",
        ],
      ]) {
        let a = el(panel, "a", name + " ↗", "row");
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener";
      }
      break;
    case "prefs": {
      const tam=field(t("Tamaño del texto","Tamaño do texto"),prefs.escala37||1,"select",[[1,"100 %"],[1.12,"112 %"],[1.25,"125 %"]])
      tam.onchange=()=>{prefs.escala37=Number(tam.value);settings();draw()}
      let lang = field("Idioma", prefs.gl ? "gl" : "es", "select", [
        ["es", "Castellano"],
        ["gl", "Galego"],
      ]);
      lang.onchange = () => {
        prefs.gl = lang.value === "gl";
        settings();
        open(id);
      };
      opciones38({prefs,field,game,settings,open,id,t});
      action(
        (prefs.reduce ? "✓ " : "") +
          t("Reducir movimiento", "Reducir movemento"),
        () => {
          prefs.reduce = !prefs.reduce;
          game.reduce(prefs.reduce);
          settings();
          open(id);
        },
        "reduce",
      );
      h(t("Sonido", "Son"));
      [
        "Música",
        t("Ambiente y campanas", "Ambiente e campás"),
        t("Interfaz", "Interface"),
      ].forEach((a, i) => {
        let slider = field(a, volumes[i] * 100, "range");
        slider.oninput = () => {
          adjust(i, slider.value / 100);
          prefs.vol[i] = volumes[i];
          settings();
        };
      });
      ajustes(panel,t)
      break;
    }
    case "place":
      go("centro");go("citas");
      action(t('Ir al atrio','Ir ao adro'),()=>{close();game.iniciarPaseo(t,0)},'ir-atrio')
      go('casa');go('sacristia');go('ensayo')
      p(
        t(
          "Sede de la Cofradía. El interior es una interpretación provisional con estudios de las tallas.",
          "Sede da Confraría. O interior é unha interpretación provisional con estudos das tallas.",
        ),
      );
      if (step === 1)
        action(
          t("2 · Revisar la cuota", "2 · Revisar a cota"),
          () => {
            step = 2;
            open("people");
          },
          "tour2",
          true,
        );
      if (game.primeraPersona)
        action(
          game.inside
            ? t("Ver exterior", "Ver exterior")
            : t("Entrar en la capilla", "Entrar na capela"),
          toggle,
          "enter",
          false,
          DoorOpen,
        );
      roofAction("capilla", () => open("place"), step !== 1);
      go("assets");
      go("agenda");
      break;
    case "site":
      p(
        [
          null,
          t(
            "Puente sobre el Landro. Nueve arcos visibles.",
            "Ponte sobre o Landro. Nove arcos visibles.",
          ),
          t(
            "Acceso al recinto amurallado. Gálibo pendiente de medición.",
            "Acceso ao recinto amurallado. Gálibo pendente de medición.",
          ),
          t(
            "Plaza del Concello y cruce de itinerarios.",
            "Praza do Concello e cruzamento de itinerarios.",
          ),
          t(
            "Iglesia románica. Salida de recorridos de Semana Santa.",
            "Igrexa románica. Saída de percorridos de Semana Santa.",
          ),
          t(
            "Iglesia gótica. Salida de la Orden Tercera y del Prendimiento.",
            "Igrexa gótica. Saída da Orde Terceira e do Prendemento.",
          ),
          t("Puerta conservada de la muralla.", "Porta conservada da muralla."),
          t("Puerta conservada de la muralla.", "Porta conservada da muralla."),
          "Teatro Nicomedes Pastor Díaz",
          "Convento da Concepción · OSM 2531121",
          "Convento de San Francisco · OSM 3394133",
        ][landmark],
      );
      p(
        t(
          "Modelo provisional · Cartografía © OpenStreetMap · ODbL",
          "Modelo provisional · Cartografía © OpenStreetMap · ODbL",
        ),
      );
      for (const r of game.tejados)
        if (r.landmark === landmark) roofAction(r.id, () => open("site"));
      action(
        t("Centrar cámara", "Centrar cámara"),
        () => {
          game.fly(landmark);
          close();
        },
        "focus",
      );
      break;
    case "layers": {
      const nav = field(
        t("Explorar Viveiro", "Explorar Viveiro"),
        "",
        "select",
        [
          ["", t("Elegir lugar", "Escoller lugar")],
          ...places.map(([name], i) => [i, name]),
        ],
      );
      nav.id = "town";
      action(t("Caminar con el presidente","Camiñar co presidente"),()=>{
        close()
        game.iniciarPaseo(t)
      },"paseo32",true,LocateFixed)
      go('ciudad')
      action(t('Retablo e imágenes','Retablo e imaxes'),()=>{game.pose('altar');close()},'altar35')
      action('Ecce-Homo',()=>{game.pose('titular-ecce');close()},'ecce35')
      action(t('Nuestra Señora de la Clemencia','Nosa Señora da Clemencia'),()=>{game.pose('titular-clemencia');close()},'clemencia35')
      opciones38({prefs,field,game,settings,open,id,t})
      opciones35({prefs,field,game,settings,open,t})
      const marea=field(t("Marea simulada","Marea simulada"),ambiente.marea??"auto","select",[["auto","Ciclo semidiurno"],["alta","Pleamar"],["media","Media"],["baja","Bajamar"]])
      marea.dataset.id="marea3610";marea.onchange=()=>{ambiente.marea=marea.value;game.illuminate(game.night)}
      const hora=field(t("Actividad de la calle","Actividade da rúa"),prefs.hora,"select",[[0,"00:00"],[3,"03:00"],[8,"08:00"],[12,"12:00"],[18,"18:00"],[22,"22:00"]])
      hora.dataset.id="hora35";hora.onchange=()=>{prefs.hora=Number(hora.value);s.ciudad.min=Math.floor(s.ciudad.min/1440)*1440+prefs.hora*60;game.illuminate(prefs.hora<7||prefs.hora>=21);settings();persistir()}
      action((prefs.trafico?t("Desactivar","Desactivar"):"Activar")+" tráfico",()=>{prefs.trafico=!prefs.trafico;settings();open("layers")},"trafico33")
      action(t("Ver aparcamiento","Ver aparcadoiro"),()=>{close();game.vida.localizar(34,-16,16)},"parking33")
      action(t("L1 · Estación – Muelle · horario simulado 7–21 h","L1 · Estación – Peirao · horario simulado 7–21 h"),()=>{close();game.vida.localizar(128,537,27)},"linea3612")
      action(t("Aparcamiento de la estación","Aparcadoiro da estación"),()=>{close();game.vida.localizar(43,476,52)},"estacion36")
      for (const r of game.tejados)
        action(
          (r.abierto ? t("Mostrar tejado · ", "Amosar tellado · ") : t("Quitar tejado · ", "Quitar tellado · ")) + r.nombre,
          () => {
            game.tejado(r.id);
            open("layers");
          },
          "roof-list-" + r.id,
          false,
          r.abierto ? House : Eye,
        );
      nav.onchange = () => {
        if (nav.value !== "") {
          game.fly(+nav.value);
          close();
        }
      };
      action(
        game.touring
          ? t("Cerrar recorrido", "Pechar percorrido")
          : t("Itinerario 4 · ensayo", "Itinerario 4 · ensaio"),
        () => {
          game.touring ? game.view(false) : game.drive();
          close();
        },
        "drive",
      );
      action(
        t("Mostrar / ocultar diagnóstico", "Amosar / agochar diagnóstico"),
        () => {
          game.diagnostics();
          close();
        },
        "diagnosis",
      );
      action(
        t("Evaluar y descargar JSON", "Avaliar e descargar JSON"),
        () => {
          game.bench();
          close();
        },
        "bench",
      );
      action(t('Panel de rendimiento (F3)','Panel de rendemento (F3)'),()=>{close();game.rendimiento.panel.mostrar()},'panelFluido')
      action(t('Capilla → Puente → Carlos V · 30 s','Capela → Ponte → Carlos V · 30 s'),()=>{if(!persistir())return;close();game.rendimiento.probar({ruta:true})},'ruta391')
      action(t('Prueba de rendimiento · unos 4 minutos','Proba de rendemento · uns 4 minutos'),()=>{if(!persistir())return;close();game.rendimiento.probar()},'pruebaFluido')

      action(
        game.testing
          ? t("Cerrar prueba de paso", "Pechar proba de paso")
          : t(
              "Probar paso · volumen de ensayo",
              "Probar paso · volume de ensaio",
            ),
        () => {
          game.testing ? game.view(false) : game.testRoad();
          close();
        },
        "probe",
      );

      action(
        game.night
          ? t("Luz de día", "Luz de día")
          : t("Iluminación nocturna", "Iluminación nocturna"),
        () => {
          s.ciudad.min=Math.floor(s.ciudad.min/1440)*1440+(game.night?720:1320)
          game.illuminate(!game.night);persistir()
          close();
        },
        "night",
        true,
      );
      action(ambiente.lluvia?t("Cesar lluvia","Deter choiva"):t("Probar lluvia","Probar choiva"),()=>{
        s.ciudad.clima=ambiente.lluvia?0:5;persistir()
        game.illuminate(game.night);close()
      },"rain31")
      const preset = field(
        t("Punto de vista", "Punto de vista"),
        "",
        "select",
        [
          ["", t("Elegir vista", "Escoller vista")],
          ["standard", "Capela"],
          ["panorama", "Panorámica"],
          ["front", "Fachada"],
          ["side", "Lateral"],
          ["rear", t("Posterior", "Posterior")],
          ["above", "Aérea"],
          ...(game.primeraPersona
            ? [["entrada","Interior · Entrada"],["retablo","Retablo"],["cupula","Cúpula"],["ecce","Ecce-Homo"],["clemencia",t("Clemencia · estudio aislado","Clemencia · estudo illado")],["regreso",t("Desde el altar","Desde o altar")],
               ["sm-entrada","Santa María · Nave"],["sm-altar","Santa María · Desde el altar"],["sm-calvario","Santa María · Capilla del Calvario"]]
            : []),
          ["interior", t("Capilla · sin tejado", "Capela · sen tellado")],
          ["altar", t("Altar · sin tejado", "Altar · sen tellado")],
          ["sm-planta", t("Santa María · sin tejado", "Santa María · sen tellado")],
        ],
      );
      preset.onchange = () => {
        if (preset.value) {
          game.pose(preset.value);
          close();
        }
      };
      let layer = field(
        t("Marcadores", "Marcadores"),
        prefs.markers,
        "select",
        [
          ["auto", "Auto"],
          ["place", t("Instalaciones", "Instalacións")],
          ["assets", "Patrimonio"],
          ["off", t("Ocultar", "Agochar")],
        ],
      );
      layer.onchange = () => {
        prefs.markers = layer.value;
        settings();
        mark();
    window.__ciudad35=()=>game.vida.datos35()
    window.__viveiro=()=>({...game.vida.ui.datos(),min:state.ciudad.min,vel:state.ciudad.vel})
      };
      p(
        t(
          "Las demás capas requieren otras zonas verificadas.",
          "As demais capas requiren outras zonas verificadas.",
        ),
      );
      break;
    }
    case "money": {
      go("cuentas");
      let moves = s.ledger.filter((m) => m.year === s.year),
        sum = (f) => moves.filter(f).reduce((a, m) => a + m.amount, 0);
      row(
        "Ingresos",
        value(sum((m) => m.amount > 0 && m.category !== "opening")),
      );
      row("Gastos", value(-sum((m) => m.amount < 0)||0));
      row("Atrasos", value(s.arrears));
      h(t("Presupuesto anual", "Orzamento anual"));
      let cat = field(
        t("Partida", "Partida"),
        category,
        "select",
        CATEGORIES.map((k) => [k, names()[k]]),
      );
      cat.onchange = () => {
        category = cat.value;
        open(id);
      };
      let spent = -sum((m) => m.category === category);
      row(t("Gastado", "Gastado"), value(spent||0));
      const uso=el(panel,'progress',null,'gasto')
      uso.max=Math.max(1,s.budget[category]);uso.value=spent
      uso.setAttribute('aria-label',names()[category])
      row(
        t("Disponible en el plan", "Dispoñible no plan"),
        value(s.budget[category] - spent),
      );
      if (spent > s.budget[category])
        p(
          t(
            "Se ha superado el presupuesto de esta partida.",
            "Superouse o orzamento desta partida.",
          ),
        );
      let amt = field(
        t("Límite orientativo (€)", "Límite orientativo (€)"),
        s.budget[category] / 100,
      );
      action(
        t("Asignar presupuesto", "Asignar orzamento"),
        () => command({ type: "budget", category, amount: cents(amt) }),
        "budget",
      );
      h(t("Últimos movimientos", "Últimos movementos"));
      for (let m of s.ledger.slice(-14).reverse())
        row("S" + m.week + " · " + names()[m.category], value(m.amount));
      break;
    }
    case "people": {
      go("registro");
      row("Cofrades", s.members);
      row("Satisfacción", s.satisfaction + " %");
      const paid = s.collections.includes(s.year);
      row(t("Cuota anual", "Cota anual") + " · " + s.year, value(s.fee));
      p(
        paid
          ? t(
              "Cuotas cobradas. El cambio se aplicará el próximo año.",
              "Cotas cobradas. O cambio aplicarase o vindeiro ano.",
            )
          : t(
              "Cobro al cerrar la semana 4. Un cambio por año. Una cuota alta puede causar bajas.",
              "Cobro ao pechar a semana 4. Un cambio por ano. Unha cota alta pode causar baixas.",
            ),
      );
      if (s.feeChangedYear !== s.year) {
        let fee = field(
          t("Cuota de ", "Cota de ") + (s.year + Number(paid)) + " · 15–30 €",
          s.feeNext / 100,
        );
        fee.min = 15;
        fee.max = 30;
        action(
          t("Confirmar cuota", "Confirmar cota"),
          () => command({ type: "fee", amount: cents(fee) }),
          "fee",
          true,
        );
      } else row(t("Cuota fijada", "Cota fixada"), value(s.feeNext));
      if (step === 2)
        action(
          t("3 · Preparar el primer acto", "3 · Preparar o primeiro acto"),
          () => {
            step = 3;
            open("agenda");
          },
          "tour3",
          true,
        );
      h("Campaña");
      p(
        t(
          "Suma dos cofrades y mejora un punto la satisfacción.",
          "Suma dous cofrades e mellora un punto a satisfacción.",
        ),
      );
      action(
        "Campaña · 100 €",
        () => command({ type: "campaign" }),
        "campaign",
      );
      break;
    }
    case "assets":
      go("plan");go("pedidos");
      row(
        t("Capacidad utilizada", "Capacidade utilizada"),
        s.inventory.length + " / 24",
      );
      p(
        t(
          "La conservación baja 5 puntos al cierre anual. Cada revisión recupera hasta 10 puntos.",
          "A conservación baixa 5 puntos ao peche anual. Cada revisión recupera ata 10 puntos.",
        ),
      );
      for (let a of s.inventory) {
        h(a.protected ? t("Protegido", "Protexido") : t("Almacén", "Almacén"));
        const estadoBien=row(asset(a), a.condition + " %")
        const ref=CATALOG.find(v=>v.name===a.name)
        if(ref)ilustrar(estadoBien.parentNode,ref.id)
        const indicador=el(panel,'meter',null,'conservacion')
        indicador.max=100;indicador.value=a.condition;indicador.setAttribute('aria-label',asset(a))
        if (a.id === "trono-ecce")
          p(
            t(
              "Cedro dorado y policromado. Adaptado a varales en 2016.",
              "Cedro dourado e policromado. Adaptado a varais en 2016.",
            ),
          );
        if (a.id === "trono-clemencia")
          p(
            t(
              "Llegó en 2010 desde una cofradía de la provincia de Córdoba.",
              "Chegou en 2010 desde unha confraría da provincia de Córdoba.",
            ),
          );
        if (a.condition < 100)
          action(
            t("Mantenimiento · 50 €", "Mantemento · 50 €"),
            () => command({ type: "maintain", id: a.id }),
            "maintain-" + a.id,
          );
      }
      go("shop");
      break;
    case "shop":
      mercado(panel,s,CATALOG,fondos(s),value,id=>command({type:'buy',id}))
      go("pedidos");go("assets")
      break;
    case "agenda":
      go("citas");
      go('junta',s.junta.pendiente?t('Reanudar la Junta','Retomar a Xunta'):title('junta'))
      go('actas')
      h(t("Año simulado", "Ano simulado") + " · " + s.year);
      if (step === 3)
        p(
          t(
            "Confirma un acto y avanza con el botón inferior. Puedes seguir gestionando sin límite de acciones.",
            "Confirma un acto e avanza co botón inferior. Podes seguir xestionando sen límite de accións.",
          ),
        );
      p(
        t(
          "Preparar un acto aporta 5 puntos de satisfacción al celebrarlo. Sin preparación se pierden 4. Fechas de juego, no oficiales.",
          "Preparar un acto achega 5 puntos de satisfacción ao celebralo. Sen preparación pérdense 4. Datas do xogo, non oficiais.",
        ),
      );
      row(
        t("Cuotas", "Cotas"),
        "S4 · " + (s.week > 4 ? "✓" : value(s.members * s.fee)),
      );
      for (let e of events(s.year)) {
        const fechaActo=h("S" + e.week + " · " + date(e.date));
        fechaActo.className="fechaActo"
        fechaActo.dataset.estado=s.prepared.includes(e.id)?'preparado':s.week>e.week?'pasado':'pendiente'
        row(
          txt(e.name),
          s.prepared.includes(e.id)
            ? "✓"
            : s.week > e.week
              ? "−4"
              : value(e.cost),
        );
        if (e.week >= s.week && !s.prepared.includes(e.id))
          action(
            "Preparar · " + txt(e.name),
            () => command({ type: "prepare", id: e.id }),
            "prepare-" + e.id,
            true,
          );
      }
      break;
  }
}
function cents(i) {
  return /^\d+([.]\d{1,2})?$/.test(i.value)
    ? Math.round(Number(i.value) * 100)
    : NaN;
}
addEventListener("keydown", (e) => {
  if(e.code==='KeyV'&&!e.repeat&&!home&&!e.ctrlKey&&!e.metaKey&&!/INPUT|SELECT|TEXTAREA/.test(e.target?.tagName||'')&&game.camara()!=='tercera')$('[data-id="explorar41"]')?.click();
  if(e.key==='F3'&&!home){e.preventDefault();game.rendimiento.panel.mostrar()}
  if (e.key === "Escape") close();
});
// --- Arranque en dos tiempos (0.39) ---
// El menú funciona desde el primer momento con un sustituto del mundo que no hace nada. Cuando el mundo de verdad
// está listo ocupa su sitio con las preferencias que haya en ese momento, y se atiende lo que el jugador hubiera pedido.
function sustituto(){
  const nada=()=>{};let camara='iso'
  return {menu:nada,panel:nada,quality:nada,reduce:nada,illuminate:nada,view:nada,camara:m=>m?camara=m:camara,inside:false,vida:undefined,tercera:null,night:false,tejados:[],
    graficos:{ajustes:{nivel:1,q:'medium'}}}
}
const carga=$('#carga39');let avance=0
function progreso(f,texto){
  avance=Math.max(avance,f);carga.setAttribute('aria-valuenow',Math.round(avance*100));carga.firstChild.style.transform='scaleX('+avance+')'
  carga.lastChild.textContent=texto??(entrada?t('Entrando en Viveiro','Entrando en Viveiro'):t('Preparando Viveiro','Preparando Viveiro'))+' · '+Math.round(avance*100)+' %'
}
game=sustituto()
enter(true)
marcas.menu=performance.now();progreso(.02)
;(async()=>{
  try{
    // El menú se pinta antes de empezar a leer el mundo
    await new Promise(r=>setTimeout(r,30))
    const world=await cargarMundo(f=>progreso(.02+f*.28))
    const real=await world($("canvas"),(i)=>{landmark=i||0;open(i?"site":"place")},pin,{prefs,avisa:f=>progreso(.3+f*.7)})
    marcas.mundo=performance.now()
    game=real;listo=true
    game.quality(prefs.q,prefs)
    if(prefs.camara38==='persp')game.camara('persp')
    game.reduce(prefs.reduce);game.menu(home);offset()
    document.documentElement.dataset.mundo='listo'
    const luego=entrada;entrada=null;carga.classList.add('fin39')
    if(luego)enter(false,luego.luego)
    else if(active)open(active)
  }catch(e){
    console.error(e);document.documentElement.dataset.mundo='error'
    carga.classList.add('error39')
    progreso(1,/webgl|context/i.test(String(e))?t('No se pudo iniciar WebGL 2. Abre el archivo en un navegador con aceleración gráfica.','Non se puido iniciar WebGL 2. Abre o ficheiro nun navegador con aceleración gráfica.'):t('No se pudo preparar Viveiro. Tu partida no se ha tocado. Recarga la página.','Non se puido preparar Viveiro. A túa partida non se tocou. Recarga a páxina.'))
    entrada=null
  }
})()
