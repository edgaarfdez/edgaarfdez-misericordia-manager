# San Francisco · 0.36.7 experimental

Base recuperable a1d5767a1fa6c92b82205fb25b439bea067e6c64 (0.36.6), hija de dfb00719557f3a8764b63a29bff6a2b3753bc3d1. Conserva rutas, portales y retorno nocturno de la reconstrucción. No acredita la recuperación de todas las fuentes 0.36.1–5. Se consultaron las decisiones 0310 y 0320, sin disponer de las 110 respuestas completas.

## Terreno y recorrido

D7 y borde E7. Sin huellas nuevas. Datos de city.json, terreno.bin, terreno.json, controles MDT50cm y MDT02, marco de la iglesia OSM 151229065 y documentación PNOA y fotográfica de SAN-FRANCISCO.md. No se pudo volver a medir sobre las fotos originales. Se conserva el modelo de un acceso frontal con balaustres de exterior/03. No se vuelve a extruir encima la representación de siete.js de los ejes 183122002 y 183975371. Los ejes OSM siguen en city.json. La correspondencia exacta de esos dos tramos con la obra actual requiere inspección de campo.

El pavimento sigue las caras del terreno y los muros cortos tienen apoyo local. Se conserva la mediana del atrio. En audit/sf367/control.csv se recogen 14 controles del grupo y M330. Los tres cambios de capa superior se miden con audit/integracion29.mjs y se comparan directamente con el MDT y el espesor de cada capa. El control de red original permanece intacto. Z474 pasa de 10,818 a 9,384 m frente a 9,286 m del MDT. M330 pasa de 13,419 a 12,929 m y Z473 de 13,408 a 13,198 m.

El perfil compartido usa 19 huellas de 34 cm, contrahuella calculada de 16,79 cm, y seis peldaños de 40 cm a la portada. Son dimensiones del modelo. El paso desde la avenida rodea los postes, con control lateral de balaustradas y pretiles en el movimiento local de vecinos. El jugador sigue el grafo con apoyo visual por huella y seguimiento elevado en el ramal.

## Reproducción

Ejecutar npm ci, npm run build, npm test, node audit/sf367.mjs, node audit/control36.mjs y node audit/aceptacion36.mjs. Se verificaron 120 pruebas generales. La prueba local compara la estructura con 63 rayos, comprueba los dos pasamanos, recorre la ruta de ida y vuelta y asigna un itinerario en ambos sentidos a un NPC con locomoción autónoma. La jornada completa se guarda en audit/sf367/jornada.txt. Los contadores de interior son muestras de ocupación.

Chromium con SwiftShader, 960 × 640. En una partida de prueba se fijó el inicio en atrio36:5 y se eligió San Francisco · puerta principal a ×10, después se volvió hacia la capilla hasta salir del tramo. La vista de puerta corresponde al HTML entregado. Las tres parejas antes/después son capturas de diagnóstico de la geometría con cámara fijada y corte cercano a 9 m del objetivo, sin ese corte en el juego. La pareja camara-inicial y puerta compara el seguimiento antes y después del ajuste en la rama.

## Integración de Claude

En Blender usar metros y acordar la conversión a glTF con Y arriba. Origen local sobre el pavimento interior en (74.22, 6.595174, 616.82) del juego. Usar mundoSF(u,v) con A = −0.23 rad. El atrio queda 1 m por debajo y la calle en y = 2.405617. La conversión a altitud suma 4.37 m. Conservar el ID 151229065, la cubierta desmontable, el convento independiente y el nodo sf:6. Separar estructura, suelo y escalera antes de sustituir la malla. Si el GLB incluye el acceso, mantener un solo generador y actualizar perfilSF, las barreras y las pruebas con las medidas definitivas.

Pendiente de contrastar el trazado lateral con fotos y medición, las juntas de color y los encuentros bajo las aceras, los zócalos del ábside y las cimentaciones de cada edificio contiguo. No se ha certificado todo el barrio ni cada trayectoria posible de NPC o cámara. El paso de la puerta es el acceso simulado existente. No se incorpora un interior ni un nuevo Blender.
