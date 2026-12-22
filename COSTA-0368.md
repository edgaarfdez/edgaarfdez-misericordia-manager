# Viveiro · Revisión costera 0.36.8

Base recuperable en astra/san-francisco-0367, 097b462eec0133b97fc81e2ceff5e9b7c758bae6. Rama independiente astra/0368-reconstruccion-costera. Sin fusión ni cambios en los recursos de Claude.

**Compilar antes de jugar.** El HTML histórico de la raíz en GitHub es anterior. Con Node 22 moderno ejecutar `npm ci && npm run build` y abrir Misericordia.html. SHA-256 del HTML entregado 6728907da24a75925b5ebfa3c110957756f90f75e4cf812f78da5bcb5f8a2a4a.

![Cobertura](audit/costa368/Mapa-0368.png)

## Alcance y referencias

Atlas-0368.geojson conserva los 64 recintos. Agua en m² y litoral368 en metros de línea, incluidos recortes cartográficos. 39 celdas con datos, A3–A7, B3–B6, C3–C6, D1–D6, E1–E5, F1–F5, G1–G5 y H1–H5. De ellas 23 contienen líneas de borde. Regenerar la malla compartida afecta también al agua interior. No implica reconstrucción de todos los edificios ni certificación de cada tramo.

Ortofoto [PNOA-MA IGN/SCNE](https://www.ign.es/wms-inspire/pnoa-ma) OI.OrthoimageCoverage en EPSG 25829, caja 612600,4834960,613555,4835835 a 3820 × 3500. SHA-256 6b25c384a32b1baabafcbfbeaa0c281e32c6bdc57e8e56939f1ceedf2996e0db. Cartografía del proyecto © colaboradores de OpenStreetMap y terreno IGN MDT de 50 cm de tercera cobertura. Sin nueva nube LiDAR bruta, vídeo ni levantamiento de los pretiles. La ortofoto permite estimar planta, no alturas exactas.

## Cambios

- Diez puntos digitalizados en el pie del talud oeste D1–H1. Tierra y agua comparten recorte. El solape calculado en planta baja de 1,922 a menos de 0,00002 m². Superficie del agua de referencia de 305587,56 a 306449,83 m² dentro del perímetro original. Para regenerar usar Python con Shapely 2.1 y SciPy, ejecutar `python audit/costa368.py && node audit/atlas368.mjs`.
- Cuatro zonas de sedimento delimitadas sobre ortofoto y condicionadas por la cota. Se conserva el ciclo de 745 minutos. Los extremos de −0,025 y +1,15 m son parámetros visuales del juego. En bajamar quedan facetas en bancos de arena. Falta batimetría y contraste con mareas observadas.
- MIS-003 eleva provisionalmente 12 cm el remate de 160,11 m junto a la Misericordia. Perfil ajustado al terreno. Se distinguen taludes, acceso al puente y cantiles. Reparado el borde bajo los jardines y rehecho el apoyo del pavimento del conservatorio para evitar triángulos expuestos. Verificar en campo alturas, anchos y extremos de rampas.
- Enlaces peatonales al paso inferior, paseo, aceras del puente y entorno de Ameixoa. Control de cruces con pretiles y agua, separando el tablero elevado. Permanecen pendientes recorridos exhaustivos de todos los accesos, inspección a ras de suelo de cada junta y medición de FPS en GPU física.

## Pruebas y límites

Registros en audit/costa368. Ejecutar `npm test` y `node audit/litoral368.mjs`. Pasan 120 pruebas. Se actualizaron las expectativas de superficie, atlas activo, conectividad antes bloqueada del paso inferior y M231 con contraste MDT a 7,5 cm. En Ribeira 15888 triángulos sin degenerados. Alta, automática y baja exponen 0, 1125 y 6062 vértices respectivamente. Sin conflictos en 73304 muestras en planta fuera del tablero. Siete búsquedas de ruta entre 0,07 y 3,84 ms en esta ejecución. Un NPC con itinerario asignado llegó en ambos sentidos en 2121 pasos por sentido. Comprobados también San Francisco y una jornada simulada anterior al último ajuste de Noriega. La jornada registró una proximidad y cero cruces.

Chromium con renderizado por software, partida colocada inicialmente en Noriega, destinos seleccionados desde la interfaz, llegada al paso inferior y regreso a los jardines. Comparativa desde cámaras de inspección en diez encuadres con dos mareas y revisión general de dos vistas por celda. La inspección general no descarta defectos pequeños ni garantiza el comportamiento de cada NPC.

## Integración con Claude

Mantener coordenadas locales en metros, Y vertical con referencia 4,37 m, pivotes en la base y anclajes al perfil común. Priorizar remates de granito, rampas, bolardos y encuentros de estribos solo después de disponer de fotos ortogonales y medidas. Entregar GLB por tramo con extremos identificados y sin agua ni terreno. Sustituir solo el tramo visual correspondiente, conservar colisión y rutas independientes, comparar ambos extremos en alta y baja y repetir el recorrido inferior en los dos sentidos.
