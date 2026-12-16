import {manzana,paseo12,copas,furniture,treeSites} from './tramos'
import {parcela,paseo} from './siete'
import {barrio,replaced} from './barrio'
import plazaBands from "./lousas.json";
import {dress} from "./canteria";
import pitches from "./cubiertas.json";
import {temple,courtyard,convent,gallery} from "./patrimonio";
import grades from "./categorias.json";
import extra from "./volumes.json";
import * as T from "three";
import data from "./city.json";
export const H = (z) => Math.max(0, z - 540) * 0.08;
export function contains(x, z, p = data.edge) {
  let ok = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    let [a, b] = p[i],
      [c, d] = p[j];
    if (b > z != d > z && x < ((c - a) * (z - b)) / (d - b) + a) ok = !ok;
  }
  return ok;
}
export const places = [
  ["Capela da Misericordia", 0, 0, 26, -0.6, 0.56],
  ["Ponte da Misericordia", -64, 399, 86, 1.08, 0.44],
  ["Porta de Carlos V", -70.76, 519.36, 23, 3.38, 0.35],
  ["Praza Maior", -51, 575, 76, 2.88, 0.8],
  ["Santa María do Campo", -88, 694, 64, 2.7, 0.79],
  ["San Francisco", 79, 645, 86, 2.3, 0.77],
  ["Porta da Vila", -219, 690, 44, 1, 0.8],
  ["Porta do Valado", -68, 795, 44, 2, 0.8],
  ["Teatro Pastor Díaz", -1, 650, 55, 2, 0.81],
  ["Viveiro · panorama", -52, 418, 660, 1.44, 1.16],
  ["Convento da Concepción", -96.3, 740, 78, 2.9, 0.86],
  ["Convento de San Francisco", 116.76, 628, 82, 2, 0.8],
  ["C1 · A Misericordia", -7, -3, 52, .48, .8],
  ["C2 · Rúa da Misericordia", 24, 21, 24, -2.54, .52],
  ["B1 · Travesía Ecce Homo", 51, -38, 64, -.42, .78],
  ["C2 · Colexio", 33, 75, 76, -1.23, .79],
  ["D7 · Escalinata", 67,615,46,-2.83,.87],["C7 · Benito Galcerán",192,634,100,-2.62,.92],["E7 · Alfolies",38,644,59,-2.47,1.01],
  ["A1 · Cecilio Bedia",148,-77,83,.38,1.02],["A2 · Montemar",171,-23,76,-2.81,.8],["A3 · Antonio Tarrío",224,77,92,.42,.94],
  ["B2 · Misericordia",89,23,85,.28,.98],["B3 · Paseo Marítimo",135,120,88,.43,.86],["C3 · Martín Ledesma",47,163,91,.62,.9],
];
const colors = new Map(),
  stone = 0xaf9575,
  iron = 0x35444a;
export function batch() {
  let pos = [],
    rgb = [];
  function tri(a, b, c, k) {
    if (!colors.has(k)) colors.set(k, new T.Color(k).toArray());
    const col = colors.get(k);
    pos.push(...a, ...b, ...c);
    rgb.push(...col, ...col, ...col);
  }
  function quad(a, b, c, d, k) {
    tri(a, b, c, k);
    tri(a, c, d, k);
  }
  function flat(p, y, k) {
    const v = p.map(([x, z]) => new T.Vector2(x, z)),
      f = (i) => [p[i][0], y(p[i][1]), p[i][1]];
    for (let [a, b, c] of T.ShapeUtils.triangulateShape(v, []))
      tri(f(a), f(b), f(c), k);
  }
  function block(x, y, z, w, h, d, k, a = 0) {
    let s = Math.sin(a),
      c = Math.cos(a),
      q = (i, j) => [
        x + (c * w * i) / 2 - (s * d * j) / 2,
        y,
        z + (s * w * i) / 2 + (c * d * j) / 2,
      ],
      p = [q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)],
      u = p.map(([x, y, z]) => [x, y + h, z]);
    quad(...u, k);
    for (let i = 0; i < 4; i++) {
      let j = (i + 1) % 4;
      quad(p[i], p[j], u[j], u[i], k);
    }
  }
  function tide(tri){
    for(const [x,z,t] of tri){
      pos.push(x,-4.4,z)
      rgb.push(.014+.24*t,.133+.17*t,.19+.016*t)
    }
  }
  function mesh() {
    let g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
    g.computeVertexNormals();
    let m = new T.Mesh(
      g,
      new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
    );
    m.castShadow = m.receiveShadow = true;
    return m;
  }
  return { tri, quad, flat, block, mesh, tide };
}
function base() {
  let b = batch();
  b.flat(data.edge,()=>-4.8,0x275662)
  for(const [id,type,x,z] of data.items){
    if(furniture.has(id))continue
    const y=H(z),B=b.block
    if(type==='bench'){
      for(const dx of [-.65,.65]) B(x+dx,y-.16,z,.1,.59,.4,iron)
      B(x,y+.4,z,1.78,.09,.48,0xa9744d)
      B(x,y+.49,z+.21,1.78,.4,.08,0x906044)
    }else if(type==='drinking_water') B(x,y-.15,z,.48,1.14,.42,stone)
    else{
      const lamp=type==='street_lamp'
      B(x,y-.17,z,.105,lamp?4:2.7,.105,iron)
      B(x,y+(lamp?3.8:2.48),z,.34,lamp?.42:.74,.32,lamp?0xffefbf:iron)
      if(lamp)B(x,y+4.22,z,.44,.08,.44,iron)
      else B(x,y+3,z+.17,.14,.14,.04,0xc45b41)
    }
  }
  for(const [id,type,p] of data.zones)b.flat(p,z=>H(z)-.085,type==='plaza'?0xcdbb9e:type==='parking'?0x999994:type==='pitch'?0x639774:0x729459)
  for (let p of data.land) b.flat(p, (z) => -0.16, 0x999e76);
  // Terrain east of the break in grade is clipped in the generator
  b.flat(data.hill, (z) => H(z) - 0.12, 0xb7ac94);
  for(const tri of data.tide)b.tide(tri);
  for (let p of data.shore)
    for (let i = 1; i < p.length; i++) {
      let [x, z] = p[i - 1],
        [u, v] = p[i];
      b.quad(
        [x, -4.5, z],
        [u, -4.5, v],
        [u, H(v) - 0.14, v],
        [x, H(z) - 0.14, z],
        0x837668,
      );
    }
  for (let i = 0; i < 8500; i++) {
    let x = -585 + ((i * 73.817) % 1090),
      z = 38 + ((i * 13.711) % 535);
    if (contains(x, z, data.sea) && contains(x + 2, z, data.sea))
      b.tri(
        [x, -4.36, z],
        [x + 2, -4.36, z + 0.4],
        [x + 0.6, -4.36, z + 0.24],
        i % 3 ? 0x5099a0 : 0x84b9b8,
      );
  }
  patios(b,data.courts)
  for (let [x, z] of data.trees) {
    if(treeSites.has(x+','+z))continue
    let y = H(z);
    b.block(x, y - 0.2, z, 0.24, 3.8, 0.24, 0x765741);
    const seed=x*.53+z*.91,scale=1+.14*Math.sin(seed)
    function crown(i,k){
      const theta=i*Math.PI/4,phi=k*Math.PI/4
      const r=scale*Math.sin(phi)*(1.79+.26*Math.cos(theta*3+seed+k))
      return [x+r*Math.cos(theta)+.25*Math.sin(seed)*k/4,y+4.19-scale*2.08*Math.cos(phi),z+r*Math.sin(theta)]
    }
    for(let i=0;i<8;i++)for(let j=0;j<4;j++){
      const color=[0x476547,0x547743,0x659050,0x749451][j]
      const a=crown(i,j),b1=crown(i+1,j),c=crown(i+1,j+1),d=crown(i,j+1)
      if(j>0)b.tri(a,b1,c,color)
      if(j<3)b.tri(a,c,d,color)
    }
  }
  for (let j = 0; j < 4; j++)
    b.block(
      -40,
      H(564) + 0.06 + j * 0.24,
      564,
      4 - j * 0.6,
      0.24,
      4 - j * 0.6,
      stone,
    );
  b.block(-40, H(564) + 1, 564, 1.7, 2.85, 1.7, 0x978877);
  for (let j = 0; j < 7; j++)
    b.block(-58 + j * 3, H(592), 592, 0.18, 3.6, 0.18, iron);
  for (let j = 0; j < 7; j++)
    b.block(-58 + j * 3, H(592) + 3.6, 592, 0.66, 0.8, 0.66, 0xffe6bc);
  b.flat(data.plaza, (z) => H(z) + 0.014, 0xd7c6a9);
  for(const [x,z,u,v] of plazaBands){
    const len=Math.hypot(u-x,v-z)
    if(len<.2)continue
    const a=Math.atan2(v-z,u-x),dx=Math.sin(a)*.033,dz=-Math.cos(a)*.033
    b.quad([x+dx,H(z)+.023,z+dz],[u+dx,H(v)+.023,v+dz],[u-dx,H(v)+.023,v-dz],[x-dx,H(z)+.023,z-dz],0xb8a991)
  }
  for (let [id, type, w, p] of data.roads) {
    if (id === "104365462") continue;
    for (let i = 1; i < p.length; i++) {
      let [x, z] = p[i - 1],
        [u, v] = p[i],
        d = Math.hypot(u - x, v - z);
      if (!d || (Math.max(z, v) < 175 && Math.abs(x) < 53 && z > -48)) continue;
      let a = (v - z) / d,
        c = (x - u) / d;
      for (let r of [w / 2 + 0.68, w / 2]) {
        const edge = (x, z, s) => [
          x + a * r * s,
          H(z) + (r > w / 2 ? -0.065 : 0.04),
          z + c * r * s,
        ];
        b.quad(
          edge(x, z, -1),
          edge(x, z, 1),
          edge(u, v, 1),
          edge(u, v, -1),
          r > w / 2
            ? 0xc2b59d
            : w > 4
              ? 0x696b6c
              : type === "steps"
                ? stone
                : 0xc9bea5,
        );
      }
    }
  }
  paseo(b,H,data)
  let surface = b.mesh();
  surface.castShadow = false;
  return surface;
}
function bridge() {
  let b = batch(),
    curve = new T.CatmullRomCurve3(
      data.bridge.map(([x, z]) => new T.Vector3(x, 0, z)),
    );
  function pt(f, y, r) {
    let p = curve.getPointAt(f),
      t = curve.getTangentAt(f);
    return [p.x + t.z * r, y, p.z - t.x * r];
  }
  for (let i = 0; i < 108; i++) {
    let a = i / 108,
      c = (i + 1) / 108,
      y = (j) =>
        -4.55 + 3.75 * Math.sqrt(Math.max(0, 1 - ((j - 6) / 5.5) ** 2)),
      l = y(i % 12),
      h = y((i % 12) + 1);
    const strip = (r, s, u, v, k) =>
      b.quad(pt(a, u, r), pt(c, u, r), pt(c, v, s), pt(a, v, s), k);
    strip(-4, 4, 0.06, 0.06, 0x646469);
    strip(-0.06, 0.06, 0.08, 0.08, 0xfff8d7);
    b.quad(
      pt(a, l, -5.7),
      pt(c, h, -5.7),
      pt(c, h, 5.7),
      pt(a, l, 5.7),
      0x726655,
    );
    for (let s of [-1, 1]) {
      let r = s * 5.7;
      b.quad(
        pt(a, l, r),
        pt(c, h, r),
        pt(c, 0.18, r),
        pt(a, 0.18, r),
        i % 2 ? stone : 0xa38d72,
      );
      strip(s * 4, r, 0.18, 0.18, 0xd6c6ae);
      strip(r+s*.058,r+s*.058,-.44,-.26,0xb19978)
      strip(r+s*.086,r+s*.086,-.24,-.15,0xdac6a0)
      strip(r+s*.038,r+s*.038,-.135,.19,0xbeb195)
      strip(r,r+s*.08,.185,.185,0xe1d1b3)
      strip(s*4,s*4.22,.192,.192,0xa69b8a)
      for(let f of [a,(a+c)/2]){
        b.quad(pt(f,.186,s*4.22),pt(f,.186,r),pt(f+.00017,.186,r),pt(f+.00017,.186,s*4.22),0x897f73)
      }
      // Arch ring follows the intrados rather than a straight deck
      const edge=r+s*.04
      b.quad(pt(a,l,edge),pt(c,h,edge),pt(c,h+.38,edge),pt(a,l+.38,edge),i%2?0xc2aa87:0xb8a17e)
      for(let j=1;j<=6;j++){
        const [u,,v]=pt(a+(c-a)*j/7,0,r)
        b.block(u,.18,v,.036,.84,.036,iron)
      }
      strip(s*4,s*4,.055,.18,0xb19d83)
      strip(r, r, 0.94, 1.08, iron);
      strip(r, r, 0.49, 0.56, iron);
      let [x, , z] = pt(a, 0, r);
      b.block(x, 0.18, z, 0.09, 0.91, 0.09, iron);
      if (i % 12 === 0) {
        b.block(x, -4.6, z, 2.1, 4.8, 2.2, stone);
        for(let l=0;l<3;l++)b.block(x,-4.58+l*.35,z,2.13,.345,2.24,0x696257+l*0x090805)
        b.block(x,-.64,z,2.22,.19,2.33,0xbfaa8d)
        b.block(x,.18,z,.34,.41,.34,iron)
        b.block(x,.56,z,.26,.42,.26,iron)
        if(i>0){
          const tip=pt(a,-1.15,r+2.35*s)
          for(let f of [-1,1]){
            const t=a+f*.007
            b.quad(pt(t,-4.6,r),pt(t,-1.15,r),tip,pt(a,-4.6,r+2.35*s),0x97836a)
            b.tri(pt(t,-1.15,r),tip,pt(a,-.52,r),0xb6a084)
          }
        }
        b.block(x, 0.22, z, 0.14, 4.2, 0.14, iron);
        b.block(x - 0.05, 4.4, z, 0.48, 0.68, 0.48, 0xffe6a7);
        b.block(x, 5.08, z, 0.63, 0.13, 0.63, iron);
      }
    }
  }
  return b.mesh();
}
export function fits(w, h) {
  return w <= 3.9 && h <= 3.2 + Math.sqrt(4 - (w * w) / 4);
}
function gate(b) {
  const { block: B } = b;
  for (let s of [-1, 1]) {
    B(s * 3.42, 0, 0, 2.84, 10.6, 4.55, stone);
    for (let y of [0, 2.98, 5.65, 9.98, 10.46])
      B(s * 3.45, y, 0, 3, 0.23, 4.89, 0xcbbb9e);
    B(4.22 * s, 0, 0, 1.36, 11.3, 5, 0xa38a68);
    for (let i = 0; i < 5; i++)
      B(
        s * 4.22,
        11.3 + i * 0.42,
        0,
        1.6 - i * 0.3,
        0.43,
        1.6 - i * 0.3,
        stone,
      );
    B(s * 2.7, 6.6, -2.36, 1.06, 1.45, 0.3, 0x796451);
  }
  B(0, 5.2, 0, 4.04, 5.5, 4.54, stone);
  for (let i = 0; i < 24; i++) {
    let p = (j, r, z) => [
      r * Math.cos((j * Math.PI) / 24),
      3.2 + r * Math.sin((j * Math.PI) / 24),
      z,
    ];
    for (let z of [-2.26, 2.26]) {
      let a = p(i, 2, z),
        c = p(i + 1, 2, z);
      b.quad(a, c, [c[0], 5.24, z], [a[0], 5.24, z], stone);
      b.quad(
        p(i, 2, z * 1.05),
        p(i + 1, 2, z * 1.05),
        p(i + 1, 2.52, z * 1.05),
        p(i, 2.52, z * 1.05),
        i % 2 ? 0xb9a382 : 0xc6b18f,
      );
    }
    b.quad(
      p(i, 2, -2.4),
      p(i, 2, 2.4),
      p(i + 1, 2, 2.4),
      p(i + 1, 2, -2.4),
      0x806d58,
    );
  }
  for (let y of [5.82, 9.88, 10.58]) B(0, y, 0, 8.2, 0.26, 4.93, 0xd3c2a3);
  B(0, 6.52, -2.33, 2.75, 2.94, 0.37, 0x8c7557);
  B(0, 6.87, -2.53, 1.85, 2.18, 0.16, 0xc9b089);
  for (let j = -4; j <= 4; j++)
    for (let z of [-2, 2]) B(j * 0.85, 10.83, z, 0.49, 0.64, 0.47, stone);
  for (let side of [-1, 1]) {
    for (let j = 0; j < 14; j++)
      B(side * 4.22, j * 0.69, -2.52, 1.42, 0.054, 0.15, 0x947f60);
    B(side * 3.48, 0, -2.39, 0.31, 9.95, 0.42, 0xd0b990);
    for (let j = 0; j < 6; j++)
      B(
        side * 2.7,
        6.32 + j * 0.065,
        -2.52,
        0.23 + 0.14 * j,
        0.08,
        0.19,
        0xa18a6c,
      );
  }
  for (let j = 0; j < 4; j++)
    B(0, 6.3 + j * 0.14, -2.59, 0.66 + j * 0.32, 0.14, 0.25, 0xc0a37c);
  for (let j of [-1, 0, 1]) B(j * 0.53, 7, -2.64, 0.065, 1.9, 0.08, 0xaa906c);
  for(let side of [-1,1]){
    for(let j=0;j<21;j++){
      const p=(k,r)=>[r*Math.cos(k*Math.PI/21),3.2+r*Math.sin(k*Math.PI/21),2.32*side]
      b.quad(p(j,2),p(j+.98,2),p(j+.98,2.46),p(j,2.46),j%2?0xc1aa8d:0xb8a186)
    }
    for(let k=1;k<11;k++)for(let f of [-1,1])B(3.43*f,k*.53,side*2.292,2.8,.021,.028,0x817361)
  }
  for(let f of [-1,1])for(let row=0;row<2;row++){
    const u=f*(1.93+row*.55),y=8.52-row*1.03
    for(let i=0;i<20;i++){
      const pt=(j,r)=>[u+r*Math.cos(j*Math.PI/10),y+r*Math.sin(j*Math.PI/10),-2.412]
      b.quad(pt(i,.248),pt(i+1,.248),pt(i+1,.333),pt(i,.333),0xd3be98)
      b.tri(pt(i,.245),pt(i+1,.245),[u,y,-2.53],0x997c5d)
    }
  }
  // Recessed parapet openings, moulded shield surround and interior paving
  for(let i=-3;i<=3;i++)B(i*.96,10.18,-2.36,.097,.25,.26,0x453e34)
  for(let f of [-1,1]){
    for(let i=0;i<3;i++){
      B(1.19*f,6.51,-2.54-i*.035,.105+i*.047,2.68,.083,0xc2aa8c)
      B(0,9.12+i*.108,-2.61,2.63+i*.23,.094,.28,0xc8b497)
    }
    for(let j=0;j<8;j++)B(f*1.989,.18+j*.39,0,.052,.017,4.52,0x887861)
  }
  for(let i=0;i<8;i++)for(let j=0;j<5;j++)B(-1.6+j*.8,.012,-2.24+i*.62,.786,.031,.607,(i+j)%2?0xa29889:0xb3a99b)
  // Interior niche and balcony, empty until a documented carving is available.
  B(0,6.13,2.31,1.68,2.38,.2,0x655549)
  B(0,6.05,2.66,3.44,.22,1.06,0xcbbb9e)
  for(let j=-8;j<=8;j++)B(j*.19,6.2,3.12,.044,.86,.04,iron)
  B(0,7.03,3.12,3.17,.06,.065,iron)
  let m = b.mesh();
  m.position.set(-70.68, 0, 519.36);
  m.rotation.y = -0.052;
  return m;
}
function district(rows, fine) {
  let b = batch(),
    B = b.block;
  for (let [id, p, x, z, h, f, t, name] of rows) {
    if(manzana(b,id,fine)||parcela(b,id,H,fine))continue
    let church = id === "151229065" || id === "151228821",
      wall =
        t === 1
          ? stone
          : [
              0xeee4d0, 0xe7d2ab, 0xc9987a, 0xd4e1dc, 0xf6efdc, 0xc9bbab,
              0xe4c3a9,
            ][id % 7],
      top = H(z) + h,
      roof = [0x4d515b, 0x646570, 0x585664, 0x494954, 0x76544a][id % 5];
    let inner = p.map(([u, v]) => [x + (u - x) * 0.67, z + (v - z) * 0.67]),
      ridge = top + (church ? 3.5 : 1.55);
    b.flat(inner, () => ridge, roof);
    for (let i = 0; i < p.length; i++) {
      let j = (i + 1) % p.length,
        [u, v] = p[i],
        [r, s] = p[j],
        d = Math.hypot(u - r, v - s),
        pt = ([x, z], y) => [x, y, z];
      b.quad(
        pt(p[i], H(v) - 0.22),
        pt(p[j], H(s) - 0.22),
        pt(p[j], top),
        pt(p[i], top),
        wall,
      );
      b.quad(
        pt(p[i], top),
        pt(p[j], top),
        pt(inner[j], ridge),
        pt(inner[i], ridge),
        roof,
      );
      if (!fine || d < 2.1) continue;
      if (t <= 2 || church)
        B(
          (u + r) / 2,
          top - 0.24,
          (v + s) / 2,
          d,
          0.27,
          0.54,
          0xe2d6be,
          Math.atan2(s - v, r - u),
        );
      let a = Math.atan2(s - v, r - u),
        count = Math.max(1, Math.floor(d / 3.2));
      for (let m = 0; m < count; m++) {
        let l = (m + 0.5) / count,
          X = u + l * (r - u),
          Z = v + l * (s - v);
        for (let n = 0; n < (church ? 1 : f); n++) {
          let y = church ? top - 7 : top - ((n + 1) * h) / f + 0.62;
          B(X, y, Z, church ? 1.18 : 1.08, church ? 4 : 1.57, 0.14, iron, a);
          if(grades[id]?.plaza && n===0 && d>3 && id!=="104364177" &&
             Math.hypot(X+51,Z-575)<Math.hypot(x+51,z-575))
             gallery(b,X,Z,a,y-.27,Math.min(3.6,d/count))
          if (t <= 2 || church) {
            B(X, y - 0.14, Z, 1.4, 0.15, 0.41, 0xeee7d9, a);
            B(X, y, Z, 0.069, church ? 4 : 1.55, 0.18, 0xe6d7bd, a);
            if (n === f - 1 && !church)
              B(X, y - 0.68, Z, 1.16, 2.19, 0.18, 0x5b453a, a);
            if (!church && n === 1 && id % 2 === 0) {
              B(X, y - 0.2, Z, 1.89, 0.16, 1.22, 0xe6d7bd, a);
              B(X, y + 0.52, Z, 1.88, 0.085, 1.18, iron, a);
              for (let j = -3; j <= 3; j++)
                B(
                  X + j * 0.26 * Math.cos(a),
                  y - 0.07,
                  Z + j * 0.26 * Math.sin(a),
                  0.04,
                  0.61,
                  1.13,
                  iron,
                  a,
                );
            }
          }
          if (!church && n === 0 && id % 3 === 0) {
            B(X, y - 0.15, Z, d / count, 0.16, 0.75, 0xf4eee2, a);
            B(X, y + 0.62, Z, 1.15, 0.095, 0.21, 0xf6ede1, a);
            B(X, y, Z, 0.07, 1.6, 0.2, 0xf6ede1, a);
          }
        }
      }
    }

  }
  return b.mesh();
}
export function urban(scene) {
  const coast=new Map()
  const zona=barrio(scene,batch);
  const tiles = new Map(),
    fixed = [],
    active = new Map();
  const churches=data.buildings.filter(row=>['151228821','151229065'].includes(row[0]))
  const shells=new Map(),interiors=new Map()
  function cutaway(id,enabled){
    if(!shells.has(id))return
    const roof=shells.get(id)
    roof.visible=!enabled
    if(enabled&&!interiors.has(id)){
      const interior=temple(batch,churches.find(r=>r[0]===id),H,'interior')
      scene.add(interior);interiors.set(id,interior)
    }
    if(!enabled&&interiors.has(id)){
      const m=interiors.get(id);scene.remove(m);m.material.dispose();m.geometry.dispose();interiors.delete(id)
    }
  }
  for (const original of [...data.buildings,...extra.models]) {
    const row=original.slice(), levels=extra.levels[row[0]];
    if(levels){ row[5]=levels;row[4]=levels*3+.6; }
    let [id, p, x, z] = row;
    if (replaced.has(id)||id === "151332587"||churches.includes(original)) continue;
    let i = Math.floor(x / 72),
      j = Math.floor(z / 72),
      key = i + "," + j;
    if (!tiles.has(key))
      tiles.set(key, { x: i * 72 + 36, z: j * 72 + 36, rows: [] });
    tiles.get(key).rows.push(row);
  }
  function update(x, z, v, level, radius=v*1.6) {
    const near=Math.hypot(x-138,z-35)<262+radius
    const detail=v<120&&level>0
    if(near&&!coast.has(detail)){
      const b=batch();paseo12(b,data,detail,detail)
      const mesh=b.mesh();mesh.castShadow=false
      if(detail)mesh.add(copas())
      coast.set(detail,mesh);scene.add(mesh)
    }
    for(const [key,m] of coast)m.visible=near&&key===detail
    zona.visible=Math.hypot(x,z)<205+radius;
    if (!fixed.length) {
      const deck=dress(bridge(),5.8),portal=dress(gate(batch()),5.2)
      deck.name="Ponte_Misericordia";portal.name="Porta_Carlos_V"
      fixed.push(base(),deck,portal);
      for(const [id,tris] of Object.entries(pitches)){
        const raft=batch(),h=H(data.courts.find(row=>row[0]===id)[3])+11
        for(const tri of tris)raft.tri(...tri.map(([x,y,z])=>[x,h+y,z]),id==='r2531121'?0x535363:0x505664)
        const m=raft.mesh()
        m.name=id==='r2531121'?'Concepcionistas_cubierta':'Claustros_cubierta'
        fixed.push(m)
      }
      for(const row of churches){
        const roof=temple(batch,row,H,'cubierta')
        shells.set(row[0],roof)
        fixed.push(dress(temple(batch,row,H,'estructura')),roof)
      }
      scene.add(...fixed);
    }

    let changed = false;
    for (let [key, t] of tiles) {
      let dist = Math.hypot(t.x - x, t.z - z),
        old = active.get(key),
        fine = dist < 100 && v < 105 && level > 0;
      if (dist > 135 + radius + (old ? 26 : 0)) {
        if (old) {
          scene.remove(old);
          old.geometry.dispose();
          old.material.dispose();
          active.delete(key);
          changed = true;
        }
        continue;
      }
      if (old?.userData.fine === fine) continue;
      let m = district(t.rows, fine); if(fine&&((t.z>550&&t.x> -72&&t.x<270)||(t.x>70&&t.x<275&&t.z<120)))dress(m);
      m.userData.fine = fine;
      if (old) {
        scene.remove(old);
        old.geometry.dispose();
        old.material.dispose();
      }
      scene.add(m);
      active.set(key, m);
      changed = true;
    }
    return changed;
  }
  return {
    update,cutaway,
    active,
    select(ray) {
      let hit = ray.intersectObjects(
        [...active.values(), ...fixed.filter((o) => o.visible)],
        false,
      )[0];
      if (!hit) return -1;
      let { x, z } = hit.point;
      return places.findIndex(
        ([, u, v], i) =>
          i > 0 &&
          i !== 9 &&
          (i === 1
            ? Math.abs(x + 64) < 8 && z > 310 && z < 491
            : Math.hypot(u - x, v - z) < (i === 2 ? 6 : 23)),
      );
    },
  };
}
import itinerary from "./sectores/itinerario.json";
export const routePath = itinerary.points;

export function patios(b,courts){
  for (let [id, name, x, z, rings, tris] of courts) {
    const h = H(z) + 11;
    if(!pitches[id])for (let tri of tris) b.flat(tri, () => h, 0x555462);
    if(id==='r2531121')convent(b,H)
    for (let p of rings)
      if(id==='r3394133' && p===rings[2])courtyard(b,p,H,h)
      else
      for (let i = 0; i < p.length; i++) {
        let [u, v] = p[i],
          [r, s] = p[(i + 1) % p.length],
          d = Math.hypot(u - r, v - s),
          a = Math.atan2(s - v, r - u);
        b.quad(
          [u, H(v) - 0.22, v],
          [r, H(s) - 0.22, s],
          [r, h, s],
          [u, h, v],
          name ? 0xc7ab83 : 0xe6d6ba,
        );
        b.block((u + r) / 2, h - 0.44, (v + s) / 2, d, 0.35, 0.55, 0xd1bb93, a);
        if(['r3394133','r2623080','r2625132'].includes(id)){
          for(let j=1;j<d/3;j++)for(let m=0;m<2;m++){
            const X=u+3*j*(r-u)/d,Z=v+3*j*(s-v)/d,Y=h-3-m*3
            b.block(X,Y-.15,Z,1.27,2.03,.12,0xa69580,a)
            b.block(X,Y-.19,Z,1.42,.15,.39,0xd7cbb8,a)
            b.block(X,Y,Z,.052,1.71,.19,0xe1d6c3,a)
            b.block(X,Y+1.12,Z,.92,.055,.19,0xe1d6c3,a)
          }
        }
        for (let j = 1; j < d / 3; j++)
          for (let m = 0; m < 2; m++)
            b.block(
              u + (3 * j * (r - u)) / d,
              h - 3 - m * 3,
              v + (3 * j * (s - v)) / d,
              0.92,
              1.71,
              0.16,
              iron,
              a,
            );
      }
  }
}
