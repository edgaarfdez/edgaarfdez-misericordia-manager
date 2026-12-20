// Imaginería: VOLÚMENES PROVISIONALES (estado "pendiente").
// Ninguna de estas piezas es una reproducción escultórica. Cada imagen es un objeto propio,
// con su posición, altura aproximada, silueta (de pie / sentada) y colores dominantes de la
// policromía observada, para que pueda sustituirse por un escaneo fotogramétrico sin tocar el
// resto del modelo. Las advocaciones sólo se nombran cuando una fuente las identifica.
import * as T from "three";
import { Part, PI } from "./kit.js";
import { PRESB_ANCHORS } from "./presbiterio.js";
import { RET } from "./retablo.js";

const NOTE = " Volumen provisional abstracto (silueta, escala y colores dominantes); no es una reproducción de la talla. Pendiente de fotogrametría.";

// Figura de pie: perfil de túnica/manto en revolución + cabeza. h = altura total.
function standing(part, { x, y, z, h, ry = 0, mantle, dress, head = "proxySkin", toca, flare = 1 }) {
  const k = h / 1.6;
  const prof = [[0.001, 0], [0.26 * flare, 0], [0.25 * flare, 0.1], [0.2, 0.6], [0.17, 1.05], [0.19, 1.25], [0.12, 1.38], [0.06, 1.42], [0.001, 1.42]]
    .map(([r, hh]) => [r * k, hh * k]);
  part.lathe(prof, mantle, x, y, z, 18, { scl: [1, 1, 0.78], rot: [0, ry, 0] });
  if (dress) {
    const c = Math.cos(ry), s = Math.sin(ry), f = 0.12 * k;
    part.add(new T.CylinderGeometry(0.08 * k, 0.15 * k, 1.05 * k, 12, 1, false, -PI / 2, PI), dress,
      { pos: [x + s * f, y + 0.55 * k, z + c * f], rot: [0, ry, 0] });
  }
  if (toca) part.sphere(0.12 * k, toca, x, y + 1.43 * k, z, { scl: [1, 1.15, 1] });
  part.sphere(0.1 * k, head, x + Math.sin(ry) * 0.03 * k, y + 1.48 * k, z + Math.cos(ry) * 0.03 * k, { scl: [0.85, 1.1, 0.9] });
}

// Figura sentada (Ecce-Homo en actitud pensativa, apoyado sobre la rodilla).
function seated(part, { x, y, z, h, ry, mantle, body = "proxySkin" }) {
  const k = h / 1.1, c = Math.cos(ry), s = Math.sin(ry);
  const P = (lx, ly, lz) => [x + lx * c + lz * s, y + ly * k, z - lx * s + lz * c];
  part.add(new T.BoxGeometry(0.42 * k, 0.38 * k, 0.4 * k), "proxyBrown", { pos: P(0, 0.19, -0.05 * k), rot: [0, ry, 0] }); // roca/asiento
  part.add(new T.CylinderGeometry(0.15 * k, 0.2 * k, 0.55 * k, 12), mantle, { pos: P(0, 0.62, -0.06 * k), rot: [0.1, ry, 0] }); // torso con manto
  part.add(new T.CylinderGeometry(0.09 * k, 0.1 * k, 0.12 * k, 10), body, { pos: P(0, 0.93, -0.04 * k), rot: [0, ry, 0] });
  for (const e of [-1, 1]) {
    part.add(new T.BoxGeometry(0.14 * k, 0.12 * k, 0.42 * k), mantle, { pos: P(e * 0.1 * k, 0.42, 0.2 * k), rot: [0, ry, 0] }); // muslos
    part.add(new T.CylinderGeometry(0.05 * k, 0.045 * k, 0.4 * k, 8), body, { pos: P(e * 0.1 * k, 0.2, 0.4 * k), rot: [0, ry, 0] }); // piernas
    part.add(new T.CylinderGeometry(0.04 * k, 0.04 * k, 0.34 * k, 8), body, { pos: P(e * 0.13 * k, 0.6, 0.18 * k), rot: [1.1, ry, 0] }); // antebrazos sobre la rodilla
  }
  part.sphere(0.11 * k, body, ...P(0, 1.02, 0.02 * k), { scl: [0.85, 1.1, 0.9] });
  part.sphere(0.115 * k, "proxyDark", ...P(0, 1.05, -0.03 * k), { scl: [0.9, 1.05, 0.85] }); // cabello y barba
}

export function buildImagineria(lib, meta) {
  const g = new T.Group();
  const mk = (name, id, note) => new Part(lib, name, meta({ id, cat: "Imaginería", st: "P", note: note + NOTE }));
  const add = (p) => g.add(p.build());

  // Santísimo Ecce-Homo de la Misericordia (fuente: web oficial de la cofradía: talla anónima del s. XVII)
  {
    const p = mk("Imagen_Ecce_Homo", "img-eccehomo", "Figura de Cristo sentado, con manto pardo rojizo, en el arcosolio derecho. Identificación probable con el Santísimo Ecce-Homo de la Misericordia (talla anónima del siglo XVII según la web de la cofradía) por su iconografía y su lugar preferente; pendiente de confirmación por la cofradía.");
    const [x, y, z] = PRESB_ANCHORS.eccehomo;
    seated(p, { x, y, z, h: 1.1, ry: -PI / 2, mantle: "proxyBrown" });
    add(p);
  }
  // Nuestra Señora de la Clemencia (Dolorosa) — incorporada en 2010 según la cofradía
  {
    const p = mk("Imagen_Clemencia", "img-clemencia", "Dolorosa con manto oscuro de galón claro, saya roja y toca blanca, a la derecha del retablo. Identificación probable con Nuestra Señora de la Clemencia (titular desde 2010 según la cofradía); pendiente de confirmación.");
    const [x, y, z] = PRESB_ANCHORS.dolorosa;
    standing(p, { x, y, z, h: 1.55, ry: -0.35, mantle: "proxyDark", dress: "proxyRed", toca: "polyWhite", flare: 1.25 });
    add(p);
  }
  // Imagen del arcosolio izquierdo (sin identificar)
  {
    const p = mk("Imagen_arcosolio_izquierdo", "img-arcosolio-izq", "Imagen de santo con hábito oscuro sobre ménsula dorada en el arcosolio izquierdo. Advocación no identificada en las fuentes consultadas.");
    const [x, y, z] = PRESB_ANCHORS.santoIzq;
    standing(p, { x, y, z, h: 1.1, ry: PI / 2, mantle: "proxyDark" });
    add(p);
  }
  // Retablo: imagen titular de la hornacina
  {
    const p = mk("Imagen_titular_retablo", "img-titular", "Imagen mariana de túnica blanca sobre trono de nubes con querubines en la hornacina central. Advocación no confirmada en las fuentes consultadas.");
    const [x, y, z] = [0, RET.y0 + RET.sotabanco + RET.banco + 0.05, RET.zBack + 0.3];
    for (let i = 0; i < 9; i++) {
      const q = (i / 9) * PI;
      p.add(new T.SphereGeometry(0.11, 10, 7), "cloud", { pos: [x + Math.cos(q) * 0.3, y + 0.1 + Math.sin(i * 1.7) * 0.05, z + Math.sin(q) * 0.08], scl: [1.3, 0.8, 0.8] });
      if (i % 2 === 0) p.sphere(0.05, "proxySkin", x + Math.cos(q) * 0.28, y + 0.2, z + 0.12);
    }
    standing(p, { x, y: y + 0.18, z, h: 1.15, mantle: "polyWhite", dress: "polyCream", flare: 1.1 });
    add(p);
  }
  // Retablo: cuatro imágenes de las calles laterales
  {
    const cx = (RET.colX[0] + RET.colX[1]) / 2, y1 = RET.y0 + RET.sotabanco + RET.banco + 0.21, z = RET.zBack + RET.depth - 0.02;
    const figs = [
      ["Imagen_retablo_izq_baja", "img-ret-ib", -cx, y1, "polyBlue", "polyCream", "Imagen de la calle izquierda, nivel inferior (policromía azul y dorada)."],
      ["Imagen_retablo_izq_alta", "img-ret-ia", -cx, y1 + 1.07, "polyCream", "polyBlue", "Imagen de la calle izquierda, nivel superior."],
      ["Imagen_retablo_der_baja", "img-ret-db", cx, y1, "polyCream", "goldDull", "Imagen de la calle derecha, nivel inferior (figura con palma)."],
      ["Imagen_retablo_der_alta", "img-ret-da", cx, y1 + 1.07, "polyCream", "polyGreen", "Imagen de la calle derecha, nivel superior."],
    ];
    for (const [name, id, x, y, m, d, note] of figs) {
      const p = mk(name, id, note + " Advocación no identificada.");
      standing(p, { x, y, z, h: 0.62, mantle: m, dress: d });
      add(p);
    }
  }
  return { Imagineria: g };
}
