import {trasera} from './claustro'
import {patio} from "./patio";
import {enclosure} from "./recinto";
import { elements } from "./architecture";
import { batch } from "./optimize";
import { finishes } from "./materials";
import { district } from "./district";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import plan from "./planta.json";
export function build(scene) {
  let seed = 812,
    rand = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const groups = {},
    mats = {},
    batches = new Map(),
    pi = Math.PI;
  let layer = "town";
  function surface(key, colors, cols, rows, grout, noise = 24) {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const ctx = c.getContext("2d"),
      h = 512 / rows;
    ctx.fillStyle = grout;
    ctx.fillRect(0, 0, 512, 512);
    for (let j = 0; j < rows; j++) {
      let w = 512 / cols;
      for (let i = -1; i < cols; i++) {
        let x = w * (i + (j % 2) * 0.5),
          y = j * h;
        ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
        ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
        ctx.fillStyle = "#ffffff35";
        ctx.fillRect(x + 1, y + 1, w - 2, 2);
        ctx.fillStyle = "#130b0540";
        ctx.fillRect(x + 1, y + h - 3, w - 2, 2);
      }
    }
    const pixels = ctx.getImageData(0, 0, 512, 512);
    for (let i = 0; i < pixels.data.length; i += 4) {
      let n = (rand() - 0.5) * noise;
      for (let j = 0; j < 3; j++) pixels.data[i + j] += n;
    }
    ctx.putImageData(pixels, 0, 0);
    let map = new T.CanvasTexture(c);
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    mats[key] = new T.MeshStandardMaterial({ map, roughness: 0.93 });
  }
  finishes(mats, rand);
  surface("road", ["#666770"], 1, 1, "#686870", 48);
  surface("grass", ["#759152"], 1, 1, "#759152", 65);
  let dark = 0x23252c,
    iron = 0x25282b,
    trim = 0xb29672,
    gold = 0xd4a048,
    wood = 0x744126,
    white = 0xfff9f1;
  function put(g, c, x, y, z, rz = 0, ry = 0, rx = 0) {
    let id = layer + ":" + c;
    if (!batches.has(id)) batches.set(id, { layer, c, items: [] });
    if (g.index) g = g.toNonIndexed();
    if (mats[c]?.map) {
      let pos = g.attributes.position,
        uv = g.attributes.uv,
        n = g.attributes.normal;
      for (let i = 0; i < pos.count; i++) {
        let X = Math.abs(n.getX(i)),
          Y = Math.abs(n.getY(i));
        uv.setXY(
          i,
          (X > 0.7 ? pos.getZ(i) : pos.getX(i)) / 5,
          (Y > 0.7 ? pos.getZ(i) : pos.getY(i)) / 5,
        );
      }
    }
    g.rotateX(rx);
    g.rotateZ(rz);
    g.rotateY(ry);
    g.translate(x, y, z);
    batches.get(id).items.push(g);
  }
  const box = (x, y, z, w, h, d, c, rz = 0, ry = 0) =>
    put(new T.BoxGeometry(w, h, d), c, x, y, z, rz, ry);
  const col = (x, y, z, r, h, c, r2 = r, n = 12) =>
    put(new T.CylinderGeometry(r2, r, h, n), c, x, y, z);
  const ball = (x, y, z, r, c) =>
    put(new T.SphereGeometry(r, 12, 8), c, x, y, z);
  function tri(x, y, z, w, h, d, c) {
    let s = new T.Shape();
    s.moveTo(-w / 2, 0);
    s.lineTo(w / 2, 0);
    s.lineTo(0, h);
    s.closePath();
    put(
      new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }),
      c,
      x,
      y,
      z - d / 2,
    );
  }
  function arc(x, y, z, r, t, c, start = 0, len = pi) {
    put(new T.TorusGeometry(r, t, 8, 28, len), c, x, y, z, start);
  }
  function roof(x, y, z, w, d, h) {
    let q = Math.atan2(h, w / 2);
    for (let s of [-1, 1])
      box(
        x + (s * w) / 4,
        y + h / 2,
        z,
        Math.hypot(w / 2, h) + 0.22,
        0.16,
        d + 0.28,
        "roof",
        -s * q,
      );
    box(x, y + h, z, 0.23, 0.22, d + 0.32, 0x64636a);
  }
  function windowAt(x, y, z, w, h) {
    box(x, y, z, w + 0.32, h + 0.36, 0.18, trim);
    box(x, y, z + 0.09, w, h, 0.12, wood);
    box(x, y, z + 0.16, w - 0.14, h - 0.14, 0.035, 0x2d3940);
    for (let i = -1; i <= 1; i++)
      box(x + i * w * 0.22, y, z + 0.2, 0.044, h, 0.05, wood);
    for (let i = -1; i <= 1; i++)
      box(x, y + i * h * 0.24, z + 0.2, w, 0.05, 0.05, wood);
    box(x, y - h / 2 - 0.14, z + 0.06, w + 0.46, 0.14, 0.37, trim);
  }
  function street(pts, w, y, material) {
    let left = [],
      right = [];
    for (let i = 0; i < pts.length; i++) {
      let [x, z] = pts[i],
        [x0, z0] = pts[Math.max(0, i - 1)],
        [x1, z1] = pts[Math.min(pts.length - 1, i + 1)];
      let a = Math.atan2(z1 - z0, x1 - x0);
      left.push(new T.Vector2(x - w * Math.sin(a), -z - w * Math.cos(a)));
      right.push(new T.Vector2(x + w * Math.sin(a), -z + w * Math.cos(a)));
    }
    let geo = new T.ShapeGeometry(new T.Shape([...left, ...right.reverse()]));
    geo.rotateX(-pi / 2);
    put(geo, material, 0, y, 0);
  }
  const parts = elements({ box, col, windowAt });
  district({ box, put, col, ball, street, mats, layer: (k) => (layer = k) });
  box(-3, -0.011, 12.8, 20, 0.064, 5.9, "walk");
  for (let i = 0; i < 19; i++)
    box(-11 + i, 0.052, 13.21, 0.984, 0.16, 0.28, "stone");
  const apron = new T.Shape(
    [
      [-13, 9.6],
      [-10, 9.6],
      [-10, 12.95],
      [7.1, 12.95],
      [10.23, 9.4],
      [14.5, 9.4],
      [13.2, 11.38],
      [5.3, 15.46],
      [-13, 18.3],
    ].map(([x, z]) => new T.Vector2(x, -z)),
  );
  put(new T.ShapeGeometry(apron).rotateX(-pi / 2), "walk", 0, -0.021, 0);
  for (let x = -10; x <= 5; x += 1.17)
    box(
      x,
      0.038,
      15.16 - (x + 2) * 0.215,
      1.12,
      0.018,
      0.118,
      0xf0eee4,
      0,
      0.212,
    );
  for (let x of [-11.2, 6.85]) box(x, 0.143, 12.68, 0.7, 0.027, 0.29, iron);
  for (let i = 0; i < 9; i++)
    for (let x of [-11.2, 6.85])
      box(x + i * 0.067 - 0.27, 0.16, 12.68, 0.021, 0.01, 0.218, 0x716955);

  box(-2, 0.04, 11.31, 18, 0.18, 3.8, "walk");
  for (let x = -10; x < 8; x += 1.85) {
    col(x, 0.5, 12.95, 0.072, 0.76, iron, 0.05);
    ball(x, 0.9, 12.95, 0.093, iron);
    col(x, 0.2, 12.95, 0.117, 0.17, iron);
  }
  layer="Sacristia";
  patio({box,col,put,T,white,iron,wood,trim})
  roof(7.37,6.03,-.73,6.38,14.68,1.35)
  hip(7.37,6.04,6.45,6.38,6.38,1.35)
  box(7.35, 5.94, 9.43, 6.2, 0.18, 0.35, trim);
  windowAt(6.7, 4.52, 9.45, 1.32, 1.45);
  windowAt(6.7, 1.99, 9.45, 0.98, 0.62);
  box(6.7, 3.03, 9.46, 1.57, 0.96, 0.16, "stone");
  layer="Casa_Hermandad_y_ensayo";
  box(0.9, 3, -12.58, 10.5, 6.15, 5.98, white);
  hip(0.9, 6.05, -12.58, 10.6, 6.19, 1.5);
  trasera({T,box,put,white,wood,trim})
  box(7.94,3,-11.92,4.1,6.14,7.53,white)
  hip(14.98,6.08,-11.85,19.24,8.15,1.59)
  box(24,3.04,-20,1.24,6.22,8.42,white)
  box(26.63,1.51,-20.82,4.24,3.21,6.77,white)
  hip(26.63,3.09,-20.82,4.51,7.02,.85)

  layer="Cierre_Misericordia"
  enclosure({box,ball,col,iron,trim,white})
  layer="town"
  for (let x of [-9.85, -4.73]) {
    box(x, 1.33, 9.44, 0.47, 2.72, 0.47, "stone");
    box(x, 2.72, 9.44, 0.59, 0.19, 0.59, trim);
    ball(x, 3, 9.44, 0.2, trim);
  }
  for (let x of [-7.3]) {
    for (let i = -13; i <= 13; i++) {
      let h = 2.15 + 0.45 * Math.cos(i * 0.117);
      box(x + i * 0.17, h / 2, 9.45, 0.036, h, 0.04, iron);
    }
    for (let y of [0.37, 1.86]) box(x, y, 9.45, 4.5, 0.07, 0.07, iron);
  }
  for (let x of [-11, 7.85]) {
    col(x, 2.22, 11.35, 0.09, 4.3, iron, 0.052);
    col(x, 0.53, 11.35, 0.18, 0.93, iron, 0.12);
    col(x, 4.53, 11.35, 0.19, 0.59, "glow", 0.31, 4);
    col(x, 4.98, 11.35, 0.46, 0.36, iron, 0, 4);
    ball(x, 5.21, 11.35, 0.08, iron);
  }
  layer="town";
  for (let i = 0; i < 48; i++) {
    let x = -5.6,
      z = rand() * 16 - 8;
    put(
      new T.DodecahedronGeometry(0.38 + rand() * 0.26),
      i % 3 ? 0x557139 : 0x718430,
      x + rand() * 0.88,
      0.29,
      z,
    );
  }
  layer = "base";
  function lathe(x, y, z, profile, m, n = 24) {
    put(
      new T.LatheGeometry(
        profile.map(([r, h]) => new T.Vector2(r, h)),
        n,
      ),
      m,
      x,
      y,
      z,
    );
  }
  function band(x, y, z, r, thickness, d, start, end, c) {
    const f = new T.Shape();
    f.absarc(0, 0, r, start, end, false);
    f.absarc(0, 0, r - thickness, end, start, true);
    f.closePath();
    put(
      new T.ExtrudeGeometry(f, {
        depth: d,
        bevelEnabled: true,
        bevelThickness: 0.006,
        bevelSize: 0.006,
        bevelSegments: 1,
      }),
      c,
      x,
      y,
      z,
    );
  }
  function hip(x, y, z, w, d, h) {
    const corners = [
      [-w, -d],
      [w, -d],
      [w, d],
      [-w, d],
    ].map(([u, v]) => new T.Vector3(x + u / 2, y, z + v / 2));
    let tip = new T.Vector3(x, y + h, z);
    for (let j = 0; j < 4; j++) {
      let a = corners[j],
        b = corners[(j + 1) % 4];
      const g = new T.BufferGeometry().setFromPoints([b, a, tip]);
      g.setAttribute(
        "uv",
        new T.Float32BufferAttribute([1, 0, 0, 0, 0.5, 1], 2),
      );
      g.computeVertexNormals();
      put(g, "roof", 0, 0, 0);
      put(
        new T.TubeGeometry(new T.LineCurve3(a, tip), 1, 0.064, 6),
        0x6a6b6b,
        0,
        0,
        0,
      );
    }
  }

  const W = plan[186001860][0][0],
    D = plan[186001860][1][1];
  box(0, 0.1, 0, W * 2, 0.4, D * 2, "floor");
  for (let s of [-1, 1]) {
    box(s * 4.12, 0.62, 0, 0.46, 0.84, 19.12, "stone");
    box(s * 4.12, 1.05, 0, 0.5, 0.12, 19.12, trim);
  }
  for(let x of [-3.35,0,3.35])box(x,.62,9.37,x?2:1.26,.84,.42,"stone")
  box(0, 3.43, -9.33, 8.7, 6.6, 0.5, "stone");
  layer = "shell";
  for (let s of [-1, 1]) {
    box(s * 4.12, 4.01, 0, 0.46, 5.98, 19.1, "stone");
    box(s * 4.23, 6.92, 0, 0.41, 0.26, 19.15, trim);
    for (let z of [-5, 1.5, 7.4]) {
      box(s * 4.36, 4.73, z, 0.12, 1.75, 0.95, trim);
      box(s * 4.44, 4.73, z, 0.08, 1.46, 0.64, dark);
      for (let j = -1; j < 2; j++)
        box(s * 4.5, 4.73, z + j * 0.16, 0.05, 1.48, 0.025, iron);
    }
  }
  roof(0, 7, 2.9, 8.96, 12.85, 1.92);
  hip(0, 7, -6.68, 8.98, 7.68, 2.06);
  for (let s of [-1, 1]) {
    for (let j = 0; j < 3; j++)
      box(4.29 * s, 6.74 + j * 0.107, 0, 0.24 + j * 0.118, 0.11, 19.18, trim);
    for (let j = 0; j < 15; j++)
      box(4.328 * s, 0.4 + j * 0.44, 9.12, 0.1, 0.414, 0.81, 0xb79b80);
    col(s * 4.44, 3.54, 8.65, 0.048, 6.96, 0x646157);
  }
  for (let j = 0; j < 3; j++)
    box(0, 6.76 + j * 0.09, 9.65, 8.8 + 0.06 * j, 0.09, 0.19 + j * 0.095, trim);
  for (let s of [-1, 1])
    box(
      s * 2.15,
      7.91,
      9.68,
      4.85,
      0.068,
      0.25,
      0x866a50,
      -s * Math.atan2(1.95, 4.35),
    );

  // Masonry courses around the two openings rather than a wall behind the doors
  box(0,5.18,9.39,8.7,3.64,.42,"stone")
  for(let sign of [-1,1]){
    box(sign*3.35,2.18,9.39,2,2.36,.42,"stone")
    for(let k=0;k<8;k++)box(sign*3.36,.32+k*.4,9.611,1.92,.014,.026,0x917d67)
  }
  box(0,2.18,9.39,1.26,2.36,.42,"stone")
  for(let k=0;k<2;k++)box(0,4.91+k*.066,9.65,8.69,.048,.12,k?trim:0x887459)

  tri(0, 7, 9.4, 8.7, 1.95, 0.42, "stone");
  function ped(y, z, w, h) {
    box(0, y, z, w + 0.23, 0.16, 0.68, 0x93775c);
    for (let s of [-1, 1])
      box(
        (s * w) / 4,
        y + h / 2,
        z,
        Math.hypot(w / 2, h) + 0.12,
        0.15,
        0.65,
        trim,
        -s * Math.atan2(h, w / 2),
      );
  }
  ped(7, 9.46, 8.7, 1.95);
  for (let x of [-1.49, 1.49]) {
    for(let f of [-1,1]){
      box(x+f*.79,1.74,9.57,.14,3.19,.56,trim)
      box(x+f*.715,1.72,9.63,.045,3.12,.32,0x765844)
    }
    for (let i = 0; i < 9; i++) {
      let a = 0.48 + (i * (pi - 0.96)) / 9;
      band(
        x,
        3.02,
        9.79,
        1.38,
        0.165,
        0.235,
        a + 0.008,
        a + (pi - 0.96) / 9 - 0.008,
        i % 3 ? trim : 0xc2a585,
      );
    }
    for (let s of [-1, 1]) {
      box(x + s * 0.765, 1.73, 9.87, 0.064, 3.17, 0.094, 0x806248);
      for (let j = 0; j < 3; j++)
        box(
          x + s * 0.94,
          3.21 + j * 0.088,
          9.87,
          0.28 + j * 0.046,
          0.081,
          0.32 + j * 0.065,
          trim,
        );
    }
    for (let j = 0; j < 3; j++)
      box(
        x,
        3.36 + j * 0.115,
        9.89,
        2.07 + j * 0.151,
        0.1,
        0.41 + j * 0.065,
        trim,
      );
    arc(x, 3.875, 9.89, 0.175, 0.038, 0x8c715c, 0, 2 * pi);
    for (let dx of [-0.54, -0.13, 0.13, 0.54])
      for (let y of [0.44, 1.01, 1.39, 1.93, 2.29, 2.84])
        ball(x + dx, y, 9.605, 0.018, 0xa18356);

    box(x, 1.68, 9.31, 1.78, 3.18, 0.19, 0x5c4838);
    box(x, 1.63, 9.43, 1.44, 3.02, 0.16, 0x241d1c);
    for (let dx of [-0.34, 0.34]) {
      for (let y of [0.73, 1.66, 2.56]) {
        box(x + dx, y, 9.53, 0.596, 0.805, 0.07, 0x46342d);
        box(x + dx, y, 9.57, 0.48, 0.69, 0.04, 0x2e2422);
      }
      ball(x + dx * 0.38, 1.42, 9.63, 0.052, gold);
    }
    for (let s of [-1, 1]) {
      box(x + s * 0.93, 1.83, 9.77, 0.23, 3.37, 0.32, trim);
      for (let y of [0.33, 3.38])
        box(x + s * 0.93, y, 9.8, 0.34, 0.28, 0.45, 0xa38362);
    }
    box(x, 3.56, 9.8, 2.36, 0.19, 0.49, trim);
    arc(x, 3.01, 9.88, 1.31, 0.11, trim, 0.48, pi - 0.96);
    arc(x, 3.01, 9.84, 1.16, 0.045, 0x735e4b, 0.51, pi - 1.02);
    ball(x, 3.89, 9.72, 0.21, trim);
  }
  box(0, 5.89, 9.62, 1.44, 1.54, 0.22, trim);
  box(0, 5.89, 9.76, 1.13, 1.28, 0.08, dark);
  for (let i = -2; i <= 2; i++) {
    box(i * 0.19, 5.89, 9.83, 0.036, 1.26, 0.045, iron);
    box(0, 5.89 + i * 0.21, 9.83, 1.12, 0.041, 0.045, iron);
  }
  // Uncarved cartouche. No invented heraldry.
  let cartouche = new T.Shape();
  cartouche.moveTo(-0.37, 0.46);
  cartouche.lineTo(0.37, 0.46);
  cartouche.lineTo(0.37, -0.06);
  cartouche.quadraticCurveTo(0.36, -0.37, 0, -0.52);
  cartouche.quadraticCurveTo(-0.36, -0.37, -0.37, -0.06);
  cartouche.closePath();
  put(
    new T.ExtrudeGeometry(cartouche, {
      depth: 0.127,
      bevelSegments: 2,
      bevelThickness: 0.036,
      bevelSize: 0.038,
    }),
    0xb49b7b,
    0,
    7.9,
    9.78,
  );
  for (let side of [-1, 1]) {
    for (let i = 0; i < 5; i++)
      ball(side * (0.4 - i * 0.063), 7.61 - i * 0.07, 9.83, 0.061, trim);
    arc(side * 0.25, 8.35, 9.79, 0.179, 0.044, trim, 0, pi);
  }

  for (let s of [-1, 1])
    for (let y of [7.6, 8.1])
      arc(s * 0.395, y, 9.8, 0.11, 0.045, trim, 0, pi * 2);
  for (let i = 0; i < 3; i++)
    box(
      0,
      8.47 + i * 0.18,
      9.09,
      3.71 - i * 0.095,
      0.18,
      0.91 - i * 0.04,
      "stone",
    );
  for (let s of [-1, 1]) {
    for (let y of [8.98, 9.13, 10.16, 10.71])
      box(s * 1.44, y, 9.09, 0.55, 0.09, 0.72, trim);
    for (let j = 0; j < 5; j++)
      box(
        s * 0.407,
        7.58 + j * 0.12,
        9.85,
        0.095,
        0.075,
        0.081,
        0x997355,
        -s * 0.7,
      );
  }
  for (let i = 0; i < 3; i++)
    box(
      0,
      10.86 + i * 0.114,
      9.1,
      3.53 + i * 0.085,
      0.113,
      0.72 + i * 0.082,
      trim,
    );

  for (let x of [-1.44, 0, 1.44]) box(x, 9.87, 9.1, 0.48, 2.2, 0.63, "stone");
  for (let x of [-0.72, 0.72]) {
    for (let j = 0; j < 9; j++)
      band(
        x,
        10.19,
        8.79,
        0.766,
        0.3,
        0.62,
        (pi * j) / 9 + 0.006,
        (pi * (j + 1)) / 9 - 0.006,
        j % 2 ? trim : 0xbda280,
      );
    const k = (x < 0 ? 0.25 : 0.275) / 0.34;
    lathe(
      x,
      9.38,
      9.09,
      [
        [0.28, 0],
        [0.336, 0.008],
        [0.34, 0.035],
        [0.327, 0.065],
        [0.266, 0.128],
        [0.213, 0.274],
        [0.192, 0.485],
        [0.173, 0.515],
        [0.067, 0.55],
        [0.067, 0.622],
        [0, 0.622],
      ].map(([r, v]) => [r * k, v]),
      0x795b36,
    );
    for (let y of [9.47, 9.78, 9.85])
      col(x, y, 9.09, (y < 9.5 ? 0.312 : 0.212) * k, 0.021, 0x9a7747);
    ball(x, 9.34, 9.1, 0.064, iron);
    box(x, 10.12, 9.1, 1, 0.14, 0.16, wood);
    box(x, 10, 9.1, 0.14, 0.4, 0.15, iron);
  }
  box(0, 10.98, 9.1, 3.42, 0.34, 0.66, "stone");
  tri(0, 11.12, 9.12, 3.47, 1.12, 0.55, "stone");
  ped(11.12, 9.12, 3.54, 1.12);
  for (let x of [-1.48, 1.48]) {
    col(x, 11.44, 9.14, 0.093, 0.48, trim);
    ball(x, 11.73, 9.14, 0.14, trim);
  }
  box(0, 12.54, 9.12, 0.115, 0.85, 0.13, trim);
  box(0, 12.63, 9.12, 0.59, 0.12, 0.13, trim);
  box(0, 11.5, 9.436, 0.374, 0.43, 0.075, dark);
  arc(0, 11.7, 9.46, 0.209, 0.055, trim);
  for (let side of [-1, 1]) {
    parts.drain(side * 4.32, 3.55, 9.43, 6.91);
    for (let i = 0; i < 7; i++)
      box(side * 4.31, 0.45 + i * 0.96, 9.51, 0.115, 0.04, 0.12, iron);
    for (let y of [3.47, 3.52])
      box(side * 1.49, y, 10.12, 2.34, 0.033, 0.066, 0x886547);
  }
  layer = "ceiling";
  const vault = new T.CylinderGeometry(
    3.82,
    3.82,
    12.85,
    36,
    1,
    true,
    pi / 2,
    pi,
  );
  vault.scale(-1, 1, 1);
  vault.computeVertexNormals();
  put(vault, "stone", 0, 2.99, 2.77, 0, 0, pi / 2);
  put(
    new T.SphereGeometry(3.78, 32, 14, 0, pi * 2, 0, pi / 2).scale(1, 0.71, 1),
    "stone",
    0,
    4.9,
    -6.36,
  );
  for(let k=0;k<12;k++){
    const a=k*pi/6
    put(new T.SphereGeometry(3.74,9,10,a+.024,pi/6-.048,.31,1.16).scale(1,.71,1),k%2?0x4e4438:0x413939,0,4.9,-6.36)
    put(new T.SphereGeometry(3.71,3,10,a-.022,.044,.29,1.19).scale(1,.71,1),0x92ad9d,0,4.9,-6.36)
  }
  for(let [r,h] of [[1.12,7.38],[.81,7.44],[.36,7.5]])put(new T.TorusGeometry(r,.052,6,36),gold,0,h,-6.36,0,0,pi/2)
  layer = "inside";
  for (let s of [-1, 1]) {
    box(3.94 * s, 2.77, -6.65, 0.38, 5.05, 4.79, "stone");
    for (let y of [1.32, 4.67, 4.92])
      box(s * 3.84, y, -6.65, 0.48, 0.13, 4.78, trim);
    for (let z of [-4.33, -8.71]) {
      box(s * 3.65, 2.68, z, 0.49, 4.39, 0.53, "stone");
      for (let y of [1.1, 4.62, 4.83])
        box(s * 3.65, y, z, 0.73, 0.145, 0.69, trim);
    }
  }
  layer = "ribs";
  for (let z of [-3.6, 2.65]){
    layer=z>0?"ArcoEntrada":"ArcoAltar";
    for (let j = 0; j < 18; j++)
      band(
        0,
        2.74,
        z - 0.22,
        3.85,
        0.287,
        0.44,
        (j * pi) / 18 + 0.003,
        ((j + 1) * pi) / 18 - 0.003,
        j % 2 ? 0xa29381 : 0xb4a089,
      );

  }
  layer = "ribs";
  for (let z of [-3.6, 2.65]) {
    for (let x of [-3.72, 3.72]) {
      box(x, 1.46, z, 0.42, 2.4, 0.51, "stone");
      box(x, 2.7, z, 0.63, 0.24, 0.68, trim);
    }
  }
  layer = "inside";
  for (let z = 7.6; z > -0.95; z -= 1.31)
    for (let x of [-2, 2]) {
      box(x, 0.8, z, 2.54, 0.1, 0.48, wood);
      box(x, 1.08, z + 0.23, 2.54, 0.54, 0.11, wood);
      for (let dx of [-1.18, 1.18])
        box(x + dx, 0.68, z, 0.108, 0.83, 0.54, 0x513325);
    }
  for (let z = 7.6; z > -0.95; z -= 1.31)
    for (let x of [-2, 2]) {
      box(x, 0.539, z - 0.34, 2.4, 0.084, 0.21, wood);
      for (let dx of [-1.19, 1.19]) {
        box(x + dx, 1.02, z, 0.11, 0.08, 0.56, wood);
        ball(x + dx, 1.36, z + 0.23, 0.07, wood);
      }
    }
  for (let i = 0; i < 3; i++)
    box(
      0,
      0.35 + i * 0.13,
      -6.76 - i * 0.24,
      7.73,
      0.14,
      4.64 - i * 0.48,
      "walk",
    );
  layer = "grille";
  for (let i = -20; i <= 20; i++) {
    let x = i * 0.18;
    if (Math.abs(x) < 0.87) continue;
    box(x, 1.65, -4.15, 0.036, 2.63, 0.036, iron);
    col(x, 3, -4.15, 0.055, 0.23, gold, 0);
  }
  for (let s of [-1, 1])
    for (let y of [0.57, 2.8])
      box(s * 2.35, y, -4.15, 2.94, 0.054, 0.072, iron);
  arc(0, 2.8, -4.15, 1.03, 0.052, iron);
  for(const s of [-1,1]){
    for(let j=5;j<=20;j++){
      for(let y of [.57,2.8])ball(s*j*.18,y,-4.114,.035,0x514539)
    }
    box(s*.9,1.66,-4.15,.075,2.67,.08,iron)
  }
  // Double leaves and curled crest of the chancel screen
  for(let i=-4;i<=4;i++){
    let x=i*.18
    box(x,1.65,-4.15,.032,2.63,.032,iron)
    for(let y of [1.47,2.65])col(x,y,-4.15,.055,.134,iron,.032,6)
  }
  for(let y of [.57,2.8])box(0,y,-4.15,1.8,.062,.07,iron)
  for(let j=-10;j<=10;j++){
    const x=j*.36
    for(let y of [1.48,2.61])col(x,y,-4.15,.049,.12,iron,.031,6)
    if(Math.abs(j)>3)arc(x,2.87,-4.15,.146,.015,iron)
  }
  for(let f of [-1,1])for(let j=0;j<3;j++)
    arc(f*(.16+j*.242),3.49-.094*j,-4.15,.115,.021,gold,0,pi*1.76)
  layer = "inside";
  box(0, 1.14, -6.42, 2.94, 0.93, 1, white);
  box(0, 1.67, -6.42, 3.22, 0.16, 1.22, white);
  box(0, 3.21, -8.84, 6.05, 4.91, 0.37, 0x594030);
  for (let x of [-2.84, -1.13, 1.13, 2.84]) {
    col(x, 3.25, -8.49, 0.18, 4.1, gold, 0.14);
    for(let j=-4;j<=4;j++){
      let a=j*.33
      col(x+.148*Math.sin(a),3.29,-8.49+.148*Math.cos(a),.024,3.56,0xbe8d3c,.017,6)
    }
    for(let h of [1.71,1.82,4.88,4.96])col(x,h,-8.49,.222,.055,0xeac472,.214,16)
    for (let y of [1.25, 1.53, 5.06, 5.25])
      box(x, y, -8.48, 0.47, 0.16, 0.44, gold);
  }
  for (let x of [-1.98, 0, 1.98]) {
    let w = x ? 0.62 : 0.87;
    box(x, 3.2, -8.61, w * 2, 2.64, 0.13, 0x30414a);
    arc(x, 4.47, -8.47, w, 0.073, gold);
    box(x, 1.9, -8.39, w * 2, 0.21, 0.65, gold);
  }
  for (let y of [5.47, 1.05]) box(0, y, -8.46, 6.28, 0.18, 0.63, gold);
  for (let i = 0; i < 19; i++) {
    let a = (pi * i) / 18;
    box(
      0.99 * Math.cos(a),
      4.37 + 0.99 * Math.sin(a),
      -8.38,
      0.26,
      0.033,
      0.05,
      gold,
      a,
    );
  }
  for (let j = 0; j < 11; j++) {
    let x = (j - 5) * 0.51;
    ball(x, 5.75, -8.52, 0.092, gold);
  }
  for (let x of [-2.84, -1.13, 1.13, 2.84])
    for (let i = 0; i < 10; i++)
      col(x, 1.75 + i * 0.32, -8.49, 0.192, 0.042, 0x956537);
  layer = "grille";
  for (let s of [-1, 1])
    for (let j = 0; j < 5; j++)
      arc(s * (1.12 + j * 0.55), 2.52, -4.13, 0.185, 0.021, gold, 0, 2 * pi);

  layer = "inside";
  for (let x of [-2.8, -2.36, 2.36, 2.8]) {
    col(x, 1.54, -6.9, 0.07, 1.65, gold);
    col(x, 2.58, -6.9, 0.067, 0.5, white);
    ball(x, 2.89, -6.9, 0.064, 0xffbf55);
  }
  for (let x of [-2.84, -1.13, 1.13, 2.84]) {
    for (let j = 0; j < 9; j++)
      col(
        x + 0.175 * Math.cos(j * 0.698),
        3.29,
        -8.49 + 0.175 * Math.sin(j * 0.698),
        0.019,
        3.4,
        0xe5b465,
      );
    lathe(
      x,
      4.88,
      -8.49,
      [
        [0.17, 0],
        [0.22, 0.04],
        [0.18, 0.1],
        [0.28, 0.25],
        [0.24, 0.32],
        [0.27, 0.39],
      ],
      gold,
    );
  }
  for (let x of [-2.8, -2.36, 2.36, 2.8]) {
    lathe(
      x,
      0.75,
      -6.9,
      [
        [0.225, 0],
        [0.23, 0.04],
        [0.166, 0.12],
        [0.08, 0.22],
        [0.06, 0.5],
        [0.13, 0.55],
        [0.08, 0.68],
        [0.06, 1.36],
        [0.16, 1.43],
        [0.176, 1.5],
      ],
      gold,
    );
    put(
      new T.SphereGeometry(0.052, 8, 6).scale(1, 2.37, 1),
      "glow",
      x,
      2.94,
      -6.9,
    );
  }
  layer = "grille";
  for (let i = -16; i <= 16; i++) {
    let x = i * 0.215;
    if (Math.abs(x) < 0.95) continue;
    for (let y of [0.82, 2.34, 2.88]) ball(x, y, -4.15, 0.048, 0x977044);
  }
  arc(0, 2.78, -4.16, 0.83, 0.038, iron);
  for (let i = 0; i < 11; i++) {
    let a = (pi * i) / 10;
    arc(
      0.72 * Math.cos(a),
      2.79 + 0.72 * Math.sin(a),
      -4.14,
      0.093,
      0.017,
      gold,
      0,
      pi * 2,
    );
  }
  layer = "inside";
  for (let x of [-1.98, 0, 1.98]) {
    let w = x ? 0.62 : 0.87;
    for (let sign of [-1, 1]) {
      box(x + sign * w, 3.33, -8.51, 0.053, 2.4, 0.16, gold);
      for (let y of [1.32, 1.62, 4.92])
        arc(x + sign * 0.28, y, -8.49, 0.114, 0.037, gold, 0, pi * 2);
    }
    for (let i = 0; i < 13; i++) {
      let a = (i * pi) / 12;
      ball(
        x + (w + 0.01) * Math.cos(a),
        4.47 + (w + 0.01) * Math.sin(a),
        -8.36,
        0.049,
        gold,
      );
    }
  }
  for (let j = 0; j < 3; j++)
    box(
      0,
      5.32 + j * 0.12,
      -8.47,
      6.17 + j * 0.18,
      0.12,
      0.52 + j * 0.104,
      j === 1 ? 0x9a7747 : gold,
    );
  for (let sign of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      let x = sign * (2.08 + i * 0.122),
        y = 0.88 + Math.sin(i * 1.3) * 0.07;
      col(x, y, -6.11, 0.058, 0.47, 0x972939);
      ball(x, y + 0.27, -6.11, 0.043, 0xe29d53);
    }
    for (let j = 0; j < 17; j++) {
      let a = j * 2.39,
        r = 0.1 + 0.29 * (j / 17);
      ball(
        sign * 2.52 + Math.sin(a) * r,
        1.35 + Math.cos(a) * r,
        -7.4 + rand() * 0.21,
        0.108,
        j % 4 ? 0x95252b : 0x385642,
      );
    }
  }
  for (let j = 0; j < 17; j++) {
    const x = (j - 8) * 0.16;
    box(x, 1.49, -5.886, 0.151, 0.22, 0.077, j % 2 ? 0xdaced0 : 0xe5ddd4);
    arc(x, 1.414, -5.84, 0.074, 0.013, 0xc3ac78, pi, pi);
  }
  for (let x of [-2.84, -1.13, 1.13, 2.84]) {
    for (let sign of [-1, 1])
      arc(x + sign * 0.136, 5.057, -8.163, 0.09, 0.024, gold, 0, pi * 2);
    for (let i = 0; i < 6; i++)
      ball(x - 0.18 + i * 0.072, 5.24, -8.17, 0.04, 0xd7b676);
  }
  for (let z of [-3.6, 2.65])
    for (let x of [-3.72, 3.72]) box(x, 1.18, z, 0.62, 0.22, 0.71, trim);
  for (let { layer, c, items } of batches.values()) {
    if (!groups[layer]) {
      groups[layer] = new T.Group();
      groups[layer].name = layer;
      scene.add(groups[layer]);
    }
    let mat = (mats[c] ??= new T.MeshStandardMaterial({
      color: c,
      roughness: 0.83,
    }));
    if (layer === "ceiling") mat.side = T.DoubleSide;
    mat.name = String(c);
    let mesh = new T.Mesh(mergeGeometries(items), mat);
    mesh.castShadow = mesh.receiveShadow = true;
    groups[layer].add(mesh);
  }
  groups.house=new T.Group();
  groups.detail = new T.Group();
  groups.detail.name = "detail";
  scene.add(groups.detail);
  const bead = new T.InstancedMesh(
    new T.SphereGeometry(0.027, 6, 4),
    mats[gold],
    72,
  );
  const tr = new T.Matrix4();
  for (let j = 0; j < 72; j++)
    bead.setMatrixAt(j, tr.makeTranslation(-1.74 + j * 0.049, 11.15, 9.496));
  groups.detail.add(bead);
  // Soft local grounding at the masonry plinth and under furniture.
  const tex = document.createElement("canvas");
  tex.width = tex.height = 96;
  let ctx = tex.getContext("2d"),
    g = ctx.createRadialGradient(48, 48, 1, 48, 48, 48);
  g.addColorStop(0, "rgba(39,26,18,.51)");
  g.addColorStop(0.58, "rgba(39,26,18,.33)");
  g.addColorStop(1, "rgba(39,26,18,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 96, 96);
  const contactMat = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: new T.CanvasTexture(tex),
  });
  contactMat.name = "contact";
  const shadow = (group, x, z, w, d, y) => {
    let m = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-pi / 2), contactMat);
    m.position.set(x, y, z);
    group.add(m);
  };
  for (let x of [-3, 0, 3, 6, 9]) shadow(groups.base, x, 9.52, 6, 1.56, 0.14);
  for (let x of [-4.3, 10.43])
    for (let z of [-6, 0, 6]) shadow(groups.base, x, z, 2.4, 11, -0.066);
  for (let x of [-2, 2])
    for (let z = 7.6; z > -0.95; z -= 1.31)
      shadow(groups.inside, x, z, 3.8, 1.42, 0.308);
  shadow(groups.inside, 0, -6.42, 4.76, 1.87, 0.69);

  groups.ceiling.visible = false;
  batch(groups);
  return groups;
}
