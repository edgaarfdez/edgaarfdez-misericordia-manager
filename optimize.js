import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
export function batch(groups) {
  const common = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.83,
  });
  for (const g of Object.values(groups)) {
    const list = g.children.filter(
      (o) =>
        !o.isInstancedMesh &&
        o.material.isMeshStandardMaterial &&
        !o.material.map &&
        o.material.metalness === 0 &&
        !o.material.emissive.getHex() &&
        o.material.name !== "glass",
    );
    if (list.length < 2) continue;
    for (const o of list) {
      const geo = o.geometry,
        colors = new Uint8Array(geo.attributes.position.count * 3);
      const c = o.material.color.toArray().map((v) => Math.round(v * 255));
      for (let i = 0; i < colors.length; i += 3) colors.set(c, i);
      geo.setAttribute("color", new T.BufferAttribute(colors, 3, true));
    }
    const merged = mergeGeometries(list.map((o) => o.geometry));
    const obj = new T.Mesh(merged, common);
    obj.castShadow = obj.receiveShadow = true;
    g.add(obj);
    for (let o of list) {
      g.remove(o);
      o.geometry.dispose();
    }
  }
}
export function profiles(groups) {
  const originals = new Map(),
    origTextures = new Map(),
    variants = new Map(),
    maps = new Map();
  for (const group of Object.values(groups))
    for (const mesh of group.children) {
      let m = mesh.material;
      originals.set(mesh, m);
      if (!origTextures.has(m)) origTextures.set(m, [m.map, m.bumpMap]);
    }
  let last = -1;
  return (level) => {
    if (last === level) return;
    last = level;
    for (const [mesh, m] of originals) {
      const [tex, bump] = origTextures.get(m);
      if (
        level < 2 &&
        m.isMeshStandardMaterial &&
        m.name !== "glow" &&
        m.name !== "glass"
      ) {
        if (!variants.has(m))
          variants.set(
            m,
            new T.MeshLambertMaterial({
              color: m.color,
              vertexColors: m.vertexColors,
              side: m.side,
            }),
          );
        let alt = variants.get(m);
        if (tex) {
          let map = maps.get(tex),
            n = level ? 384 : 192;
          if (map?.image.width !== n) {
            map?.dispose();
            let c = document.createElement("canvas");
            c.width = c.height = n;
            c.getContext("2d").drawImage(tex.image, 0, 0, n, n);
            map = new T.CanvasTexture(c);
            map.colorSpace = tex.colorSpace;
            map.wrapS = map.wrapT = T.RepeatWrapping;
            maps.set(tex, map);
            tex.dispose();
            bump?.dispose();
          }
          alt.map = map;
        }
        mesh.material = alt;
      } else {
        mesh.material = m;
        // Mantener la escala de relieve definida para cada acabado en finishes().
        if (bump) m.bumpMap = bump;
      }
    }
    if (level >= 2) {
      for (const map of maps.values()) map.dispose();
      maps.clear();
    }
  };
}
