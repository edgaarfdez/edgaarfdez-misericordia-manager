# Integración en Misericordia Manager (para Astra)

Este módulo **no está integrado** en el juego y no toca ningún fichero existente. Lo que sigue es una
propuesta para cuando Edgar apruebe el interior. Todos los datos de anclaje y visibilidad están también,
en formato máquina, en `dist/capilla-interior.json` (generado por `tools/manifest.mjs` desde el modelo).

## 1. Sistema de coordenadas y anclaje

- Mismo sistema que `model.js`: origen en el centro de la planta OSM 186001860 (`planta.json`), metros,
  +Y arriba, **+Z hacia las portadas**, **−Z hacia el altar**, mirando al altar **+X a la derecha**
  (lado de la sacristía).
- Georreferenciación (sin cambios respecto al juego, `siete.js` línea 122):
  `x = 0,362·ΔE + 0,93218·ΔN ; z = 0,93218·ΔE − 0,362·ΔN`, con `ΔE = E − 612721,259`,
  `ΔN = N − 4835578,943` (EPSG:25829).
- **Anclaje:** añadir el grupo raíz en `(0, 0.30, 0)`, sin rotación ni escala. `y = 0` local es el
  pavimento de la nave; en `model.js` el pavimento interior es la cara superior de
  `box(0, 0.1, 0, W*2, 0.4, D*2, "floor")` → `y = 0,30`. No se altera la altimetría ni la posición.
- Envolvente: x ∈ [−4,35, 4,35], z ∈ [−9,57, 9,58] (planta OSM). Una prueba automática garantiza
  que ninguna geometría la sobrepasa.

## 2. Carga

Opción A, **código** (recomendada: materiales compartidos, API de visibilidad y luces vivas):

```js
import { buildCapillaInterior } from "./modules/capilla-interior/src/index.js";
const capilla = buildCapillaInterior({ shadows: true });
capilla.position.set(0, 0.30, 0);
```

`esbuild` empaqueta el módulo con el resto (solo depende de `three`). Las texturas se generan por
procedimiento en un `<canvas>` (sin ficheros externos); en Node se usan colores planos de respaldo.
La construcción tarda unos 2,3–2,5 s en Chromium con SwiftShader; conviene construir el módulo de forma
diferida la primera vez que se entra en la vista interior y conservarlo.

Opción B, **GLB**: `dist/capilla-interior-optimizado.glb` (5,3 MiB, texturas de 512 px) o el maestro
(12,3 MiB, texturas de hasta 2048 px) con `GLTFLoader`. Conserva la jerarquía, los nombres y el
`userData` (id, estado, nota) en `extras`, pero no la API de visibilidad: habría que reproducir
`setCutaway` sobre los nombres de grupo de la tabla del punto 4. El GLB se exporta en modo `completo`,
así que no incluye la tapa del corte de sección (un plano gris a 3,6 m, `Corte_seccion`). glTF no admite `HemisphereLight`
(el rebote interior), así que hay que recrearla.

### Piezas patrimoniales 2.0

El retablo mayor y las dos imágenes titulares son GLB independientes en `dist/modelos/<pieza>/`
(`-maestro.glb` para render o exposición; `-optimizado.glb` para el juego). Tras construir la capilla:

```js
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { loadPatrimonio, PATRIMONIO } from "./modules/capilla-interior/src/index.js";
await loadPatrimonio(capilla, { loader: new GLTFLoader(), base: "modules/capilla-interior/dist/modelos/", calidad: "optimizado" });
```

`loadPatrimonio` coloca cada pieza en `PATRIMONIO[k].pos/rotY`, la marca seleccionable con su ficha
(estado `reconstruido`) y oculta los volúmenes 1.0 que sustituye (`PATRIMONIO[k].replaces`). Las mismas
imágenes pueden cargarse sueltas (procesiones, cultos, exposiciones, inventario): el origen de cada GLB
es su base en el suelo; frente hacia +Z del glTF. Raíces: `Retablo_Mayor`, `Santisimo_Ecce_Homo`,
`Nuestra_Senora_de_la_Clemencia`, con `extras` (patrimonio, configuración, fuente, estado).

Presupuesto en el juego (optimizado): retablo 127 000 triángulos, Ecce-Homo 72 000, Clemencia 52 000.
En la vista isométrica de gestión pueden sustituirse por versiones aún más ligeras regenerando
`decimated_copies` en los scripts.

## 3. Encaje con la vista interior actual (`world.js`)

Hoy `view(i)` hace `groups.shell.visible = !i; groups.inside.visible = i; groups.ribs.visible =
groups.grille.visible = i`. Propuesta, sin eliminar ninguna funcionalidad:

```js
function view(i) {
  // … código actual …
  if (capilla) {
    capilla.visible = i;
    // el módulo sustituye al interior simplificado de model.js
    for (const k of ["inside", "ribs", "grille", "ceiling"]) if (groups[k]) groups[k].visible = false;
    // pavimento coplanario a y = 0,30: ocultar "base" mientras se ve el interior evita parpadeo (z-fighting)
    groups.base.visible = !i;
    capilla.userData.api.setCutaway(i ? "seccion" : "completo");
  }
}
```

- `groups.shell` (muros exteriores y tejado) sigue funcionando igual: con el tejado oculto el interior
  queda a la vista desde la cámara isométrica.
- Si se prefiere no ocultar `groups.base` (contiene también los zócalos exteriores a x = ±4,12, los
  bloques de fachada a z = 9,37 y el muro trasero a z = −9,33), basta con ocultar solo la malla
  `floor` de ese grupo.
- La pose «altar» (`world.js`, alrededor de la línea 686) oculta `ribs` y `grille`; con el módulo, el
  equivalente es `setCutaway("sinBovedas")`.
- La selección de `world.js` (rayo contra `groups.*`) no conoce las piezas del módulo; para fichas e
  interacción, usar `capilla.userData.api.selectables()` (cada pieza lleva `userData.id`, `status`, `note`).

## 4. API del módulo

`capilla.userData.api`:

| Método | Efecto |
|---|---|
| `setCutaway("completo")` | Todo visible |
| `setCutaway("sinBovedas")` | Oculta la colección `Bovedas` (cámaras bajas con el tejado oculto) |
| `setCutaway("seccion")` | Además oculta `Coro`, `MurosAltos`, `ArcoFajon`, `ArcoTriunfal` y los vanos altos, y muestra el corte a 3,6 m (vista isométrica de gestión) |
| `setLighting("dia" \| "noche")` | Sol por los lunetos + rebote / apliques, focos del retablo y velas |
| `setWalls(bool)` | Muestra u oculta todos los muros (respetando el corte activo) |
| `selectables()` | Lista de las 69 piezas seleccionables (cada una es un objeto independiente) |
| `stats()` | Triángulos, mallas, vértices, materiales y piezas |
| `groups`, `collections`, `lights`, `library` | Acceso directo a grupos, colecciones, luces y biblioteca de materiales |

Las luces del módulo (11) están dentro de la colección `Iluminacion`. En el juego conviene apagar o
atenuar las luces interiores propias de `world.js` cuando el módulo esté visible, o bien llamar a
`setLighting` desde `illuminate(night)`.

## 5. Preparado para funciones futuras (no implementadas)

- `ElementosInteractivos`: 10 puntos (`Object3D` con `userData.id/note`): sacristía, portada,
  culto-altar, flores-altar, flores-dolorosa, velas-izq, velas-der, iluminación (posición supuesta),
  cancela de la reja y coro. Sirven de anclaje para inventario, cultos, flores, iluminación y cofrades.
- `Bancos_nave.userData.seats`: 16 bancos con posición y número de plazas, para colocar cofrades.
- `Reja_cancela.userData.gatePivots`: pivotes de las dos hojas de la cancela, para animar su apertura.
- `Retablo.userData.anchors` y `PRESB_ANCHORS`: posiciones de las imágenes, para sustituir los volúmenes
  provisionales por modelos fotogramétricos sin tocar el resto.

## 6. Rendimiento

119 292 triángulos, 158 mallas, 44 materiales y unas 127 llamadas de dibujo en vista isométrica.
Los bancos son `InstancedMesh` (4 plantillas). Texturas en VRAM: unos 116 MiB con el maestro y unos
36 MiB con el optimizado (calculado a partir de las imágenes de cada GLB, RGBA con mipmaps). Para el
juego se recomienda el GLB optimizado o, con la opción A, reducir los tamaños que pasa cada generador
de `src/textures.js` (hoy de 512 a 2048 px). Las sombras del sol se calculan una
sola vez (`shadowMap.autoUpdate = false` en el visor); en el juego bastaría con `needsUpdate` al cambiar
día/noche o el corte.

## 7. Comprobaciones tras integrar

1. `npm test` y `node --test modules/capilla-interior/test/capilla.test.mjs` en verde.
2. Vista exterior idéntica a la actual (el módulo debe estar oculto o sin añadir).
3. Vista interior: sin parpadeo en el pavimento, sin geometría duplicada con `inside`/`ribs`/`grille`.
4. Ocultar y mostrar el tejado, rotar y hacer zoom con la cámara isométrica; día y noche.
5. Consola sin errores.
