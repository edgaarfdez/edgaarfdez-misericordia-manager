// Texturas procedimentales (Canvas 2D). Todas se generan en tiempo de ejecución:
// no hay fotografías ni recursos de terceros. Solo en navegador; en Node se omiten.
import * as T from "three";
import { rng } from "./kit.js";

const hasCanvas = () => typeof document !== "undefined" || typeof OffscreenCanvas !== "undefined";
export const texturesAvailable = hasCanvas;

function cv(w, h = w) {
  let c;
  if (typeof document !== "undefined") { c = document.createElement("canvas"); c.width = w; c.height = h; }
  else c = new OffscreenCanvas(w, h);
  return [c, c.getContext("2d", { willReadFrequently: true })];
}

function tex(c, srgb = true, repeat = true) {
  const t = new T.CanvasTexture(c);
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
  t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

// Ruido de valor tileable por octavas.
function noiseField(n, cells, seed) {
  const r = rng(seed), grid = Array.from({ length: cells * cells }, () => r());
  const out = new Float32Array(n * n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const fx = (x / n) * cells, fy = (y / n) * cells;
      const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const g = (i, j) => grid[((j % cells) * cells + (i % cells))];
      const a = g(x0, y0), b = g(x0 + 1, y0), c = g(x0, y0 + 1), d = g(x0 + 1, y0 + 1);
      out[y * n + x] = a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
    }
  return out;
}
function fbm(n, seed, octaves = [[4, 0.5], [8, 0.25], [16, 0.15], [32, 0.1]]) {
  const out = new Float32Array(n * n);
  octaves.forEach(([cells, amp], k) => {
    const f = noiseField(n, cells, seed + k * 101);
    for (let i = 0; i < out.length; i++) out[i] += f[i] * amp;
  });
  return out;
}

// Altura (canvas en escala de grises) -> mapa de normales tangente.
function normalFrom(hc, strength = 2) {
  const n = hc.width, ctx = hc.getContext("2d", { willReadFrequently: true });
  const src = ctx.getImageData(0, 0, n, hc.height).data, H = hc.height;
  const [c, o] = cv(n, H), img = o.createImageData(n, H), d = img.data;
  const h = (x, y) => src[(((y + H) % H) * n + ((x + n) % n)) * 4] / 255;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < n; x++) {
      const dx = (h(x + 1, y) - h(x - 1, y)) * strength, dy = (h(x, y + 1) - h(x, y - 1)) * strength;
      const l = Math.hypot(dx, dy, 1), i = (y * n + x) * 4;
      d[i] = (-dx / l * 0.5 + 0.5) * 255; d[i + 1] = (dy / l * 0.5 + 0.5) * 255; d[i + 2] = (1 / l * 0.5 + 0.5) * 255; d[i + 3] = 255;
    }
  o.putImageData(img, 0, 0);
  return tex(c, false);
}
function grain(ctx, n, seed, amount, dark = [0, 0, 0], light = [255, 255, 255], density = 0.08) {
  const r = rng(seed), img = ctx.getImageData(0, 0, n, n), d = img.data;
  for (let i = 0; i < n * n; i++) {
    const k = (r() - 0.5) * amount;
    d[i * 4] += k; d[i * 4 + 1] += k; d[i * 4 + 2] += k;
    if (r() < density * 0.15) { const c = r() < 0.6 ? dark : light, a = 0.35 + r() * 0.4;
      for (let j = 0; j < 3; j++) d[i * 4 + j] = d[i * 4 + j] * (1 - a) + c[j] * a; }
  }
  ctx.putImageData(img, 0, 0);
}
const rgb = (c) => `rgb(${c.map((v) => Math.max(0, Math.min(255, Math.round(v)))).join(",")})`;

// --- Generadores -----------------------------------------------------------

export function plaster(n = 512) { n = Math.min(n, 512);
  const [c, x] = cv(n), [hc, h] = cv(n);
  const f = fbm(n, 77, [[3, 0.6], [9, 0.25], [27, 0.15]]);
  const img = x.createImageData(n, n), hi = h.createImageData(n, n);
  for (let i = 0; i < n * n; i++) {
    const v = f[i];
    img.data.set([232 + v * 10, 227 + v * 9, 217 + v * 9, 255], i * 4);
    hi.data.set([110 + v * 60, 110 + v * 60, 110 + v * 60, 255], i * 4);
  }
  x.putImageData(img, 0, 0); h.putImageData(hi, 0, 0);
  grain(x, n, 5, 7, [190, 182, 170], [250, 248, 244], 0.05); grain(h, n, 6, 30);
  return { map: tex(c), normalMap: normalFrom(hc, 1.2) };
}

// Sillería de granito: hiladas de 0,30–0,45 m, piezas de 0,45–1,05 m. La textura cubre 2 m.
export function ashlar(n = 1024, seed = 11, base = [178, 165, 142], span = 2) { n = Math.min(n, 512);
  const r = rng(seed), [c, x] = cv(n), [hc, h] = cv(n), px = n / span;
  x.fillStyle = rgb(base.map((v) => v + 12)); x.fillRect(0, 0, n, n);
  h.fillStyle = "#202020"; h.fillRect(0, 0, n, n);
  let y = 0;
  const rows = [];
  while (y < n - 0.25 * px) { const hh = (0.3 + r() * 0.15) * px; rows.push([y, Math.min(hh, n - y)]); y += hh; }
  rows[rows.length - 1][1] = n - rows[rows.length - 1][0];
  for (const [ry, rh] of rows) {
    let xx = -r() * 0.6 * px;
    while (xx < n) {
      const w = (0.45 + r() * 0.6) * px, k = (r() - 0.5) * 16, warm = (r() - 0.5) * 5;
      const col = [base[0] + k + warm, base[1] + k, base[2] + k - warm];
      for (const off of [0, n]) {
        const X = xx - off;
        if (X + w < 0 || X > n) continue;
        const g = x.createLinearGradient(X, ry, X + w * 0.4, ry + rh);
        g.addColorStop(0, rgb(col.map((v) => v + 8))); g.addColorStop(1, rgb(col.map((v) => v - 8)));
        x.fillStyle = g; x.fillRect(X + 2, ry + 2, w - 4, rh - 4);
        const hg = h.createRadialGradient(X + w / 2, ry + rh / 2, 2, X + w / 2, ry + rh / 2, Math.max(w, rh) * 0.7);
        hg.addColorStop(0, "#bdbdbd"); hg.addColorStop(1, "#8a8a8a");
        h.fillStyle = hg; h.fillRect(X + 2, ry + 2, w - 4, rh - 4);
      }
      xx += w;
    }
  }
  grain(x, n, seed + 1, 26, [70, 66, 60], [235, 230, 220], 0.9);
  grain(h, n, seed + 2, 40);
  return { map: tex(c), normalMap: normalFrom(hc, 3.2) };
}

export function graniteFine(n = 512, seed = 21, base = [176, 164, 143]) { n = Math.min(n, 512);
  const [c, x] = cv(n), [hc, h] = cv(n), f = fbm(n, seed);
  const img = x.createImageData(n, n), hi = h.createImageData(n, n);
  for (let i = 0; i < n * n; i++) {
    const v = (f[i] - 0.5) * 30;
    img.data.set([base[0] + v, base[1] + v, base[2] + v * 0.9, 255], i * 4);
    hi.data.set([128 + v * 2, 128 + v * 2, 128 + v * 2, 255], i * 4);
  }
  x.putImageData(img, 0, 0); h.putImageData(hi, 0, 0);
  grain(x, n, seed + 3, 22, [64, 60, 56], [238, 234, 226], 1);
  grain(h, n, seed + 4, 50);
  return { map: tex(c), normalMap: normalFrom(hc, 1.8) };
}

// Pavimento de grandes losas irregulares de granito. Cubre 6 × 6 m (repetición suave).
export function slabs(n = 2048, seed = 31, span = 6) { n = Math.min(n, 512);
  const r = rng(seed), [c, x] = cv(n), [hc, h] = cv(n), px = n / span;
  x.fillStyle = "#4b4842"; x.fillRect(0, 0, n, n);
  h.fillStyle = "#1a1a1a"; h.fillRect(0, 0, n, n);
  const pal = [[128, 130, 122], [118, 121, 114], [108, 111, 105], [122, 126, 120], [150, 143, 128], [146, 134, 124], [134, 132, 122], [114, 116, 110]];
  let y = 0;
  const jit = () => (r() - 0.5) * 0.08 * px;
  while (y < n) {
    const rh = Math.min((0.55 + r() * 0.75) * px, n - y);
    let xx = 0;
    while (xx < n) {
      const w = Math.min((0.5 + r() * 1.0) * px, n - xx);
      const col = pal[Math.floor(r() * pal.length)].map((v) => v + (r() - 0.5) * 8);
      const pts = [[xx + jit(), y + jit()], [xx + w + jit(), y + jit()], [xx + w + jit(), y + rh + jit()], [xx + jit(), y + rh + jit()]];
      const poly = (ctx) => { ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); };
      x.save(); poly(x); x.clip();
      x.fillStyle = rgb(col); x.fillRect(xx - 20, y - 20, w + 40, rh + 40);
      for (let k = 0; k < 7; k++) { // manchas y desgaste
        const cx = xx + r() * w, cy = y + r() * rh, rr = (0.08 + r() * 0.3) * px;
        const g = x.createRadialGradient(cx, cy, 1, cx, cy, rr);
        const tone = r() < 0.5 ? "rgba(60,58,50," : "rgba(225,215,195,";
        g.addColorStop(0, tone + (0.08 + r() * 0.14) + ")"); g.addColorStop(1, tone + "0)");
        x.fillStyle = g; x.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
      }
      if (r() < 0.5) { // vetas
        x.strokeStyle = `rgba(230,226,214,${0.15 + r() * 0.2})`; x.lineWidth = 1 + r() * 2;
        x.beginPath(); x.moveTo(xx + r() * w, y); x.bezierCurveTo(xx + r() * w, y + rh * 0.3, xx + r() * w, y + rh * 0.7, xx + r() * w, y + rh); x.stroke();
      }
      x.restore();
      h.save(); poly(h); h.clip(); h.fillStyle = `rgb(${150 + r() * 40 | 0},${150 + r() * 40 | 0},${150 + r() * 40 | 0})`; h.fillRect(xx - 20, y - 20, w + 40, rh + 40); h.restore();
      h.strokeStyle = "#202020"; h.lineWidth = 0.018 * px; poly(h); h.stroke();
      x.strokeStyle = "rgba(55,52,46,.85)"; x.lineWidth = 0.014 * px; poly(x); x.stroke();
      xx += w;
    }
    y += rh;
  }
  grain(x, n, seed + 5, 20, [50, 50, 46], [230, 226, 216], 0.6);
  grain(h, n, seed + 6, 26);
  // rugosidad: juntas más rugosas, superficie pulida por el uso
  const [rc, ro] = cv(n / 2); ro.drawImage(hc, 0, 0, n / 2, n / 2);
  const ri = ro.getImageData(0, 0, n / 2, n / 2);
  for (let i = 0; i < ri.data.length; i += 4) { const v = ri.data[i]; const rr = v < 60 ? 245 : 150 + (180 - v) * 0.4; ri.data[i] = ri.data[i + 1] = ri.data[i + 2] = rr; }
  ro.putImageData(ri, 0, 0);
  return { map: tex(c), normalMap: normalFrom(hc, 2.6), roughnessMap: tex(rc, false) };
}

export function wood(n = 512, seed = 41, base = [92, 42, 30], stripe = 0.18) { n = Math.min(n, 512);
  const [c, x] = cv(n), f = fbm(n, seed, [[2, 0.5], [6, 0.3], [24, 0.2]]);
  const img = x.createImageData(n, n);
  for (let yy = 0; yy < n; yy++)
    for (let xx = 0; xx < n; xx++) {
      const i = yy * n + xx;
      const ring = Math.sin((yy / n) * 60 + f[i] * 9) * 0.5 + 0.5;
      const v = (ring - 0.5) * base[0] * stripe + (f[i] - 0.5) * 14;
      img.data.set([base[0] + v, base[1] + v * 0.55, base[2] + v * 0.45, 255], i * 4);
    }
  x.putImageData(img, 0, 0);
  grain(x, n, seed + 1, 6, [0, 0, 0], [255, 255, 255], 0); // sin motas claras
  return { map: tex(c) };
}

export function jaspe(n = 512, seed = 51) { n = Math.min(n, 512); // fuste jaspeado rojizo (pintura de imitación)
  const [c, x] = cv(n), f = fbm(n, seed, [[3, 0.5], [7, 0.3], [19, 0.2]]);
  const img = x.createImageData(n, n);
  for (let i = 0; i < n * n; i++) {
    const vein = Math.abs(Math.sin(f[i] * 18)) ;
    const k = vein < 0.12 ? 1 : 0;
    const base = [150 + f[i] * 40, 70 + f[i] * 30, 62 + f[i] * 26];
    img.data.set(k ? [222, 196, 184, 255] : [...base, 255], i * 4);
  }
  x.putImageData(img, 0, 0);
  return { map: tex(c) };
}

export function gilt(n = 256, seed = 61) { n = Math.min(n, 512); // variación de rugosidad para dorados
  const [c, x] = cv(n), f = fbm(n, seed, [[8, 0.6], [32, 0.4]]);
  const img = x.createImageData(n, n);
  for (let i = 0; i < n * n; i++) { const v = 95 + f[i] * 80; img.data.set([v, v, v, 255], i * 4); }
  x.putImageData(img, 0, 0);
  return { roughnessMap: tex(c, false) };
}

// Pintura de despiece de las bóvedas de la nave (blanco con bandas y figuras ocre-gris).
// UV: u en [0,1] a lo ancho de la nave (−X→+X), v en [0,1] a lo largo del tramo (altar→fachada).
// Diseño reconstruido a partir de las vistas cenitales de ambas panorámicas.
export function vaultPaint(kind, n = 1024, aspect = 0.66) { n = Math.min(n, 512);
  const [c, x] = cv(n), W = n, H = n;
  const ochre = "#a59478", line = "#8c7d66", white = "#f1ede4";
  x.fillStyle = white; x.fillRect(0, 0, W, H);
  const L = (pts, w = 0.035) => { x.lineWidth = w * W; x.strokeStyle = ochre; x.lineJoin = "miter"; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a * W, b * H) : x.moveTo(a * W, b * H))); x.stroke(); };
  const F = (pts, col = ochre) => { x.fillStyle = col; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a * W, b * H) : x.moveTo(a * W, b * H))); x.closePath(); x.fill(); };
  // banda perimetral (siguiendo arcos fajones y formeros)
  x.strokeStyle = ochre; x.lineWidth = 0.05 * W; x.strokeRect(0, 0, W, H);
  if (kind === "front") {
    // Tramo junto al presbiterio: aspa + cruz axial con trapecios y triángulos.
    L([[0, 0], [1, 1]], 0.04); L([[1, 0], [0, 1]], 0.04);
    L([[0.5, 0], [0.5, 1]], 0.032); L([[0, 0.5], [1, 0.5]], 0.032);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const cx = 0.5 + sx * 0.25, cy = 0.5 + sy * 0.25;
      // trapecio hacia el eje longitudinal y triángulo hacia el muro
      F([[0.5 + sx * 0.07, cy - 0.12], [0.5 + sx * 0.07, cy + 0.12], [cx + sx * 0.02, cy + sy * 0.02 + 0.07 * sy], [cx - sx * 0.05, cy - 0.12 * sy]].map(([a, b]) => [a, b]));
      F([[cx + sx * 0.08, 0.5 + sy * 0.06], [0.5 + sx * 0.44, 0.5 + sy * 0.06], [0.5 + sx * 0.44, 0.5 + sy * 0.2]]);
      F([[cx - 0.06, 0.5 + sy * 0.42], [cx + 0.1, 0.5 + sy * 0.42], [cx + 0.02 * sx, 0.5 + sy * 0.32]], line);
    }
    // medallón central con anillo (el monograma no se reproduce: pendiente de lectura)
    x.fillStyle = white; x.beginPath(); x.ellipse(W / 2, H / 2, 0.11 * W, 0.075 * H, 0, 0, 7); x.fill();
    x.lineWidth = 0.016 * W; x.strokeStyle = ochre; x.stroke();
    x.lineWidth = 0.006 * W; x.beginPath(); x.ellipse(W / 2, H / 2, 0.075 * W, 0.045 * H, 0, 0, 7); x.stroke();
  } else {
    // Tramo del coro: bandas curvas concéntricas, estrellas de cuatro puntas y rosetas.
    L([[0.5, 0], [0.5, 1]], 0.03); L([[0, 0.5], [1, 0.5]], 0.03);
    x.lineWidth = 0.03 * W; x.strokeStyle = ochre;
    x.beginPath(); x.ellipse(W / 2, H / 2, 0.36 * W, 0.36 * H, 0, 0, 7); x.stroke();
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const cx = (0.5 + sx * 0.25) * W, cy = (0.5 + sy * 0.25) * H, s = 0.085 * W;
      x.fillStyle = ochre; x.beginPath(); x.moveTo(cx - s, cy - s * 0.6); x.lineTo(cx + s, cy - s * 0.6); x.lineTo(cx + s * 0.6, cy + s * 0.8); x.lineTo(cx - s * 0.6, cy + s * 0.8); x.closePath(); x.fill();
      x.fillStyle = white; x.beginPath();
      for (let k = 0; k < 8; k++) { const q = (k * Math.PI) / 4, rr = k % 2 ? s * 0.18 : s * 0.5; x.lineTo(cx + Math.cos(q) * rr, cy + 0.1 * s + Math.sin(q) * rr); }
      x.closePath(); x.fill();
      F([[0.5 + sx * 0.06, 0.5 + sy * 0.42], [0.5 + sx * 0.2, 0.5 + sy * 0.46], [0.5 + sx * 0.06, 0.5 + sy * 0.47]], line);
    }
    for (const [a, b] of [[0.18, 0.5], [0.82, 0.5]]) { // rosetas
      x.strokeStyle = line; x.lineWidth = 0.006 * W; x.beginPath(); x.arc(a * W, b * H, 0.035 * W, 0, 7); x.stroke();
      for (let k = 0; k < 8; k++) { const q = (k * Math.PI) / 4; x.beginPath(); x.moveTo(a * W, b * H); x.lineTo(a * W + Math.cos(q) * 0.035 * W, b * H + Math.sin(q) * 0.035 * W); x.stroke(); }
    }
    x.fillStyle = white; x.beginPath(); x.ellipse(W / 2, H / 2, 0.08 * W, 0.06 * H, 0, 0, 7); x.fill();
    x.lineWidth = 0.014 * W; x.strokeStyle = ochre; x.stroke();
  }
  grain(x, n, kind === "front" ? 71 : 72, 6);
  const t = tex(c, true, false);
  return { map: t };
}

// Plafón circular pintado de la bóveda del presbiterio. Se reproduce su estructura
// (anillo epigráfico, ocho nervios verde agua, medallón central) pero NO las ocho escenas,
// que se sustituyen por campos cromáticos neutros hasta disponer de fotografías con derechos.
export function plafond(n = 1024) { n = Math.min(n, 512);
  const [c, x] = cv(n), C = n / 2, r = rng(81);
  x.fillStyle = "#6f675a"; x.fillRect(0, 0, n, n);
  const R = C * 0.98;
  x.fillStyle = "#e2d6bb"; x.beginPath(); x.arc(C, C, R, 0, 7); x.fill(); // anillo epigráfico
  x.strokeStyle = "#5a4a36"; x.lineWidth = 3; x.beginPath(); x.arc(C, C, R - 2, 0, 7); x.stroke();
  x.beginPath(); x.arc(C, C, R * 0.89, 0, 7); x.stroke();
  // texto epigráfico: solo ritmo de trazos neutros (inscripción latina no transcrita)
  x.strokeStyle = "rgba(70,55,40,.55)"; x.lineWidth = 2;
  for (let k = 0; k < 220; k++) { const q = (k / 220) * Math.PI * 2, r0 = R * 0.915, r1 = R * 0.965;
    if (k % 9 === 0) continue; x.beginPath(); x.moveTo(C + Math.cos(q) * r0, C + Math.sin(q) * r0); x.lineTo(C + Math.cos(q + 0.004) * r1, C + Math.sin(q + 0.004) * r1); x.stroke(); }
  x.fillStyle = "#a9cbb6"; x.beginPath(); x.arc(C, C, R * 0.88, 0, 7); x.fill(); // marco verde agua
  for (let k = 0; k < 8; k++) { // ocho paneles
    const a0 = (k / 8) * Math.PI * 2 + 0.06, a1 = ((k + 1) / 8) * Math.PI * 2 - 0.06;
    const g = x.createRadialGradient(C, C, R * 0.3, C, C, R * 0.82);
    const tone = [[58, 52, 44], [66, 58, 46], [52, 50, 46], [70, 62, 50]][k % 4];
    g.addColorStop(0, rgb(tone.map((v) => v + 18))); g.addColorStop(1, rgb(tone));
    x.fillStyle = g; x.beginPath(); x.arc(C, C, R * 0.83, a0, a1); x.arc(C, C, R * 0.33, a1, a0, true); x.closePath(); x.fill();
    for (let j = 0; j < 5; j++) { // masas de luz difusas, sin figuración
      const q = a0 + (a1 - a0) * r(), rr = R * (0.45 + r() * 0.32), s = R * (0.04 + r() * 0.06);
      const gg = x.createRadialGradient(C + Math.cos(q) * rr, C + Math.sin(q) * rr, 1, C + Math.cos(q) * rr, C + Math.sin(q) * rr, s);
      gg.addColorStop(0, "rgba(205,190,160,.35)"); gg.addColorStop(1, "rgba(205,190,160,0)");
      x.fillStyle = gg; x.fillRect(0, 0, n, n);
    }
  }
  x.fillStyle = "#a9cbb6"; x.beginPath(); x.arc(C, C, R * 0.33, 0, 7); x.fill();
  x.strokeStyle = "#7fa58f"; x.lineWidth = 6;
  for (const rr of [0.33, 0.25, 0.14]) { x.beginPath(); x.arc(C, C, R * rr, 0, 7); x.stroke(); }
  x.fillStyle = "#cdbfa5"; x.beginPath(); x.arc(C, C, R * 0.14, 0, 7); x.fill();
  x.fillStyle = "#9b3a2c"; x.beginPath(); x.arc(C, C, R * 0.05, 0, 7); x.fill();
  x.strokeStyle = "#5f8a73"; x.lineWidth = 3; // roleos del medallón
  for (let k = 0; k < 16; k++) { const q = (k / 16) * Math.PI * 2; x.beginPath(); x.arc(C + Math.cos(q) * R * 0.2, C + Math.sin(q) * R * 0.2, R * 0.025, 0, 5); x.stroke(); }
  grain(x, n, 82, 8);
  return { map: tex(c, true, false) };
}

// Lápida con inscripción: se marca la presencia del texto con trazos neutros (no legible).
export function plaque(lines = 8, n = 512, base = [204, 198, 186]) { n = Math.min(n, 512);
  const [c, x] = cv(n, Math.round(n * 0.72)), r = rng(lines * 13), H = c.height;
  x.fillStyle = rgb(base); x.fillRect(0, 0, n, H);
  grain(x, n, lines, 10);
  x.fillStyle = "rgba(70,62,52,.55)";
  for (let i = 0; i < lines; i++) {
    const y = H * (0.12 + (0.78 * i) / Math.max(1, lines - 1)), w = n * (0.7 + r() * 0.2);
    let xx = (n - w) / 2;
    while (xx < (n + w) / 2) { const ww = 6 + r() * 26; x.fillRect(xx, y - 5, ww, 10); xx += ww + 7 + r() * 6; }
  }
  return { map: tex(c, true, false) };
}

// Marcador de cuadro: composición cromática simplificada, NO una reproducción de la obra.
export function paintingPlaceholder(kind, n = 512) { n = Math.min(n, 512);
  const [c, x] = cv(Math.round(n / 2), n), W = c.width, H = c.height;
  if (kind === "misericordia") { // lienzo devocional moderno: fondo oscuro, rayos rojo y azul pálido
    x.fillStyle = "#2b2c35"; x.fillRect(0, 0, W, H);
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(255,240,215,.0)"); g.addColorStop(1, "rgba(255,240,215,.18)");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = "rgba(196,70,72,.75)"; x.beginPath(); x.moveTo(W * 0.48, H * 0.38); x.lineTo(W * 0.08, H * 0.92); x.lineTo(W * 0.45, H * 0.92); x.closePath(); x.fill();
    x.fillStyle = "rgba(205,222,240,.8)"; x.beginPath(); x.moveTo(W * 0.52, H * 0.38); x.lineTo(W * 0.92, H * 0.92); x.lineTo(W * 0.55, H * 0.92); x.closePath(); x.fill();
    x.fillStyle = "rgba(236,230,218,.85)"; x.fillRect(W * 0.38, H * 0.14, W * 0.24, H * 0.72);
    x.fillStyle = "#e9dfc6"; x.fillRect(W * 0.12, H * 0.93, W * 0.76, H * 0.045);
  } else { // óvalo devocional del presbiterio
    x.fillStyle = "#3a3229"; x.fillRect(0, 0, W, H);
    const g = x.createRadialGradient(W / 2, H * 0.45, 2, W / 2, H * 0.45, W * 0.6);
    g.addColorStop(0, "#d8c3a3"); g.addColorStop(0.5, "#8c6a52"); g.addColorStop(1, "#3a3229");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
  return { map: tex(c, true, false) };
}
