// Biblioteca de materiales PBR (MeshStandardMaterial). Una instancia por clave, reutilizada
// por todas las piezas: minimiza cambios de estado y llamadas de dibujo.
import * as T from "three";
import * as TX from "./textures.js";

// Colores y parámetros físicos. Los colores proceden del muestreo de las panorámicas,
// corregidos a ojo por la dominante cálida de la iluminación artificial.
const DEFS = {
  plaster: { color: 0xffffff, roughness: 0.93, gen: () => TX.plaster(), uvScale: 2.5, fallback: 0xe9e4da },
  ashlar: { color: 0xffffff, roughness: 0.86, gen: () => TX.ashlar(), uvScale: 2, fallback: 0xb3a38a },
  ashlarDark: { color: 0xe2dccf, roughness: 0.88, gen: () => TX.ashlar(1024, 13, [150, 141, 124]), uvScale: 2, fallback: 0x988d7a },
  granite: { color: 0xffffff, roughness: 0.82, gen: () => TX.graniteFine(), uvScale: 1.4, fallback: 0xb0a189 },
  graniteWorn: { color: 0xe8e2d6, roughness: 0.84, gen: () => TX.graniteFine(512, 23, [168, 160, 146]), uvScale: 1.2, fallback: 0xa49a88 },
  floor: { color: 0xffffff, roughness: 0.78, gen: () => TX.slabs(), uvScale: 6, fallback: 0x8a8a80 },
  floorPresb: { color: 0xf2efe8, roughness: 0.8, gen: () => TX.slabs(1024, 37, 4), uvScale: 4, fallback: 0x8d8b82 },
  vaultFront: { color: 0xffffff, roughness: 0.92, gen: () => TX.vaultPaint("front"), uvScale: 1, fallback: 0xe4ded2, side: "double" },
  vaultRear: { color: 0xffffff, roughness: 0.92, gen: () => TX.vaultPaint("rear"), uvScale: 1, fallback: 0xe4ded2, side: "double" },
  plafond: { color: 0xffffff, roughness: 0.85, gen: () => TX.plafond(), uvScale: 1, fallback: 0x6e8a7a, side: "double" },
  vaultStone: { color: 0xf0ece4, roughness: 0.88, gen: () => TX.ashlar(1024, 17, [168, 158, 140], 2.4), uvScale: 2.4, fallback: 0xa89c86, side: "double" },
  // Madera de los bancos: caoba rojiza barnizada (brillo moderado visible en las fotos)
  pew: { color: 0xffffff, roughness: 0.42, gen: () => TX.wood(512, 41, [84, 34, 25], 0.22), uvScale: 1.2, fallback: 0x6a2a1e },
  woodDark: { color: 0xffffff, roughness: 0.55, gen: () => TX.wood(512, 43, [52, 36, 28], 0.3), uvScale: 1.5, fallback: 0x34251c },
  woodCarved: { color: 0xffffff, roughness: 0.5, gen: () => TX.wood(512, 47, [62, 42, 32], 0.25), uvScale: 0.8, fallback: 0x3c2a20 },
  doorPaint: { color: 0x2c312d, roughness: 0.62, fallback: 0x2c312d },
  iron: { color: 0x4a4944, roughness: 0.62, metalness: 0.55, fallback: 0x45443f }, // hierro gris envejecido (fotos), no negro
  ironLight: { color: 0x5c5a55, roughness: 0.5, metalness: 0.7, fallback: 0x5c5a55 }, // reja: brillo gris en los nudos
  gold: { color: 0xc49a4e, roughness: 0.38, metalness: 0.85, gen: () => TX.gilt(), fallback: 0xb48a42 },
  goldDull: { color: 0xa98447, roughness: 0.5, metalness: 0.7, fallback: 0x9c7a44 },
  jaspe: { color: 0xffffff, roughness: 0.35, gen: () => TX.jaspe(), uvScale: 0.6, fallback: 0x9a4a40 },
  polyWhite: { color: 0xece4d3, roughness: 0.55, fallback: 0xece4d3 },
  polyCream: { color: 0xcfc1a2, roughness: 0.6, fallback: 0xcfc1a2 },
  polyRed: { color: 0x8e2f2a, roughness: 0.55, fallback: 0x8e2f2a },
  polyBlue: { color: 0x7f9fb3, roughness: 0.65, fallback: 0x7f9fb3 },
  polyGreen: { color: 0x2f4a48, roughness: 0.65, fallback: 0x2f4a48 },
  cloud: { color: 0xd9dfe0, roughness: 0.7, fallback: 0xd9dfe0 },
  cloth: { color: 0xf2efe7, roughness: 0.95, fallback: 0xf2efe7 },
  lace: { color: 0xe8e3d6, roughness: 0.95, fallback: 0xe8e3d6 },
  proxy: { color: 0x9a948a, roughness: 0.9, fallback: 0x9a948a }, // volúmenes provisionales
  proxyDark: { color: 0x2e2a2c, roughness: 0.85, fallback: 0x2e2a2c },
  proxyRed: { color: 0x7d2a2a, roughness: 0.8, fallback: 0x7d2a2a },
  proxyBrown: { color: 0x6b4a3a, roughness: 0.8, fallback: 0x6b4a3a },
  proxySkin: { color: 0xb08a70, roughness: 0.75, fallback: 0xb08a70 },
  glass: { color: 0xdfe8ea, roughness: 0.1, metalness: 0, emissive: 0xfff6e6, emissiveIntensity: 0.9, fallback: 0xdfe8ea, noCast: true },
  candle: { color: 0xf3ead8, roughness: 0.7, fallback: 0xf3ead8 },
  candleRed: { color: 0xb3262a, roughness: 0.25, transparent: 0.82, fallback: 0xb3262a },
  flame: { color: 0xffd9a0, emissive: 0xffb45c, emissiveIntensity: 2.2, roughness: 1, fallback: 0xffd9a0, noCast: true },
  bulb: { color: 0xfff0d6, emissive: 0xffd9a0, emissiveIntensity: 1.6, roughness: 1, fallback: 0xfff0d6, noCast: true },
  speaker: { color: 0xe6e6e2, roughness: 0.5, fallback: 0xe6e6e2 },
  plaqueA: { color: 0xffffff, roughness: 0.6, gen: () => TX.plaque(8), uvScale: 1, fallback: 0xcbc5b8 },
  plaqueB: { color: 0xffffff, roughness: 0.6, gen: () => TX.plaque(10), uvScale: 1, fallback: 0xcbc5b8 },
  plaqueC: { color: 0xffffff, roughness: 0.6, gen: () => TX.plaque(9), uvScale: 1, fallback: 0xcbc5b8 },
  plaqueReja: { color: 0xffffff, roughness: 0.7, gen: () => TX.plaque(5, 512, [176, 172, 160]), uvScale: 1, fallback: 0xa9a598 },
  paintMercy: { color: 0xffffff, roughness: 0.7, gen: () => TX.paintingPlaceholder("misericordia"), uvScale: 1, fallback: 0x55505a },
  paintOval: { color: 0xffffff, roughness: 0.7, gen: () => TX.paintingPlaceholder("oval"), uvScale: 1, fallback: 0x6a5446 },
  section: { color: 0x7b7366, roughness: 0.95, fallback: 0x7b7366 }, // corte de sección (vista isométrica)
  undocumented: { color: 0x8f8c86, roughness: 1, fallback: 0x8f8c86 },
};

export class Library {
  constructor({ textures = TX.texturesAvailable(), envIntensity = 1 } = {}) {
    this.textures = textures; this.cache = new Map(); this.envIntensity = envIntensity;
  }
  def(key) {
    const d = DEFS[key];
    if (!d) throw new Error("Material desconocido: " + key);
    return d;
  }
  get(key) {
    if (this.cache.has(key)) return this.cache.get(key);
    const d = this.def(key);
    const m = new T.MeshStandardMaterial({
      color: this.textures ? d.color : d.fallback ?? d.color,
      roughness: d.roughness ?? 0.8,
      metalness: d.metalness ?? 0,
    });
    if (d.emissive) { m.emissive = new T.Color(d.emissive); m.emissiveIntensity = d.emissiveIntensity ?? 1; }
    if (d.transparent) { m.transparent = true; m.opacity = d.transparent; m.depthWrite = false; }
    if (d.side === "double") m.side = T.DoubleSide;
    if (this.textures && d.gen) {
      const t = d.gen();
      if (t.map) m.map = t.map;
      if (t.normalMap) { m.normalMap = t.normalMap; m.normalScale = new T.Vector2(0.8, 0.8); }
      if (t.roughnessMap) m.roughnessMap = t.roughnessMap;
    }
    m.name = key;
    m.userData.key = key;
    this.cache.set(key, m);
    return m;
  }
  all() { return [...this.cache.values()]; }
  dispose() {
    for (const m of this.cache.values()) {
      for (const k of ["map", "normalMap", "roughnessMap"]) m[k]?.dispose();
      m.dispose();
    }
    this.cache.clear();
  }
}
export const MATERIAL_KEYS = Object.keys(DEFS);
