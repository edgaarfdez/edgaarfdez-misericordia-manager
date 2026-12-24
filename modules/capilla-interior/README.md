# Capilla de la Misericordia — interior (módulo independiente)

Reconstrucción 3D del interior de la Capilla de la Misericordia de Viveiro para **Misericordia Manager**,
desarrollada como **módulo autónomo**: no modifica `Misericordia.html`, el mapa, los sistemas generales
ni ningún fichero existente del repositorio. La integración en el juego queda para Astra, una vez la
apruebe Edgar (véase [INTEGRACION.md](INTEGRACION.md)).

> **Versión 2.0.0.** El retablo mayor, el Santísimo Ecce-Homo y Nuestra Señora de la Clemencia son ahora
> modelos 3D propios e independientes (`dist/modelos/`), reconstruidos a partir de fotografías de la
> Cofradía y de las fotoesferas. Su forma está **interpretada** a partir de fotos, no medida ni escaneada:
> se declaran `reconstruido`, y el informe detalla qué es documentado y qué es interpretación.
> La arquitectura sigue **estimada** por fotogrametría manual de dos fotoesferas (±0,3 m). El plafón, los
> lienzos y las imágenes de los arcosolios no titulares siguen siendo provisionales (`pendiente`).
> Detalle en [INFORME-FIDELIDAD.md](INFORME-FIDELIDAD.md).

## Contenido

| Ruta | Qué es |
|---|---|
| `src/` | Código fuente (Three.js 0.180, módulos ES). `index.js` exporta `buildCapillaInterior()` |
| `src/params.js` | Todas las cotas, cada una con su procedencia (E estimada · X del proyecto · S supuesto) |
| `viewer/` | Visor autónomo (plantilla, controles, arnés de renderizado y exportación GLB) |
| `tools/` | Compilación (`build-all.sh`), exportación GLB, `.blend`, manifiesto, fichas, capturas (`shoot.mjs` + `plan-capturas.json`), comparativas privadas (`comparativa.py`, `persp.py`) y prueba de humo |
| `test/capilla.test.mjs` | 14 pruebas automáticas del módulo (`node --test`) |
| `src/patrimonio.js` | Colocación de las piezas 2.0 y sustitución de los volúmenes 1.0 (`attachPatrimonio`, `loadPatrimonio`) |
| `blender/` | Scripts de reconstrucción (bpy 5.x): `eh_build.py`, `clemencia.py`, `retablo.py` y utilidades (`mh.py`, `hair.py`, `poly.py`, `orn.py`, `figuras.py`, `common.py`) |
| `dist/modelos/<pieza>/` | `retablo`, `ecce-homo`, `clemencia`: GLB maestro, GLB optimizado y `.blend` de cada pieza |
| `dist/capilla-preview.html` | Visor autocontenido (abre con doble clic, sin red; incluye las piezas 2.0) |
| `dist/capilla-interior.glb` | Capilla completa, maestro (piezas 2.0 en calidad maestra) |
| `dist/capilla-interior-optimizado.glb` | Capilla completa, optimizada (piezas 2.0 decimadas, texturas 512 px) |
| `dist/capilla-interior.blend` | Proyecto Blender de la capilla completa con una colección por colección del módulo |
| `dist/capilla-interior.json` | Manifiesto de integración generado desde el propio modelo |
| `dist/capturas/` | Renders del modelo real (`modelo/`) y capturas del visor (`visor/`) |
| `INTEGRACION.md` · `INFORME-FIDELIDAD.md` · `INFORME-PRUEBAS.md` · `CHANGELOG.md` | Documentación |

`referencias-privadas/` (excluida de git) guarda las comparativas lado a lado con las fotoesferas de
Google Maps: sirven para el control de calidad, pero no se pueden redistribuir.

## Uso rápido

```bash
# desde la raíz del repositorio (usa three y esbuild ya instalados en node_modules)
node --test modules/capilla-interior/test/capilla.test.mjs modules/capilla-interior/test/patrimonio.test.mjs   # pruebas
modules/capilla-interior/tools/build-all.sh                   # regenera dist/ (BLENDER_PY=… para el .blend)
node modules/capilla-interior/tools/check-viewer.mjs          # prueba de humo del visor + capturas
```

```js
import { buildCapillaInterior } from "./modules/capilla-interior/src/index.js";
const capilla = buildCapillaInterior();          // THREE.Group "Capilla_Interior"
capilla.position.set(0, 0.30, 0);                // ANCLAJE (pavimento interior de model.js)
scene.add(capilla);
capilla.userData.api.setCutaway("seccion");      // vista isométrica de gestión
capilla.userData.api.setLighting("noche");
// piezas patrimoniales 2.0 (GLB independientes)
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { loadPatrimonio } from "./modules/capilla-interior/src/index.js";
await loadPatrimonio(capilla, { loader: new GLTFLoader(), base: "modules/capilla-interior/dist/modelos/", calidad: "optimizado" });
```

## Visor (`dist/capilla-preview.html`)

Órbita, zoom y desplazamiento; vistas Isométrica, Interior, Retablo, Panorámica 1 y Panorámica 2;
cortes Completo / Sin bóvedas / Sección; mostrar u ocultar tejado (volumen de referencia solo del visor)
y muros; día y noche; selección de piezas con ficha (estado y nota de procedencia); restablecer cámara;
pantalla completa; estadísticas (triángulos, mallas, llamadas de dibujo, fps, tiempo de construcción).
Las vistas «Interior» y «Panorámica» son cámaras orbitales de revisión técnica, **no** controles en
primera persona (el juego no los tendrá).

## Colecciones

`Arquitectura`, `Pavimento`, `Bovedas`, `Coro`, `Rejeria`, `Retablo`, `Altar`, `Imagineria`,
`Mobiliario`, `Decoracion`, `Iluminacion`, `ElementosInteractivos`. No hay colección `Sacristia`: la
sacristía no aparece en ninguna fuente consultada (solo su puerta), así que no se modela.
