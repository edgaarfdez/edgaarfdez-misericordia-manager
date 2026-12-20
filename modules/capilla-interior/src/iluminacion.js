// Iluminación: luminarias visibles en las panorámicas y luces de la escena.
// Día: luz natural por los lunetos del lado izquierdo + apliques y focos encendidos (así
// aparecen en las fotografías). Noche: sin luz natural; apliques, focos y velas.
import * as T from "three";
import { P } from "./params.js";
import { Part, PI } from "./kit.js";

export const SCONCES = [
  { side: -1, z: P.nave.zArch, y: 2.45 }, // E: aplique entre 1,9 y 2,6 m (vistas laterales, cámara a 1,22 m)
  { side: 1, z: P.nave.zArch, y: 2.45 },
];

export function buildIluminacion(lib, meta, opts = {}) {
  const group = new T.Group();
  group.name = "Iluminacion";
  const a = P.nave.halfWidth, face = a - P.nave.pilasterProj;
  const lights = { natural: [], artificial: [], candles: [] };

  // Apliques de forja de tres brazos con portavelas y lámpara de llama
  for (const [i, s] of SCONCES.entries()) {
    const p = new Part(lib, "Aplique_forja_" + (i + 1), meta({ id: "aplique-" + (i + 1), cat: "Iluminación", st: "E", note: "Aplique de forja con brazos y portavelas eléctricos, sobre la pilastra del arco fajón." }));
    const x = s.side * (face - 0.02), dir = -s.side;
    p.box(0.02, 0.22, 0.1, "iron", x, s.y, s.z);
    p.cyl(0.012, 0.012, 0.75, "iron", x + dir * 0.1, s.y - 0.05, s.z, 8);
    p.add(new T.ConeGeometry(0.02, 0.22, 8), "iron", { pos: [x + dir * 0.1, s.y - 0.52, s.z], rot: [PI, 0, 0] });
    p.box(0.1, 0.014, 0.014, "iron", x + dir * 0.05, s.y, s.z);
    for (const k of [-1, 0, 1]) {
      const z = s.z + k * 0.17, top = s.y + (k ? 0.2 : 0.3);
      if (k) p.add(new T.TorusGeometry(0.085, 0.008, 6, 12, PI / 2), "iron", { pos: [x + dir * 0.1, s.y + 0.05, s.z + k * 0.085], rot: [0, PI / 2, k > 0 ? 0 : PI / 2] });
      p.cyl(0.03, 0.018, 0.04, "iron", x + dir * 0.1, top - 0.08, z, 10);
      p.cyl(0.012, 0.012, 0.09, "candle", x + dir * 0.1, top - 0.02, z, 8);
      p.add(new T.SphereGeometry(0.022, 10, 8), "bulb", { pos: [x + dir * 0.1, top + 0.045, z], scl: [1, 1.6, 1] });
    }
    group.add(p.build());
    const l = new T.PointLight(0xffc98c, 0, 11, 2);
    l.position.set(x + dir * 0.25, s.y + 0.2, s.z);
    l.name = "Luz_aplique_" + (i + 1);
    group.add(l); lights.artificial.push([l, 9]);
  }

  // Focos del presbiterio (luz fuerte sobre el retablo visible en las fotos)
  for (const sg of [-1, 1]) {
    const sp = new T.SpotLight(0xffd7a6, 0, 14, 0.42, 0.7, 2);
    sp.position.set(sg * 2.1, 5.2, P.nave.zTriumph - 0.3);
    sp.target.position.set(sg * 0.4, 3.0, P.presb.zBack);
    sp.name = "Foco_retablo_" + (sg > 0 ? "der" : "izq");
    group.add(sp, sp.target); lights.artificial.push([sp, 38]); // 60 sobreexponía la policromía frente a las fotos
  }
  // Downlight bajo el coro (disco blanco visible en el entablado)
  const dl = new T.PointLight(0xfff0dc, 0, 6, 2);
  dl.position.set(1.4, P.coro.floor - 0.25, P.nave.zRear - 1.2);
  dl.name = "Luz_bajo_coro"; group.add(dl); lights.artificial.push([dl, 8]);
  // Velas de los devotos (portavelas del presbiterio)
  for (const [x, c] of [[-2.05, 0xff4a30], [2.0, 0xffb46a]]) { // sobre los lampadarios (presbiterio.js)
    const l = new T.PointLight(c, 0, 3.5, 2);
    l.position.set(x, 0.75, (P.nave.zTriumph - P.triumph.depth + P.presb.zBack) / 2);
    l.name = "Luz_velas_" + (x < 0 ? "izq" : "der"); group.add(l); lights.candles.push([l, 2.2]);
  }

  // Luz natural: sol por los lunetos del muro izquierdo (−X) y rebote del espacio
  const sun = new T.DirectionalLight(0xfff1dc, 0);
  sun.position.set(-14, 13, 3.5);
  sun.target.position.set(1, 0, 3.5);
  sun.castShadow = opts.shadows !== false;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  sun.name = "Sol_lunetos";
  group.add(sun, sun.target); lights.natural.push([sun, 3.2]);
  const hemi = new T.HemisphereLight(0xfff6ea, 0x8f857a, 0);
  hemi.name = "Rebote_interior"; group.add(hemi);
  for (const w of P.windows) { // haz difuso desde cada luneto hacia la nave
    const sp = new T.SpotLight(0xfff3e2, 0, 12, 0.9, 1, 1.6);
    sp.position.set(w.side * (a + 0.3), w.sill + w.h / 2, w.z);
    sp.target.position.set(-w.side * 2, 0.6, w.z);
    sp.name = "Luz_luneto_z" + w.z; group.add(sp, sp.target); lights.natural.push([sp, 26]);
  }

  let mode = "dia", sec = false;
  function apply() {
    const day = mode === "dia";
    // En sección (sin cubierta, vista de gestión) el sol entra desde arriba; los haces de los lunetos se apagan.
    for (const [l, v] of lights.natural) l.intensity = day && (!sec || l === sun) ? v : 0;
    for (const [l, v] of lights.artificial) l.intensity = v * (day ? 1 : 1.25);
    for (const [l, v] of lights.candles) l.intensity = v;
    hemi.intensity = day ? (sec ? 0.45 : 0.55) : 0.04;
    const bulb = lib.get("bulb"), glass = lib.get("glass");
    bulb.emissiveIntensity = day ? 1.6 : 2.4;
    glass.emissiveIntensity = day ? 0.9 : 0.02;
    glass.color.set(day ? 0xdfe8ea : 0x1d2733);
  }
  apply();
  return {
    group, lights, sun, hemi,
    set(m) { mode = m; apply(); },
    setCutaway(s) { sec = s; apply(); },
    get mode() { return mode; },
  };
}
