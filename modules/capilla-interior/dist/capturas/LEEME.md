# Capturas

Todas son imágenes del **modelo 3D real** del módulo (no contienen fotografías de terceros).

- `modelo/` — renders con `tools/shoot.mjs` desde las posiciones estimadas de las cámaras de las dos
  fotoesferas: `p1_*` (fotoesfera 1: general, altar, trasera, izquierda, derecha, techo, suelo, coro),
  `p2_*` (fotoesfera 2: reja, retablo, imaginería izquierda y derecha, mobiliario), `p1_360` y `p2_360`
  (equirectangulares completas, comparables con las fotoesferas), `iso_*` (vista isométrica de gestión
  sin tejado: sección, sin bóvedas, completo) y `noche_*` (iluminación nocturna).
- `visor/` — capturas de `dist/capilla-preview.html` tomadas por `tools/check-viewer.mjs`
  (vistas, cortes, tejado, noche, selección).

Las comparativas lado a lado con las fotoesferas de Google Maps se guardan solo en
`referencias-privadas/` (fuera de git) porque esas fotografías no se pueden redistribuir.

## Versión 2.0

- `v2/`: renders 2.0 en calidad maestra (Three.js, mismo motor que el visor): primeros planos frontales
  y laterales del Ecce-Homo y de la Clemencia, figuras completas, retablo (frontal, oblicuo, columnas y
  capiteles, ático, banco y sagrario, hornacina) y altar. Plan: `tools/plan-capturas-2.json`.
- `comparativa/`: parejas 1.0 | 2.0 desde la misma cámara (`tools/comparar-versiones.py`). La 1.0 se
  renderizó desde el commit 34a9afe.
