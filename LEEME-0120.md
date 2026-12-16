# 0.12.0 · Viveiro por tramos
Base 0.11.0 (capilla-0110) con la corrección 0.11.1 (capilla-0111, 6782c58). Se mantienen las reglas de juego y la capilla. El HTML autónomo se distribuye también como Misericordia-0.12.0.html. Requiere WebGL 2.

## Dos tramos
- A1, A2, A3. 14 + 8 + 0 registros. Esquina de balcones rojos, frentes de Cecilio Bedia, Montemar, edificación escolar, pabellón Antonio Tarrío, pista y acceso al paseo.
- B2, B3, C3. 6 + 0 + 1 registros. Se conservan seis modelos anteriores, con corrección de la fachada residencial de B2. Se actualizan el anexo, el aparcamiento, los espacios escolares, el mobiliario y la ribera.
- registro0120.csv identifica los 29 registros y las parcelas dominantes. Los 23 modelos nuevos agrupan 85 cuerpos. No se repiten los edificios compartidos. El atlas distingue 12 celdas trabajadas, 8 anteriores, 22 pendientes y 22 de agua. Verde indica trabajo y revisión visual, sin aprobación definitiva.

## Fuentes y producción
Cartografía y licencias en FUENTES.md. © colaboradores de OpenStreetMap, ODbL 1.0. Dirección General del Catastro INSPIRE Buildings 27067 del 21/08/2026 y fotos OVC por referencia de parcela, incluidas imágenes de lectura parcial. PNOA-MA © IGN, CC BY 4.0, servicio https://www.ign.es/wms-inspire/pnoa-ma EPSG:25829 BBOX 612580,4835490,612960,4835860 a 1520 × 1480. Fotos consultadas como referencia, sin redistribución.
Se aplicaron los procedimientos de la referencia del Skills Pack 1.0.0 para mm-cuadriculas, mm-gis-cartografia, mm-fotogrametria-lidar, mm-procedural-arquitectura, mm-blender-3d, mm-iluminacion-materiales, mm-three-webgl, mm-rendimiento-3d, mm-playwright-calidad y mm-git-github. Intersección por parcela, cubiertas por esqueleto recto, medianeras ocultas sin huecos, plantillas de fachada específicas, mallas agrupadas por sector, materiales compartidos y dos niveles de detalle.
Las plantas catastrales sobre rasante pueden incluir desvanes. Las alturas, cubiertas, huecos, traseras, colores, escollera, arbolado, cierres y pavimentos son aproximaciones. Sin medición LiDAR nueva, visita física ni validación de Street View o Google Earth. Sin nombres comerciales supuestos. El punto de vista de peatón es una cámara de auditoría. La malla Blender es un derivado editable de los sectores, con terreno local, sin sincronización inversa.
La especificación completa de 110 acuerdos se cita en FUENTES.md. No se encontró DISENO.md en el árbol de trabajo para revisarla de nuevo.

## Reproducción
- npm ci --offline si existe caché, o npm ci. npm run build y npm test. Los JSON se incluyen ya calculados. Para regenerarlos colocar el ZIP INSPIRE en ../cat.zip, instalar shapely, pyproj, numpy y py_straight_skeleton. python scan12.py consulta fotos externas y python tramos.py genera la geometría.
- python3 recomponer0120.py recupera el Blender mediante SHA-256. Para regenerarlo desde código en una copia de trabajo, python editar.py con Blender 4.3.2, Playwright y CHROME apuntando a Chromium.
- Ejecutar python mapa_test.py, python preview.py smoke.py y python audit/atlas_test.py. Se superaron 18 pruebas Node, controles, recuperación, los seis destinos y el atlas en dos resoluciones. El Blender se reabrió con 280 mallas no vacías.
- Para reproducir las vistas, usar audit/tramos.py en ambas versiones con DEST apuntando a directorios existentes audit/prev12/ y audit/post12/ respectivamente y redirigir la salida a log.txt en cada uno. Reunir ambas carpetas y ejecutar python audit/validar12.py, python audit/lamina12.py y python atlas12.py. Las capturas individuales se incluyen en el ZIP.
- audit/metricas12.csv recoge 12 pares de escritorio a 1060 × 680 y dos pares a 390 × 844. Sufijo p para perspectiva. En las doce vistas de escritorio se pasa de 258 a 270 llamadas acumuladas y de 2173262 a 2125603 triángulos. A2 móvil pasa de 16 a 17 llamadas y B3 de 16 a 18. Chromium con SwiftShader, sin medida de FPS en GPU física. Los tiempos de log incluyen captura y no son un benchmark de fluidez.
