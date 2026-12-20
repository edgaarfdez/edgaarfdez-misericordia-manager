// Visor autónomo del módulo capilla-interior (dist/capilla-preview.html).
// Órbita, zoom y desplazamiento libres; vista isométrica de gestión (ortográfica), vista
// interior técnica (sólo para revisión, no es una cámara de juego), cubierta/bóvedas/muros
// visibles u ocultos, día/noche, selección de piezas con ficha, estadísticas y pantalla completa.
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { buildCapillaInterior, VERSION, P, ENVELOPE } from "../src/index.js";
import { attachEmbedded } from "./embedded.js";

const $ = (id) => document.getElementById(id);
const canvas = $("c");
const renderer = new T.WebGLRenderer({ canvas, antialias: true });
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false; // escena estática: sombras sólo al cambiar luz o visibilidad
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
const scene = new T.Scene();
scene.background = new T.Color(0x1d1d1b);
const pmrem = new T.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.35;

const t0 = performance.now();
const root = buildCapillaInterior({ textures: true });
const api = root.userData.api;
scene.add(root);
const tBuild = Math.round(performance.now() - t0);

// Cubierta de referencia (sólo en el visor): volumen simplificado del tejado del exterior
// para comprobar el botón mostrar/ocultar tejado. No forma parte del módulo exportado.
const roof = new T.Group();
roof.name = "Referencia_cubierta_visor";
{
  const m = new T.MeshStandardMaterial({ color: 0x8a5a44, roughness: 0.85, side: T.DoubleSide });
  const W = ENVELOPE.xMax + 0.25, L = ENVELOPE.zMax - ENVELOPE.zMin + 0.4, eave = 6.45, ridge = 8.55;
  const slope = Math.hypot(W, ridge - eave);
  for (const s of [-1, 1]) {
    const g = new T.Mesh(new T.BoxGeometry(slope, 0.12, L), m);
    g.position.set((s * W) / 2, (eave + ridge) / 2, (ENVELOPE.zMin + ENVELOPE.zMax) / 2);
    g.rotation.z = -s * Math.atan2(ridge - eave, W);
    g.castShadow = true;
    roof.add(g);
  }
  roof.visible = false;
  scene.add(roof);
}

// Cámaras
const persp = new T.PerspectiveCamera(55, 1, 0.05, 300);
const ortho = new T.OrthographicCamera(-1, 1, 1, -1, -100, 300);
let cam = ortho;
const controls = new OrbitControls(cam, canvas);
controls.enableDamping = true;
controls.screenSpacePanning = true;

function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  persp.aspect = w / h; persp.updateProjectionMatrix();
  const s = 13, a = w / h;
  Object.assign(ortho, { left: -s * a, right: s * a, top: s, bottom: -s });
  ortho.updateProjectionMatrix();
}
window.addEventListener("resize", resize);

function useCamera(c) {
  cam = c;
  controls.object = c;
  controls.update();
}
const PRESETS = {
  iso() {
    useCamera(ortho);
    ortho.zoom = 1; ortho.updateProjectionMatrix();
    const t = new T.Vector3(0, 1.2, -0.5), az = -0.62, el = 0.72;
    ortho.position.copy(t).add(new T.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(60));
    controls.target.copy(t);
    setMode("seccion");
  },
  interior() {
    useCamera(persp);
    persp.fov = 60; persp.updateProjectionMatrix();
    persp.position.set(-0.25, 1.65, 7.2);
    controls.target.set(0, 2.6, -3.5);
    setMode("completo");
  },
  pano1() { panoView(P.cams.pano1); },
  pano2() { panoView(P.cams.pano2); },
  eccehomo() { closeUp([1.25, 2.45, -2.15], [2.72, 2.25, -3.3], 38); },
  clemencia() { closeUp([1.45, 2.25, -2.75], [2.1, 2.05, -4.5], 38); },
  retablo() {
    useCamera(persp);
    persp.fov = 40; persp.updateProjectionMatrix();
    persp.position.set(0, 2.2, 0.6);
    controls.target.set(0, 3.1, -5.2);
    setMode("completo");
  },
};
function closeUp(pos, tgt, fov) {
  useCamera(persp);
  persp.fov = fov; persp.updateProjectionMatrix();
  persp.position.set(...pos);
  controls.target.set(...tgt);
  setMode("completo");
}
function panoView(p) {
  useCamera(persp);
  persp.fov = 75; persp.updateProjectionMatrix();
  persp.position.set(p.x, p.y, p.z);
  controls.target.set(p.x, p.y, p.z - 1);
  setMode("completo");
}

// Visibilidad
let mode = "completo";
function setMode(m) {
  mode = m;
  api.setCutaway(m);
  for (const b of document.querySelectorAll("[data-mode]")) b.classList.toggle("on", b.dataset.mode === m);
  if (m !== "completo") roof.visible = false;
  syncToggles();
  renderer.shadowMap.needsUpdate = true;
}
function syncToggles() {
  renderer.shadowMap.needsUpdate = true;
  $("tRoof").classList.toggle("on", roof.visible);
  $("tWalls").classList.toggle("on", wallsOn);
}
let wallsOn = true;
$("tRoof").onclick = () => { roof.visible = !roof.visible; if (roof.visible && mode !== "completo") setMode("completo"); syncToggles(); };
$("tWalls").onclick = () => { wallsOn = !wallsOn; api.setWalls(wallsOn); syncToggles(); };
for (const b of document.querySelectorAll("[data-mode]")) b.onclick = () => setMode(b.dataset.mode);
for (const b of document.querySelectorAll("[data-view]")) b.onclick = () => PRESETS[b.dataset.view]();
let light = "dia";
$("tLight").onclick = () => {
  light = light === "dia" ? "noche" : "dia";
  api.setLighting(light);
  scene.environmentIntensity = light === "dia" ? 0.35 : 0.06;
  $("tLight").textContent = light === "dia" ? "Día" : "Noche";
  renderer.shadowMap.needsUpdate = true;
};
$("tFull").onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());
$("tReset").onclick = () => { PRESETS.iso(); clearSel(); };

// Selección
const ray = new T.Raycaster();
const box = new T.BoxHelper(undefined, 0xffd24a);
box.visible = false;
scene.add(box);
let selected = null;
function pick(ev) {
  const r = canvas.getBoundingClientRect();
  const v = new T.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(v, cam);
  const hits = ray.intersectObject(root, true).filter((h) => isVisible(h.object));
  for (const h of hits) {
    let o = h.object;
    while (o && !(o.userData && o.userData.selectable)) o = o.parent;
    if (o) return select(o);
  }
  clearSel();
}
function isVisible(o) { for (; o; o = o.parent) if (!o.visible) return false; return true; }
function select(o) {
  selected = o;
  box.setFromObject(o); box.visible = true;
  const u = o.userData;
  $("info").innerHTML = `<b>${esc(o.name.replaceAll("_", " "))}</b><div class="k">${esc(u.cat || "")} · <span class="st st-${esc(u.status || "")}">${esc(u.status || "")}</span></div><p>${esc(u.note || "Sin nota.")}</p><div class="k">id: ${esc(u.id || "")}</div>`;
}
function clearSel() { selected = null; box.visible = false; $("info").innerHTML = '<span class="k">Pulse una pieza para ver su ficha.</span>'; }
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
let down = null;
canvas.addEventListener("pointerdown", (e) => (down = [e.clientX, e.clientY]));
canvas.addEventListener("pointerup", (e) => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 4) pick(e); down = null; });

// Estadísticas
let st = api.stats();
attachEmbedded(root).then(() => { st = api.stats(); renderer.shadowMap.needsUpdate = true; stats(); }).catch((e) => console.error("patrimonio:", e));
let frames = 0, last = performance.now(), fps = 0;
function stats() {
  const i = renderer.info.render;
  $("stats").textContent = `v${VERSION} · ${st.triangles.toLocaleString("es")} triángulos · ${st.meshes} mallas · ${st.materials} materiales · ${st.pieces} piezas\n` +
    `dibujado: ${i.calls} llamadas · ${i.triangles.toLocaleString("es")} tri · ${fps} fps · construcción ${tBuild} ms`;
}

resize();
PRESETS.iso();
clearSel();
renderer.setAnimationLoop(() => {
  controls.update();
  renderer.render(scene, cam);
  frames++;
  const now = performance.now();
  if (now - last > 1000) { fps = Math.round((frames * 1000) / (now - last)); frames = 0; last = now; stats(); }
});
stats();
window.__capilla = { api, scene, renderer, PRESETS, setMode };
