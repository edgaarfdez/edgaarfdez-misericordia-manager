// Carga una variante de multitud (indice.json + .bin) y crea un InstancedMesh con la marcha horneada (VAT). three r180.
import * as THREE from 'three';
export async function cargaMultitud(base, ind, nombre, nivel, n) {
  const d = ind[nombre][nivel], b = await (await fetch(base + d.archivo)).arrayBuffer(), B = d.bloques, V = d.vertices, F = d.fotogramas, tl = new THREE.TextureLoader();
  const g = new THREE.BufferGeometry(), corte = (k, T) => new T(b, B[k][0], B[k][1] / T.BYTES_PER_ELEMENT);
  g.setIndex(new THREE.BufferAttribute(corte('indices_u16', Uint16Array), 1));
  // posición y normal: una fila por fotograma. Se normaliza a [0,1] y [-1,1] con texturas RGBA de media precisión
  const pf = new Uint16Array(V * F * 4), p = corte('posicion_u16x4', Uint16Array), H = THREE.DataUtils.toHalfFloat, L = d.minimo, M = d.maximo;
  for (let i = 0; i < V * F; i++) for (let k = 0; k < 3; k++) pf[i * 4 + k] = H(L[k] + p[i * 4 + k] / 65535 * (M[k] - L[k]));
  const tp = new THREE.DataTexture(pf, V, F, THREE.RGBAFormat, THREE.HalfFloatType), tn = new THREE.DataTexture(corte('normal_i8x4', Int8Array), V, F, THREE.RGBAFormat, THREE.ByteType);
  tn.internalFormat = 'RGBA8_SNORM'; for (const t of [tp, tn]) { t.needsUpdate = true; t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(V * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(V * 3).fill(1), 3));
  const fase = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); g.setAttribute('aFase', fase);
  const o = { roughness: .8, metalness: 0, side: THREE.DoubleSide };
  if (d.atlas) { g.setAttribute('uv', new THREE.BufferAttribute(corte('uv_f32', Float32Array), 2)); const m = await tl.loadAsync(base + d.atlas), q = await tl.loadAsync(base + d.normal); m.colorSpace = THREE.SRGBColorSpace; m.flipY = q.flipY = false; const e = await tl.loadAsync(base + 'emision.png'); e.colorSpace = THREE.SRGBColorSpace; e.flipY = false; e.minFilter = e.magFilter = THREE.NearestFilter; e.generateMipmaps = false; Object.assign(o, { map: m, normalMap: q, emissive: 0xffffff, emissiveMap: e, emissiveIntensity: 4 }); }
  else { const c = corte('color_u8x3', Uint8Array), f = new Float32Array(V * 3), k = new THREE.Color(); for (let i = 0; i < V; i++) { k.setRGB(c[i * 3] / 255, c[i * 3 + 1] / 255, c[i * 3 + 2] / 255, THREE.SRGBColorSpace); k.toArray(f, i * 3); } g.setAttribute('color', new THREE.BufferAttribute(f, 3)); o.vertexColors = true; }
  const mat = new THREE.MeshStandardMaterial(o), u = { uT: { value: 0 }, tP: { value: tp }, tN: { value: tn } };
  const vat = s => { Object.assign(s.uniforms, u); s.vertexShader = 'attribute float aFase;uniform float uT;uniform highp sampler2D tP,tN;vec3 vat(sampler2D t){float f=fract(uT+aFase)*' + F + '.;int a=int(f);int b=(a+1)%' + F + ';return mix(texelFetch(t,ivec2(gl_VertexID,a),0).xyz,texelFetch(t,ivec2(gl_VertexID,b),0).xyz,fract(f));}\n' + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vat(tN);').replace('#include <begin_vertex>', 'vec3 transformed=vat(tP);'); };
  mat.onBeforeCompile = s => { vat(s); if (!d.atlas) s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'if(vColor.r>.85&&vColor.g>.3)totalEmissiveRadiance+=vColor.rgb*4.;'); }; const m = new THREE.InstancedMesh(g, mat, n); m.frustumCulled = false; m.castShadow = true; m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.customDepthMaterial.onBeforeCompile = vat;
  m.userData = { fase, tiempo: t => { u.uT.value = t / d.duracion_s; }, info: d, vel: ind[nombre].velocidad_m_s }; return m;
}
