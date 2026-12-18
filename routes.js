import { transitable, pendiente } from './altimetria'
import * as T from "three";
import data from "./sector.json";
import { within } from "./district";
export function sectorManager(scene) {
  const active = new Map();
  function unload(id) {
    const g = active.get(id);
    if (!g) return false;
    scene.remove(g);
    const resources = new Set();
    g.traverse((o) => {
      if (o.geometry) resources.add(o.geometry);
      if (o.material) resources.add(o.material);
    });
    for (const r of resources) r.dispose();
    active.delete(id);
    return true;
  }
  function load(id, level = 1) {
    if (active.has(id)) return active.get(id);
    if (![2, 6].includes(id)) throw Error("Sector pendiente");
    const g = new T.Group();
    g.name = "sector-" + id;
    const pts = (
      id === 6
        ? data.road[336338160][1].slice().reverse()
        : [
            ...data.road[347190255][1].slice().reverse(),
            ...data.road[395907284][1].slice().reverse().slice(1, -1),
          ]
    ).map(([x, z]) => new T.Vector3(x, transitable(x, z).y + 0.18, z));   // 0.28.0: sobre la superficie transitable real
    if (!pts.every((p) => within(p.x, p.z))) throw Error("Fuera de zona");
    const curve = new T.CatmullRomCurve3(pts);
    g.userData.path = curve;
    const line = new T.Mesh(
      new T.TubeGeometry(curve, 24 + level * 16, 0.068, 4 + level * 2),
      new T.MeshBasicMaterial({ color: 0x42ebed }),
    );
    g.add(line);
    if (id === 6) {
      let probe = new T.Mesh(
        new T.BoxGeometry(1.2, 1.35, 2.4),
        new T.MeshStandardMaterial({ color: 0xd49734 }),
      );
      probe.castShadow = false;
      g.add(probe);
      g.userData.probe = probe;
    }
    scene.add(g);
    active.set(id, g);
    return g;
  }
  function step(f) {
    let g = active.get(6);
    if (!g) return false;
    let p = g.userData.path.getPointAt(f),
      dir = g.userData.path.getTangentAt(f);
    if (!within(p.x, p.z)) return false;
    g.userData.probe.position.copy(p);
    g.userData.probe.position.y = transitable(p.x, p.z).y + 0.75;
    // el cuerpo sigue vertical; solo se registra la pendiente del tramo (preparada para la fatiga de portadores)
    g.userData.probe.rotation.y = Math.atan2(dir.x, dir.z);
    g.userData.pendiente = pendiente(p.x, p.z).valor;
    return true;
  }
  return { load, unload, step, active };
}
