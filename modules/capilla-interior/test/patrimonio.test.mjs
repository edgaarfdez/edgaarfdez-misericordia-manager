// Pruebas de las piezas patrimoniales 2.0 (retablo, Ecce-Homo, Clemencia):
//   node --test modules/capilla-interior/test/patrimonio.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import * as T from "three";
import { buildCapillaInterior, ENVELOPE, PATRIMONIO, attachPatrimonio, VERSION } from "../src/index.js";
import { glbSummary } from "../tools/glbinfo.mjs";

const mod = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const file = (k, q) => path.join(mod, "dist/modelos", PATRIMONIO[k].file, `${PATRIMONIO[k].file}-${q}.glb`);

test("versión 2.0.0", () => assert.equal(VERSION, "2.0.0"));

for (const k of Object.keys(PATRIMONIO)) {
  test(`${k}: GLB maestro y optimizado con raíz documentada`, () => {
    const m = glbSummary(file(k, "maestro")), o = glbSummary(file(k, "optimizado"));
    assert.ok(m.raiz && m.raiz.nombre === PATRIMONIO[k].name, "raíz " + m.raiz?.nombre);
    assert.match(m.raiz.extras.fuente, /modelado propio/);
    assert.ok(o.triangulos < m.triangulos, "el optimizado debe tener menos triángulos");
    assert.ok(o.triangulos <= 130000, `optimizado demasiado pesado: ${o.triangulos}`);
    assert.ok(m.triangulos > 150000, `maestro demasiado simple: ${m.triangulos}`);
    assert.ok(fs.existsSync(path.join(mod, "dist/modelos", PATRIMONIO[k].file, PATRIMONIO[k].file + ".blend")), "falta el .blend");
  });
}

test("imágenes titulares con policromía (color de vértice) y materiales diferenciados", () => {
  for (const k of ["eccehomo", "clemencia"]) {
    const s = glbSummary(file(k, "maestro"));
    assert.ok(s.primitivasConColorVertice >= 1, k);
    assert.ok(s.materiales.length >= 8, `${k}: ${s.materiales.length} materiales`);
  }
});

test("attachPatrimonio sustituye los volúmenes provisionales y queda dentro de la envolvente", () => {
  const root = buildCapillaInterior({ textures: false });
  for (const k of Object.keys(PATRIMONIO)) {
    const s = glbSummary(file(k, "optimizado"));
    // caja equivalente al modelo (glTF: Y arriba)
    const g = new T.Mesh(new T.BoxGeometry(1, 1, 1));
    const size = s.bboxLocal.max.map((v, i) => v - s.bboxLocal.min[i]);
    g.scale.set(...size);
    g.position.set(...s.bboxLocal.max.map((v, i) => (v + s.bboxLocal.min[i]) / 2));
    const scene = new T.Group();
    scene.add(g);
    const h = attachPatrimonio(root, k, scene);
    assert.equal(h.userData.status, "reconstruido");
    for (const name of PATRIMONIO[k].replaces) {
      const o = root.getObjectByName(name);
      if (o) assert.equal(o.visible, false, `${name} sigue visible`);
    }
    root.updateMatrixWorld(true);
    const b = new T.Box3().setFromObject(h);
    assert.ok(b.min.x >= ENVELOPE.xMin && b.max.x <= ENVELOPE.xMax, `${k} x: ${b.min.x} ${b.max.x}`);
    assert.ok(b.min.z >= ENVELOPE.zMin && b.max.z <= ENVELOPE.zMax, `${k} z: ${b.min.z} ${b.max.z}`);
    assert.ok(b.min.y > -0.05 && b.max.y < 7.7, `${k} y: ${b.min.y} ${b.max.y}`);
  }
  const ids = root.userData.api.selectables().map((o) => o.userData.id);
  assert.equal(new Set(ids).size, ids.length, "ids duplicados tras la sustitución");
});
