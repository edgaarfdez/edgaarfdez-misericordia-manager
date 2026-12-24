# Informe de pruebas — módulo capilla-interior 1.0.0

Entorno: contenedor Linux, Node 22, Three.js 0.180, esbuild 0.25, Chromium headless con renderizado
por software (SwiftShader, sin GPU), bpy 5.3.1 para el `.blend`. Todos los resultados son de
ejecuciones reales en ese entorno.

## 1. Pruebas automáticas del módulo

`node --test modules/capilla-interior/test/capilla.test.mjs` → **14 de 14 correctas** (≈0,5 s).

| # | Prueba | Qué comprueba |
|---|---|---|
| 1 | Colecciones | Se construyen todas las colecciones y grupos declarados |
| 2 | Fichas | Cada pieza seleccionable tiene id único, categoría y estado válido |
| 3 | Imaginería | Toda la imaginería está en `pendiente` y declarada como volumen provisional |
| 4 | Envolvente | Ninguna geometría sale de la planta de `planta.json` |
| 5 | Anclaje | El anclaje coincide con el pavimento interior de `model.js` (y = 0,30) |
| 6 | Geometría | Sin NaN y con índices válidos |
| 7 | Apoyos | El mobiliario apoya en el suelo y no flota |
| 8 | Bancos | Sin solapes entre bancos, con muros ni con el pasillo (≥ 0,9 m) |
| 9 | Duplicados | Ninguna pieza repetida (misma caja y mismo nombre) |
| 10 | Cortes | `completo` / `sinBovedas` / `seccion` ocultan y muestran lo previsto |
| 11 | Iluminación | Día y noche cambian las luces |
| 12 | Rendimiento | < 200 000 triángulos, < 220 mallas, ≤ 48 materiales, ≥ 4 `InstancedMesh` |
| 13 | Sin primera persona | El módulo no incluye controles de primera persona ni de juego |
| 14 | Entregables | Cabecera y nodos del GLB, manifiesto, visor sin recursos externos, `.blend` presente |

## 2. Pruebas existentes del juego

- `npm test` → **18 de 18 correctas**.
- `npm run build` → correcto; `Misericordia.html` **byte a byte idéntico** al anterior (el juego no
  cambia).
- `git status`: el único cambio del repositorio es la carpeta nueva `modules/`.

## 3. Prueba de humo del visor (`tools/check-viewer.mjs`)

Abre `dist/capilla-preview.html` desde `file://` en Chromium headless y pulsa todos los controles:

- Carga y construcción: ≈4,0 s hasta la primera imagen (construcción del modelo ≈1,8–2,5 s).
- Vistas isométrica, interior, retablo, panorámica 1 y 2; cortes completo, sin bóvedas y sección;
  tejado y muros; día y noche; restablecer; selección (ficha de «Pavimento presbiterio» mostrada).
- **0 errores de consola.** Se filtran solo los avisos de rendimiento «GPU stall» propios de SwiftShader.
- Estadísticas en el visor: 119 292 triángulos, 158 mallas, 80 456 vértices, 44 materiales,
  69 piezas, ≈127 llamadas de dibujo (vista isométrica).
- Fps medidos: 6–8, **solo representativos del renderizado por software** del contenedor. No se ha
  podido medir con GPU real; se recomienda comprobarlo en el equipo de Edgar o de Astra.
- Capturas: `dist/capturas/visor/01…10`.

## 4. Entregables

| Fichero | Tamaño | Comprobación |
|---|---|---|
| `capilla-interior.glb` | 12,3 MiB | Exportado con GLTFExporter; 157 mallas, 281 nodos, 30 imágenes (máx. 2048 px); texturas en VRAM ≈116 MiB |
| `capilla-interior-optimizado.glb` | 5,3 MiB | Misma geometría; imágenes de 512 px; ≈36 MiB en VRAM |
| `capilla-interior.blend` | 11,4 MiB | Importado en bpy 5.3.1: 12 colecciones, 169 mallas, 119 244 triángulos, 10 luces, 44 materiales, 30 imágenes empaquetadas, 10 puntos interactivos |
| `capilla-interior.json` | 53 KiB | Generado desde el modelo; coincide con `COLLECTIONS` (prueba 14) |
| `capilla-preview.html` | 627 KiB | Autocontenido, sin red (prueba 14 y prueba de humo) |

Diferencias explicadas: el módulo tiene 158 mallas y el GLB 157 porque el GLB se exporta en modo
`completo` y la tapa del corte de sección (oculta en ese modo) no se exporta; Blender cuenta 169 objetos de malla porque divide las mallas con varias primitivas.
La luz hemisférica (rebote) no existe en glTF: el `.blend` tiene 10 luces de las 11 del módulo.

## 5. Revisión visual

22 renders del modelo real (`dist/capturas/modelo/`, registro en `_registro.json`) desde las posiciones
estimadas de las dos cámaras, más isométricas y nocturnas; comparados con las fotoesferas en
`referencias-privadas/` (privado). Revisados uno a uno: sin geometría flotante, sin solapes visibles, sin
parpadeo de caras coplanarias en las vistas revisadas. Discrepancias y limitaciones en
`INFORME-FIDELIDAD.md`, punto 5.

## 6. Qué no se ha podido probar

- Rendimiento con GPU real y en móviles.
- La integración en `world.js` (no se ha hecho, por el anexo del encargo); `INTEGRACION.md` describe los pasos.
- Apertura del `.blend` en la interfaz de Blender (solo se ha comprobado con bpy en modo headless).

## Versión 2.0.0 (2026-12-20)

- `node --test test/capilla.test.mjs test/patrimonio.test.mjs`: **20 pruebas, 20 correctas** (14 de la
  1.0 y 6 nuevas: versión; GLB maestro y optimizado de cada pieza con raíz y fuente documentadas,
  presupuesto de triángulos y `.blend`; policromía por color de vértice y materiales diferenciados en las
  titulares; sustitución de los volúmenes 1.0, envolvente e ids únicos tras `attachPatrimonio`).
- Prueba de humo del visor (`tools/check-viewer.mjs`): todas las vistas, incluidas «Ecce-Homo» y
  «Clemencia», sin errores de consola; capturas en `dist/capturas/visor/`.
- Exportación (`tools/export-glb.mjs`): capilla completa maestra 66,9 MiB y optimizada 12,4 MiB.
- `.blend` de la capilla (`tools/make-blend.py`): 12 colecciones, 241 mallas, ≈2,0 M triángulos.
- Renders de control: `dist/capturas/v2/` (calidad maestra) y comparativas 1.0 | 2.0 en
  `dist/capturas/comparativa/` (la 1.0 renderizada desde el commit 34a9afe con las mismas cámaras).
- Piezas (triángulos maestro / optimizado): retablo 663 000 / 127 000; Ecce-Homo 842 000 / 72 000;
  Clemencia 409 000 / 52 000.
