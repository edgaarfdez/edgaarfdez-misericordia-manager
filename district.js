import * as T from "three";
import sector from "./sector.json";
import heights from "./alturas.json";
export const sectors = [
  "Misericordia",
  "Ponte e ría",
  "Porta de Carlos V",
  "Casco histórico",
  "Patrimonio relixioso",
  "Rúas procesionais",
].map((name, i) => ({
  name,
  status:
    i === 0 ? "local" : i === 1 ? "approach" : i === 5 ? "probe" : "pending",
}));
export function within(x, z) {
  let ring = sector.land,
    ok = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    let [a, b] = ring[i],
      [c, d] = ring[j];
    if (b > z != d > z && x < ((c - a) * (z - b)) / (d - b) + a) ok = !ok;
  }
  return ok;
}
function area(points) {
  let shape = new T.Shape(points.map(([x, z]) => new T.Vector2(x, -z)));
  return new T.ShapeGeometry(shape).rotateX(-Math.PI / 2);
}
export function district({ box, put, ball, col, street, mats, layer }) {
  layer("terrain");
  // Recortar únicamente la esquina de césped D3 con el contorno de city.sea.
  const turf = area(sector.land.flatMap(([x,z]) => x===-55 && z===186
    ? [[-55,126.91245444],[-39.5,135.17],[-42.04,147.62],[-49.08354956,186]]
    : [[x,z]]));
  put(turf, "grass", 0, -0.12, 0);
  // Ground relief sampled in the open park, outside the level building pad
  const terrain = new T.PlaneGeometry(21, 27, 18, 22).rotateX(-Math.PI / 2),
    p = terrain.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i) - 13,
      z = p.getZ(i) - 16;
    let total = 0,
      sum = 0;
    for (let [u, v, h] of heights) {
      let d = (x - u) ** 2 + (z - v) ** 2;
      if (d < 80) {
        sum += h / (1 + d);
        total += 1 / (1 + d);
      }
    }
    let fall = Math.max(
      0,
      Math.min(1, (-x - 4.4) / 6, (z + 29.5) / 4, (-z - 3) / 4, (x + 23.5) / 4),
    );
    p.setY(i, total ? Math.max(0, sum / total - 3) * fall : 0);
  }
  terrain.computeVertexNormals();
  put(terrain, "grass", -13, -0.105, -16);
  mats.water = new T.MeshStandardMaterial({
    color: 0x356b78,
    roughness: 0.29,
    metalness: 0.14,
  });
  layer("streets");
  // Batería perpendicular junto a la capilla. 0.25.0: los coches se retrasan 1,0 m para que no
  // invadan la calzada y quedan centrados en sus plazas (2,52 m entre ejes).
  for (let i of [1, 3, 4, 7, 8]) {
    let z = -11.8 - i * 2.52;
    const paint=[0x405767,0x9d372b,0x617577,0xcacdd0][i%4]
    function shell(path,width,mat){
      const shape=new T.Shape(path.map(([x,y])=>new T.Vector2(x,y)))
      const geo=new T.ExtrudeGeometry(shape,{depth:width,bevelEnabled:true,bevelSize:.055,bevelThickness:.062,bevelSegments:2})
      put(geo,mat,30.7,0,z-width/2)
    }
    const rear=i%2?-.97:-1.22
    shell([[-1.96,.29],[1.99,.29],[2.01,.57],[1.87,.71],[1.17,.82],[-1.88,.84],[-2,.66]],1.61,paint)
    shell([[-1.68,.82],[1.14,.82],[.49,1.28],[rear,1.29]],1.4,'glass')
    box(30.7+(rear+.5)/2,1.355,z,.59-rear,.086,1.43,paint)
    for(const f of [-1,1]){
      box(30.42,1.08,z+f*.761,.088,.48,.046,0x232327)
      box(32.715,.58,z+f*.56,.064,.136,.37,0xf5ebcf)
      box(28.67,.63,z+f*.56,.062,.157,.35,0x922623)
      box(31.4,.91,z+f*.91,.18,.11,.17,paint)
      for(let x of [29.38,31.98])put(new T.CylinderGeometry(.172,.172,.042,12),0x9a9c9b,x,.32,z+f*.929,0,0,Math.PI/2)
    }
    for (let x of [29.38, 31.98])
      for (let s of [-1, 1])
        put(
          new T.CylinderGeometry(0.31, 0.31, 0.2, 12),
          0x212329,
          x,
          0.32,
          z + s * 0.82,
          0,
          0,
          Math.PI / 2,
        );
  }
  layer("town");
}
