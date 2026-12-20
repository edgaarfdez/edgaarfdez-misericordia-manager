// Pruebas del módulo capilla-interior. Ejecutar desde la raíz del repositorio:
//   node --test modules/capilla-interior/test/capilla.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import * as T from "three";
import { buildCapillaInterior, COLLECTIONS, P, ANCHOR, ENVELOPE, CUT } from "../src/index.js";

const mod = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const repo = path.resolve(mod, "../..");
const root = buildCapillaInterior({ textures: false });
const api = root.userData.api;
root.updateMatrixWorld(true);
const box = (o) => new T.Box3().setFromObject(o);
const pieces = api.selectables();

test("construye todas las colecciones del manifiesto", () => {
  for (const [c, groups] of Object.entries(COLLECTIONS)) {
    const coll = root.getObjectByName(c);
    assert.ok(coll, "falta la colección " + c);
    for (const g of groups) assert.ok(api.groups[g], `falta el grupo ${g} en ${c}`);
  }
});

test("cada pieza seleccionable tiene id único, categoría y estado válido", () => {
  const ids = new Set();
  for (const p of pieces) {
    const u = p.userData;
    assert.ok(u.id && !ids.has(u.id), "id duplicado o vacío: " + u.id);
    ids.add(u.id);
    assert.ok(u.cat, "sin categoría: " + u.id);
    assert.ok(["verificado", "estimado", "pendiente"].includes(u.status), `estado no válido en ${u.id}: ${u.status}`);
  }
  assert.ok(pieces.length >= 60);
});

test("la imaginería se declara pendiente y como volumen provisional", () => {
  const imgs = api.groups.Imagineria.children;
  assert.ok(imgs.length >= 8);
  for (const p of imgs) {
    assert.equal(p.userData.status, "pendiente", p.name);
    assert.match(p.userData.note, /provisional/i, p.name);
  }
});

test("ninguna geometría sale de la envolvente de la planta (planta.json)", () => {
  const plan = JSON.parse(fs.readFileSync(path.join(repo, "planta.json"), "utf8"))["186001860"];
  const xs = plan.map((p) => p[0]), zs = plan.map((p) => p[1]);
  assert.ok(Math.abs(Math.max(...xs) - ENVELOPE.xMax) < 0.02 && Math.abs(Math.min(...zs) - ENVELOPE.zMin) < 0.03);
  const b = box(root), eps = 0.01;
  assert.ok(b.min.x >= ENVELOPE.xMin - eps && b.max.x <= ENVELOPE.xMax + eps, `x fuera: ${b.min.x} ${b.max.x}`);
  assert.ok(b.min.z >= ENVELOPE.zMin - eps && b.max.z <= ENVELOPE.zMax + eps, `z fuera: ${b.min.z} ${b.max.z}`);
  assert.ok(b.min.y >= -0.31 && b.max.y < 9, `y fuera: ${b.min.y} ${b.max.y}`);
});

test("el anclaje coincide con el pavimento interior de model.js (y = 0,30)", () => {
  const src = fs.readFileSync(path.join(repo, "model.js"), "utf8");
  const m = src.match(/box\(0,\s*0\.1,\s*0,\s*W \* 2,\s*0\.4,\s*D \* 2,\s*"floor"\)/);
  assert.ok(m, "no se encuentra la caja de pavimento en model.js");
  assert.ok(Math.abs(ANCHOR.y - (0.1 + 0.4 / 2)) < 1e-9);
  assert.deepEqual([ANCHOR.x, ANCHOR.z, ANCHOR.rotationY, ANCHOR.scale], [0, 0, 0, 1]);
});

test("geometría sin NaN y con índices válidos", () => {
  root.traverse((o) => {
    if (!o.isMesh) return;
    const p = o.geometry.attributes.position.array;
    for (let i = 0; i < p.length; i++) assert.ok(Number.isFinite(p[i]), "NaN en " + o.name);
    if (o.geometry.index) assert.ok(Math.max(...o.geometry.index.array) < o.geometry.attributes.position.count, o.name);
  });
});

test("el mobiliario apoya en el suelo y no flota", () => {
  for (const name of ["Escanos_barrocos", "Sillon_tallado"]) {
    const b = box(root.getObjectByName(name));
    assert.ok(Math.abs(b.min.y) < 0.02, `${name} min y = ${b.min.y}`);
  }
  const bancos = root.getObjectByName("Bancos_nave");
  assert.ok(Math.abs(box(bancos).min.y) < 0.02);
  const altar = box(root.getObjectByName("Altar_mayor"));
  assert.ok(Math.abs(altar.min.y - (P.presb.floor + P.presb.altarStep)) < 0.02, "altar mayor sobre la tarima");
  const ret = box(root.getObjectByName("Retablo_estructura"));
  assert.ok(Math.abs(ret.min.y - P.presb.floor) < 0.02, "retablo sobre el presbiterio");
});

test("los bancos no se solapan entre sí ni invaden muros o pasillo", () => {
  const seats = root.getObjectByName("Bancos_nave").userData.seats;
  assert.equal(seats.length, 16);
  for (const s of seats) {
    assert.ok(Math.abs(s.x) + s.len / 2 + 0.05 <= P.nave.halfWidth - 0.07, "banco contra el zócalo");
    assert.ok(s.z > P.nave.zTriumph && s.z < P.nave.zRear - 0.4);
  }
  for (const side of [-1, 1]) {
    const zs = seats.filter((s) => Math.sign(s.x) === side).map((s) => s.z).sort((a, b) => a - b);
    for (let i = 1; i < zs.length; i++) assert.ok(zs[i] - zs[i - 1] >= 0.75, "filas demasiado juntas");
  }
  const right = seats.filter((s) => s.x > 0)[0], left = seats.filter((s) => s.x < 0)[0];
  assert.ok(right.x - right.len / 2 - (left.x + left.len / 2) >= 0.9, "pasillo central ≥ 0,9 m");
});

test("no hay piezas duplicadas (misma caja y mismo nombre)", () => {
  const seen = new Set();
  for (const p of pieces) {
    const b = box(p), k = p.name + b.min.toArray().map((v) => v.toFixed(3)) + b.max.toArray().map((v) => v.toFixed(3));
    assert.ok(!seen.has(k), "duplicado: " + p.name);
    seen.add(k);
  }
});

test("modos de corte: el tejado/bóvedas se ocultan y aparece la sección", () => {
  api.setCutaway("seccion");
  assert.equal(api.collections.Bovedas.visible, false);
  assert.equal(api.collections.Coro.visible, false);
  assert.equal(api.groups.MurosAltos.visible, false);
  assert.equal(api.groups.CortesSeccion.visible, true);
  const low = box(api.groups.MurosBajos);
  assert.ok(low.max.y <= CUT + 0.02, "muros bajos por debajo del corte");
  api.setCutaway("sinBovedas");
  assert.equal(api.collections.Bovedas.visible, false);
  assert.equal(api.groups.MurosAltos.visible, true);
  api.setCutaway("completo");
  assert.equal(api.collections.Bovedas.visible, true);
  assert.equal(api.groups.CortesSeccion.visible, false);
  api.setWalls(false);
  assert.equal(api.groups.MurosBajos.visible, false);
  api.setWalls(true);
  assert.equal(api.groups.MurosBajos.visible, true);
});

test("iluminación día/noche", () => {
  const sun = api.lights.sun;
  api.setLighting("noche");
  assert.equal(sun.intensity, 0);
  const sconce = root.getObjectByName("Luz_aplique_1");
  assert.ok(sconce.intensity > 0);
  api.setLighting("dia");
  assert.ok(sun.intensity > 0);
  api.setCutaway("seccion");
  assert.ok(sun.intensity > 0, "el sol ilumina la vista sin cubierta");
  api.setCutaway("completo");
});

test("presupuesto de rendimiento", () => {
  const s = api.stats();
  assert.ok(s.triangles < 200000, "triángulos " + s.triangles);
  assert.ok(s.meshes < 220, "mallas " + s.meshes);
  assert.ok(s.materials <= 48, "materiales " + s.materials);
  let instanced = 0;
  root.traverse((o) => { if (o.isInstancedMesh) instanced++; });
  assert.ok(instanced >= 4, "bancos instanciados");
});

test("no hay primera persona ni controles de juego en el módulo", () => {
  for (const f of fs.readdirSync(path.join(mod, "src"))) {
    const s = fs.readFileSync(path.join(mod, "src", f), "utf8");
    assert.doesNotMatch(s, /PointerLockControls|FirstPersonControls/, f);
  }
});

test("entregables: GLB válido, manifiesto y visor autocontenido", () => {
  for (const f of ["capilla-interior.glb", "capilla-interior-optimizado.glb"]) {
    const buf = fs.readFileSync(path.join(mod, "dist", f));
    assert.equal(buf.toString("ascii", 0, 4), "glTF", f);
    assert.equal(buf.readUInt32LE(4), 2, f);
    const len = buf.readUInt32LE(12), json = JSON.parse(buf.toString("utf8", 20, 20 + len));
    const names = new Set(json.nodes.map((n) => n.name));
    for (const c of Object.keys(COLLECTIONS)) assert.ok(names.has(c), `${f}: falta el nodo ${c}`);
    assert.ok(names.has("Capilla_Interior"));
  }
  const man = JSON.parse(fs.readFileSync(path.join(mod, "dist/capilla-interior.json"), "utf8"));
  assert.equal(man.anclaje.y, ANCHOR.y);
  assert.deepEqual(Object.keys(man.jerarquia.colecciones), Object.keys(COLLECTIONS));
  const html = fs.readFileSync(path.join(mod, "dist/capilla-preview.html"), "utf8");
  assert.doesNotMatch(html, /<script[^>]+src=|<link[^>]+href=["']https?:/i, "el visor no debe cargar recursos externos");
  assert.ok(fs.existsSync(path.join(mod, "dist/capilla-interior.blend")));
});
