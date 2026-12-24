import * as T from "three";
import {ALT,desplazar,suelo} from './altimetria'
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
  const base=turf.toNonIndexed().translate(0,-.12,0).attributes.position.array
  const {pos}=desplazar(base,new Float32Array(base.length),new Float32Array(base.length/3).fill(NaN),ALT)
  const land=new T.BufferGeometry()
  land.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  land.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2))
  land.computeVertexNormals()
  put(land,'grass',0,0,0)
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
  for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+suelo(p.getX(i)-13,p.getZ(i)-16))
  terrain.computeVertexNormals()
  put(terrain, "grass", -13, -0.105, -16);
  mats.water = new T.MeshStandardMaterial({
    color: 0x356b78,
    roughness: 0.29,
    metalness: 0.14,
  });
  layer("streets");
  // Batería perpendicular junto a la capilla. Se centra el conjunto para que no
  // invadan la calzada y quedan centrados en sus plazas (2,52 m entre ejes).
  for (let i of [1, 3, 4, 7, 8]) {
    // 0.41: posición real de la batería, junto al muro de la Travesía (ortofoto PNOA). Antes ocupaba la acera.
    const z=-28.8-i*2.52
    // Plano de apoyo único a partir de las cuatro ruedas, sin deformar la carrocería.
    const X=30+(z+28.8)*.146, Y=-.059, a=1.30, d=.82
    const h=(u,v)=>suelo(X+u*a,z+v*d)
    const A=h(-1,-1), B=h(1,-1), C=h(-1,1), D=h(1,1)
    const normal=new T.Vector3((A+C-B-D)/(4*a),1,(A+B-C-D)/(4*d)).normalize()
    const rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),normal)
    const pieza=(g,m,x,y,w,rz=0,ry=0,rx=0)=>{
      g.rotateX(rx).rotateZ(rz).rotateY(ry).translate(x-30.68,y-.01,w-z).applyQuaternion(rot)
      put(g,m,X,Y+(A+B+C+D)/4,z)
    }
    const caja=(x,y,w,l,t,r,m)=>pieza(new T.BoxGeometry(l,t,r),m,x,y,w)
    const paint=[0x405767,0x9d372b,0x617577,0xcacdd0][i%4]
    function shell(path,width,mat){
      const shape=new T.Shape(path.map(([x,y])=>new T.Vector2(x,y)))
      const geo=new T.ExtrudeGeometry(shape,{depth:width,bevelEnabled:true,bevelSize:.028,bevelThickness:.032,bevelSegments:2})
      pieza(geo,mat,30.7,0,z-width/2)
    }
    const rear=i%2?-.97:-1.22
    shell([[-1.96,.29],[1.99,.29],[2.01,.57],[1.87,.71],[1.17,.82],[-1.88,.84],[-2,.66]],1.61,paint)
    shell([[-1.68,.82],[1.14,.82],[.49,1.28],[rear,1.29]],1.4,'glass')
    caja(30.7+(rear+.5)/2,1.355,z,.59-rear,.086,1.43,paint)
    for(const f of [-1,1]){
      caja(30.42,1.08,z+f*.74,.088,.48,.046,0x232327)
      caja(32.72,.58,z+f*.56,.09,.136,.37,0xf5ebcf)
      caja(28.66,.63,z+f*.56,.09,.157,.35,0x922623)
      caja(31.4,.91,z+f*.82,.18,.11,.17,paint)
      for(let x of [29.38,31.98])pieza(new T.CylinderGeometry(.172,.172,.042,12),0x9a9c9b,x,.32,z+f*.929,0,0,Math.PI/2)
    }
    for (let x of [29.38, 31.98])
      for (let s of [-1, 1])
        pieza(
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
