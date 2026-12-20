// Piezas patrimoniales singulares de la versión 2.0, modeladas en Blender (blender/*.py) y
// exportadas como GLB independientes y reutilizables (procesiones, cultos, exposiciones,
// inventario): retablo mayor, Santísimo Ecce-Homo de la Misericordia y Nuestra Señora de la
// Clemencia. Este fichero define dónde van en la capilla y qué volúmenes provisionales de la
// versión 1.0 sustituyen. El módulo sigue siendo síncrono: el GLB se carga aparte
// (loadPatrimonio) o se entrega ya analizado (attachPatrimonio).
import * as T from "three";
import { P } from "./params.js";
import { PRESB_ANCHORS } from "./presbiterio.js";

const y0 = P.presb.floor;

export const PATRIMONIO = {
  retablo: {
    file: "retablo",
    name: "Retablo_Mayor",
    id: "retablo-mayor-2",
    cat: "Retablo",
    // origen del modelo: eje del retablo, pavimento del presbiterio y plano del muro testero
    pos: [0, y0, P.presb.zBack],
    rotY: 0,
    status: "R",
    note: "Retablo mayor modelado en 3D real (columnas torneadas con éntasis, capiteles corintios con hojas de acanto, roleos, cartelas, escudos, sagrario-manifestador, hornacina, entablamento con resaltes, ático con nubes, querubines, grupo central y resplandor). Fuente: fotoesferas de 2018 a través de la reja. Cotas estimadas (±0,2 m). Las imágenes del retablo son interpretaciones volumétricas de silueta y color: sus advocaciones no están identificadas.",
    replaces: ["Retablo_estructura", "Retablo_columnas", "Retablo_talla", "Retablo_sagrario", "Retablo_atico", "Imagen_titular_retablo",
      "Imagen_retablo_izq_baja", "Imagen_retablo_izq_alta", "Imagen_retablo_der_baja", "Imagen_retablo_der_alta"],
  },
  eccehomo: {
    file: "ecce-homo",
    name: "Santisimo_Ecce_Homo",
    id: "img-eccehomo",
    cat: "Imaginería",
    // sobre la peana del arcosolio derecho, girado hacia la nave (fotoesfera 2018)
    pos: [PRESB_ANCHORS.eccehomo[0] - 0.12, PRESB_ANCHORS.eccehomo[1], PRESB_ANCHORS.eccehomo[2]],
    rotY: -0.95,
    scale: 0.92,
    status: "R",
    note: "Santísimo Ecce-Homo de la Misericordia (anónimo, s. XVII). Cristo sentado sobre una peña, inclinado hacia delante, con los antebrazos cruzados sobre una columna truncada de mármol negro veteado y las muñecas atadas con cordón dorado. Presentación de 2026 (perizoma blanco con galón y cíngulo dorados, potencias de plata sobredorada). Fuentes: fotografías de la Cofradía (María Simón, 2026) y fotoesferas de 2018 (en 2018 vestía manto pardo: configuración documentada, no modelada). Rostro, cabello y barba interpretados a partir de las fotografías; no es un escaneo.",
    replaces: ["Imagen_Ecce_Homo"],
  },
  clemencia: {
    file: "clemencia",
    name: "Nuestra_Senora_de_la_Clemencia",
    id: "img-clemencia",
    cat: "Imaginería",
    // sobre la peana de columna a la derecha del retablo (fotoesfera 2018)
    pos: PRESB_ANCHORS.dolorosa,
    rotY: -0.35,
    status: "R",
    note: "Nuestra Señora de la Clemencia (Francisco Gijón, 2004). Dolorosa de candelero en su presentación de capilla documentada en 2018: manto azul marino con orla bordada en oro, saya de terciopelo granate, toca blanca, manos unidas con pañuelo; mirada elevada, lágrimas, puñal y aureola de estrellas según la fotografía de la Cofradía. No incluye la configuración procesional (corona con ráfaga, paso de plata con San Juan y la Magdalena). Rostro interpretado a partir de las fotografías; no es un escaneo.",
    replaces: ["Imagen_Clemencia"],
  },
};

export const STATUS_PATRIMONIO = { R: "reconstruido" };

/** Coloca una escena glTF ya analizada en la capilla y oculta el volumen provisional 1.0. */
export function attachPatrimonio(root, key, gltfScene) {
  const spec = PATRIMONIO[key];
  if (!spec) throw new Error("pieza desconocida: " + key);
  const api = root.userData.api;
  const holder = new T.Group();
  holder.name = spec.name;
  holder.position.set(...spec.pos);
  holder.rotation.y = spec.rotY;
  if (spec.scale) holder.scale.setScalar(spec.scale);
  holder.userData = { id: spec.id, cat: spec.cat, status: STATUS_PATRIMONIO[spec.status], note: spec.note, selectable: true, patrimonio: key, modelo: spec.file };
  holder.add(gltfScene);
  gltfScene.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      if (o.material && o.material.vertexColors === undefined) o.material.vertexColors = !!o.geometry.attributes.color;
    }
  });
  const coll = api?.collections?.[spec.cat === "Retablo" ? "Retablo" : "Imagineria"] ?? root;
  coll.add(holder);
  // oculta y desactiva la selección de los volúmenes provisionales sustituidos
  const hidden = [];
  root.traverse((o) => {
    if (spec.replaces.includes(o.name) && o !== holder) {
      o.visible = false;
      if (o.userData) o.userData.selectable = false;
      o.userData.sustituidoPor = spec.name;
      hidden.push(o.name);
    }
  });
  root.userData.patrimonio = { ...(root.userData.patrimonio || {}), [key]: { modelo: spec.file, sustituye: hidden } };
  return holder;
}

/** Carga los GLB (por URL o ArrayBuffer) y los coloca. calidad: "maestro" | "optimizado". */
export async function loadPatrimonio(root, { loader, base = "./modelos/", calidad = "optimizado", buffers = null, keys = Object.keys(PATRIMONIO) } = {}) {
  const out = {};
  for (const key of keys) {
    const spec = PATRIMONIO[key];
    const gltf = buffers?.[key]
      ? await loader.parseAsync(buffers[key], "")
      : await loader.loadAsync(`${base}${spec.file}/${spec.file}-${calidad}.glb`);
    out[key] = attachPatrimonio(root, key, gltf.scene);
  }
  return out;
}
