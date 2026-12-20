// Banco de renderizado headless: vistas en perspectiva y equirectangulares desde las
// posiciones estimadas de las panorámicas, más vistas isométricas. Uso: tools/shoot.mjs
import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { buildCapillaInterior } from "../src/index.js";
import { attachEmbedded } from "./embedded.js";

const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.setPixelRatio(1);
document.body.appendChild(renderer.domElement);
const scene = new T.Scene();
scene.background = new T.Color(0x20201e);
const pmrem = new T.PMREMGenerator(renderer);
const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = env;
scene.environmentIntensity = 0.35;
const root = buildCapillaInterior({ textures: true });
scene.add(root);
const api = root.userData.api;
api.setLighting("dia");
const cam = new T.PerspectiveCamera(60, 1, 0.05, 200);
const iso = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);

function dirFrom(yaw, pitch) {
  const y = (yaw * Math.PI) / 180, p = (pitch * Math.PI) / 180;
  return new T.Vector3(Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p));
}
window.view = ({ pos, yaw = 0, pitch = 0, hfov = 90, w = 1400, h = 1000 }) => {
  renderer.setSize(w, h, false);
  cam.aspect = w / h;
  cam.fov = (2 * Math.atan(Math.tan((hfov * Math.PI) / 360) * (h / w)) * 180) / Math.PI;
  cam.updateProjectionMatrix();
  cam.position.set(pos.x, pos.y, pos.z);
  cam.lookAt(cam.position.clone().add(dirFrom(yaw, pitch)));
  renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, cam);
  return renderer.domElement.toDataURL("image/jpeg", 0.9);
};
window.isoView = ({ az = -0.6, elev = 0.92, size = 22, target = [0, 1.5, 0], w = 1400, h = 1000, mode = "seccion" }) => {
  api.setCutaway(mode);
  renderer.setSize(w, h, false);
  const asp = w / h;
  Object.assign(iso, { left: (-size * asp) / 2, right: (size * asp) / 2, top: size / 2, bottom: -size / 2 });
  iso.updateProjectionMatrix();
  const t = new T.Vector3(...target);
  iso.position.copy(t).add(new T.Vector3(Math.sin(az) * Math.cos(elev), Math.sin(elev), Math.cos(az) * Math.cos(elev)).multiplyScalar(60));
  iso.lookAt(t);
  renderer.render(scene, iso);
  const url = renderer.domElement.toDataURL("image/jpeg", 0.9);
  api.setCutaway("completo");
  return url;
};
// Equirectangular 2:1, con la misma convención que las panorámicas (centro = altar, −Z).
const cubeRT = new T.WebGLCubeRenderTarget(1024, { type: T.HalfFloatType });
const cubeCam = new T.CubeCamera(0.05, 200, cubeRT);
const eqMat = new T.ShaderMaterial({
  uniforms: { cube: { value: cubeRT.texture } },
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",
  fragmentShader: `uniform samplerCube cube; varying vec2 vUv;
    void main(){ float lon=(vUv.x-.5)*6.2831853; float lat=(vUv.y-.5)*3.1415927;
      vec3 d=vec3(sin(lon)*cos(lat), sin(lat), -cos(lon)*cos(lat));
      gl_FragColor=textureCube(cube, d);
#include <colorspace_fragment>
    }`,
});
const quad = new T.Mesh(new T.PlaneGeometry(2, 2), eqMat), qs = new T.Scene(), qc = new T.Camera();
qs.add(quad);
window.equirect = ({ pos, w = 2048 }) => {
  cubeCam.position.set(pos.x, pos.y, pos.z);
  renderer.shadowMap.needsUpdate = true;
  cubeCam.update(renderer, scene);
  renderer.setSize(w, w / 2, false);
  renderer.render(qs, qc);
  return renderer.domElement.toDataURL("image/jpeg", 0.9);
};
window.stats = () => ({ ...api.stats(), calls: renderer.info.render.calls, rtris: renderer.info.render.triangles });
window.setLighting = (m) => api.setLighting(m);
attachEmbedded(root).then(() => { window.ready = true; }).catch((e) => { console.error("patrimonio: " + e.message); window.ready = true; });
