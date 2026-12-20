// Utilidades de construcción: piezas con nombre, fusión por material, UV proyectadas.
import * as T from "three";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

export const PI = Math.PI;

// Generador pseudoaleatorio determinista (mismo resultado en cada carga).
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

// Proyección UV en coordenadas de mundo según la normal dominante (metros / escala).
export function projectUV(g, scale = 1, mode = "box") {
  const p = g.attributes.position, n = g.attributes.normal;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    let u, v;
    const ax0 = Math.abs(n.getY(i));
    if (mode === "top" && ax0 > 0.5) { u = x; v = -z; }
    else {
      const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
      if (ay >= ax && ay >= az) { u = x; v = -z; }
      else if (ax >= az) { u = z * Math.sign(n.getX(i) || 1) * -1; v = y; }
      else { u = x * Math.sign(n.getZ(i) || 1); v = y; }
    }
    uv[i * 2] = u / scale; uv[i * 2 + 1] = v / scale;
  }
  g.setAttribute("uv", new T.BufferAttribute(uv, 2));
  return g;
}

// Una "pieza" es un objeto patrimonial o constructivo con identidad propia.
// Internamente acumula geometrías y las fusiona en una malla por material.
export class Part {
  constructor(lib, name, meta = {}) {
    this.lib = lib; this.name = name; this.meta = meta; this.items = new Map();
  }
  add(geo, mat, { pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1], uv = "box", uvScale } = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (!g.attributes.normal) g.computeVertexNormals();
    const m = new T.Matrix4().compose(
      new T.Vector3(...pos),
      new T.Quaternion().setFromEuler(new T.Euler(rot[0], rot[1], rot[2], "YXZ")),
      new T.Vector3(...scl),
    );
    g.applyMatrix4(m);
    const def = this.lib.def(mat);
    if (uv !== "keep") projectUV(g, uvScale ?? def.uvScale ?? 1, uv);
    else if (!g.attributes.uv) projectUV(g, 1);
    for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k);
    if (!this.items.has(mat)) this.items.set(mat, []);
    this.items.get(mat).push(g);
    return this;
  }
  box(w, h, d, mat, x, y, z, o = {}) { return this.add(new T.BoxGeometry(w, h, d), mat, { pos: [x, y, z], ...o }); }
  cyl(rt, rb, h, mat, x, y, z, seg = 16, o = {}) {
    return this.add(new T.CylinderGeometry(rt, rb, h, seg), mat, { pos: [x, y, z], ...o });
  }
  lathe(profile, mat, x, y, z, seg = 20, o = {}) {
    return this.add(new T.LatheGeometry(profile.map(([r, h]) => new T.Vector2(r, h)), seg), mat, { pos: [x, y, z], ...o });
  }
  sphere(r, mat, x, y, z, o = {}) { return this.add(new T.SphereGeometry(r, 12, 8), mat, { pos: [x, y, z], ...o }); }
  // Perfil 2D (moldura) extruido en línea recta a lo largo de X, centrado.
  molding(profile, len, mat, x, y, z, rotY = 0) {
    const s = new T.Shape();
    s.moveTo(0, 0);
    for (const [d, h] of profile) s.lineTo(d, h);
    s.lineTo(0, profile[profile.length - 1][1]);
    s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: len, bevelEnabled: false });
    g.translate(0, 0, -len / 2);
    g.rotateY(PI / 2); // perfil en el plano Z-Y, extrusión a lo largo de X; vuelo hacia -Z
    return this.add(g, mat, { pos: [x, y, z], rot: [0, rotY, 0] });
  }
  build() {
    const group = new T.Group();
    group.name = this.name;
    group.userData = { ...this.meta, id: this.meta.id ?? this.name };
    for (const [mat, list] of this.items) {
      const geo = mergeVertices(mergeGeometries(list, false), 1e-4); // indexada: menos memoria y GLB más ligero
      geo.computeBoundingSphere();
      const mesh = new T.Mesh(geo, this.lib.get(mat));
      mesh.name = this.name + "·" + mat;
      mesh.castShadow = mesh.receiveShadow = !this.meta.noShadow;
      if (this.lib.def(mat).noCast) mesh.castShadow = false;
      group.add(mesh);
    }
    return group;
  }
}

// Arco de dovelas o banda curva (sección rectangular) en un plano vertical.
// Curva elíptica: semiejes a (horizontal) y b (vertical), espesor radial t, profundidad d.
export function archBand(a, b, t, d, segs = 24, start = 0, end = PI) {
  const outer = [], inner = [];
  for (let i = 0; i <= segs; i++) {
    const q = start + ((end - start) * i) / segs;
    outer.push(new T.Vector2(Math.cos(q) * (a + t), Math.sin(q) * (b + t)));
    inner.push(new T.Vector2(Math.cos(q) * a, Math.sin(q) * b));
  }
  const s = new T.Shape([...outer, ...inner.reverse()]);
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 1 });
  g.translate(0, 0, -d / 2);
  return g;
}

// Muro con hueco de arco (tímpano): rectángulo w×h menos un arco de semiejes a,b desde y0.
export function wallWithArch(w, h, a, b, y0, d, segs = 28) {
  const s = new T.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(-a, 0); s.lineTo(-a, y0);
  for (let i = 0; i <= segs; i++) {
    const q = PI - (PI * i) / segs;
    s.lineTo(Math.cos(q) * a, y0 + Math.sin(q) * b);
  }
  s.lineTo(a, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  g.translate(0, 0, -d / 2);
  return g;
}

// Superficie paramétrica (rejilla) definida por f(u,v) -> [x,y,z]. Normales hacia "dentro".
export function surface(fn, nu, nv, flip = false) {
  const g = new T.BufferGeometry();
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv;
      pos.push(...fn(u, v)); uv.push(u, v);
    }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
      if (flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
    }
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
