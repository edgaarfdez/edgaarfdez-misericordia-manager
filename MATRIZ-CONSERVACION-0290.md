# Misericordia Manager 0.29.0 · Matriz de conservación

Candidata de integración en `integracion/v0.29.0-astra-claude-altimetria`. Sin despliegue. El ejecutable de entrega se compila desde start.js. Los HTML antiguos sirven de referencia histórica.

## Procedencia

| Línea | Commit | Uso |
|---|---|---|
| Ancestro común | 2a32335b73707e07a1a549b4873fb10748bfabf7 | Contrato de mapa y gestión |
| Astra | 6ccb98a8572dbb821c12144c6e56ee38973ee147 | Atlas, generación territorial y edición de las cuadrículas |
| Claude | 4655b6672105e49496cf795f9d697394dc08b6ca | Red del IGN, patrimonio, paso inferior y recorridos |
| Fusión | 1b38b052c6f88f24215422ad7cb7c80eaa3f2b33 | Dos padres. El primero incluye la comprobación de la base de Astra |

GitHub devolvió tres commits propios de Astra y seis de Claude desde la base. La rama de Claude terminaba en el commit indicado en el encargo. No se incorporaron revisiones posteriores.

## Resolución de los solapes

| Archivos | Decisión |
|---|---|
| urban.js | Se conserva el procesamiento del terreno de Claude. Los generadores de Lodeiro y del este se ejecutan antes de las fachadas genéricas, con un único apoyo por edificio. Se mantienen las exclusiones de lotes sustituidos. |
| este27.js y lodeiro28.js | Cada árbol desplaza copa y tronco juntos. El pórtico de la marina usa un asiento común y mantiene las vigas rectas. Los pavimentos siguen la triangulación de Claude. |
| editar.js | Conserva las exportaciones 27 y 28 en espacio de modelo. La exportación de mundo se hace en audit/extraer29.py y audit/blender29.py. |
| package.json y package-lock.json | Versión 0.29.0, dependencias fijadas de Claude con fflate y unión de las pruebas originales y nuevas. |
| README.md | Instrucciones de integración. Los originales se guardan en originales/astra y originales/claude. |
| Misericordia.html y HTML numerados | Se recompila el HTML activo. Se preservan los dos ejecutables 0.28.0 en raíz y originales/claude. |
| Pruebas-0.28.0.txt | La raíz conserva Astra y originales/claude conserva Claude. Las pruebas nuevas tienen su propio registro. |
| blender-0280 | Partes 00 a 05 y SHA de Astra en raíz. Las 9 partes y SHA de Claude se conservan juntas en originales/claude. El nuevo archivo se genera abriendo el de Astra y reconstruyendo la geometría de máxima resolución del juego. |

## Territorio

Se conserva el contenido exacto del atlas de Astra. Hay 43 de 64 celdas intervenidas (67,1875 %), incluidas las 7 perfeccionadas. Los 752 identificadores tienen un único propietario. Un identificador censado no equivale a una fachada terminada.

| Estado | Celdas |
|---|---|
| Perfeccionadas | A1 A2 A3 B1 B2 B3 C3 |
| Intervenidas | A6 A7 A8 B6 B7 B8 C1 C2 C4 C5 C7 C8 D3 D4 D5 D6 D7 D8 E3 E4 E5 E6 E7 E8 F5 F6 F7 F8 G5 G6 G7 G8 H5 H6 H7 H8 |
| Pendientes | A4 A5 B4 B5 C6 D1 D2 E1 E2 F1 F2 F3 F4 G1 G2 G3 G4 H1 H2 H3 H4 |

## Controles por conjunto

| Área | Evidencia y alcance |
|---|---|
| Misericordia y Casa de Hermandad | Se conserva el modelo, sus grupos interiores y el anclaje rígido. Apertura y reposición de cubierta. |
| Puente | Se mantiene la geometría de los dos niveles de detalle salvo el hueco del túnel. Se aplica el perfil longitudinal suavizado del MDT en cada vértice compartido y no en el primer vértice de cada triángulo. Las cimentaciones bajo el agua conservan sus cotas. |
| Paso inferior y Noriega Varela | Se mantiene el túnel bajo el tablero a 2,733 m de cota en la muestra central. Pruebas de rayos sin obstáculos, dos niveles y rampas. Se sustrae la sección de doce segmentos de la bóveda directamente en las dos mallas del estribo. Los ocho escalones del quiosco ascienden hacia la plataforma y tienen apoyos. |
| Carlos V | Puerta rígida. Viario y corredor de ida y vuelta sin contactos en las pruebas geométricas de modelo. |
| Praza Maior y Pastor Díaz | Se mantienen los ajustes de la plaza y del monumento. Se muestrean los perfiles de ambas vías. |
| Santa María | Cinco mallas de interior construidas. Apertura y cierre sin activar primera persona. |
| San Francisco | Escalinata adaptada, atrio, convento y claustros. Prueba independiente de su cubierta. |
| Concepcionistas y Lourdes | Se conservan estructura, cubierta, gruta, huerta y entorno. Sin segundo bloque genérico. |
| D8, E8, A8 | 46 huellas, 41 modelos específicos y 5 conservados, 58 cuerpos, 43 ejes y 16 copas comprobadas en planta. |
| A6, A7, B6 | 7 huellas y 7 cuerpos, 27 ejes y 14 copas comprobadas en planta. |
| Bordes | Se verifican aristas compartidas en las pruebas 21, 22, 27 y 28, continuidad de la red y ejes de las seis celdas más recientes. |
| Recorrido | 5.437 muestras del trazado cerrado de 1.347,45 m. Mayor cambio de altura entre muestras consecutivas de hasta 25 cm de distancia, 3,9 cm. Los siete tramos analíticos de Claude mantienen su partición provisional. |
| Gestión | Se conservan economía, guardado, inventario, temporadas, presupuestos y deuda. Las 18 pruebas de gestión pasan. |
| Exclusiones | Sin cambios de perímetro, nuevos menús, estudios escultóricos ni controles de primera persona. |

## Precisión y límites

Se reutilizan los bytes de terreno.bin y terreno.json de Claude. Se trabaja en ETRS89 / UTM 29N, EPSG:25829. El origen vertical del juego corresponde a 4,37 m de altitud ortométrica. Los ejes de Blender son X = x, Y = −z y Z = y, en metros. Se conservan las fuentes y licencias detalladas en FUENTES.md y LEEME-0280.md.

La medición de la geometría dibujada frente a los 367 valores de referencia archivados da un error absoluto medio de 0,220 m respecto al MDT50cm y de 0,191 m respecto al MDT02. El máximo frente al MDT50cm es de 7,013 m. La muestra M273 de C6 cae bajo una edificación y Claude la identificó como artefacto del modelo provisional, cubierto con MDT02. Se mantiene la sustitución. Los GeoTIFF originales no están en GitHub. Al perder la conexión local no se repitió el procesado de los rásteres. La comparación emplea las cotas originales de control registradas por Claude.

Las 48 edificaciones específicas de las seis últimas celdas conservaron en la prueba de lote 233.125 vértices por encima de la base con un desplazamiento vertical común por inmueble. Se comprueba contacto y altura libre por lote. Es una prueba geométrica, sin certificar todos los umbrales, colisiones o fachadas en ladera. Se mantienen las limitaciones de cartografía e interpretación de los originales.

Las pruebas que esperan exactamente 27 y 24 celdas pendientes tienen adaptadores para el total actual de 21. Sus condiciones geométricas se mantienen. Las pruebas de conservación histórica, apertura, geometría, rendimiento y Blender 27 y 28 se ejecutaron también en las bases originales. La primera comprobación de los controles confundía superficie transitable con terreno bajo las rampas. Al comparar cada nivel con su referencia, la desviación máxima en los 367 valores de alt_red fue de 2,94 mm. El registro de pruebas distingue el rendimiento de dibujo sincronizado del tiempo entre callbacks del navegador.

## Blender y correspondencia

El maestro se abrió desde las seis partes de Astra tras verificar SHA256. Se conservó la estructura de colecciones y se grabó el inventario original en un bloque de texto. Las mallas del modelo plano se regeneraron desde los generadores y la escena del juego para evitar duplicados. Hay 912 mallas en la nueva organización frente a 4.565 en la antigua. Las piezas agrupadas en el juego se editan por malla o seleccionando sus caras. Se mantienen separadas las 48 parejas de fachada y cubierta de las dos operaciones más recientes. Las texturas procedurales y los sombreadores de WebGL no se trasladan literalmente a Blender. La representación utiliza colores de vértice.

Al reabrir el archivo con Blender 4.4 se verificaron los 6.509.232 vértices contra sus coordenadas exportadas, las matrices de transformación y los recuentos de caras. La malla Terreno_MDT se oculta en la vista inicial para que no cubra túneles ni pavimentos. Se puede mostrar desde el listado de objetos. Los 367 rayos contra esa malla difieren de la función suelo del juego como máximo en 0,000091 m. La comprobación histórica de Claude, sobre 257 puntos fuera de edificios y contra la superficie dibujada con capas adicionales en 0.28.0, da P95 de 0,163 m y máximo de 1,498 m. Son comparaciones distintas.

Hay 752 centros registrados, 727 identificadores asociados directamente a mallas y 25 representados solo mediante referencias de inventario o conjuntos agrupados. Ocho centros no intersectan la red recortada. Usan sus X/Z originales y la cota de suelo de la red numérica, sin extender el terreno. Se registran en el archivo de pruebas. El control de contacto no encontró lotes individuales con separación mínima mayor de 5 cm o altura libre máxima inferior a 10 cm.

## Reproducción

- Con Node 22, ejecutar npm ci, npm run build, npm test y npm run test:viario. El ZIP ligero contiene código, datos procesados y pruebas. El completo añade el HTML, imágenes y evidencia de ejecución. Las pruebas que dependen de capturas antiguas, maestros o versiones anteriores deben ejecutarse con las fuentes correspondientes.
- Para reproducir la exportación en el repositorio, concatenar en orden blender-0280/parte-* en Misericordia-Viveiro-0280.blend. Verificar blender-0280/sha256.txt. Ejecutar python audit/extraer29.py y python audit/blender29.py con Python 3.11, Playwright, Chrome WebGL2, NumPy 1.26.4 y bpy 4.4.0 en una copia de trabajo aislada. El exportador genera archivos temporales de diagnóstico. Las fuentes de la red se identifican en altimetria/terreno.json.
- Las 69 capturas equivalentes proceden del juego, con el vehículo y la guía de recorrido ocultos. La comprobación cruzada del juego de Astra con la batería de Claude marcó la ausencia de Xardins_Noriega_Varela y Huerta_Concepcionistas en el original de Astra. Ambos elementos se detectan en la versión unificada.
- Las imágenes de las dos bases se tomaron desde las revisiones fijadas. La columna de integración, el maestro, los perfiles y las vistas de detalle usan la versión con el paso ya recortado físicamente.
- Se corrigió una separación vertical de hasta 0,332 m respecto al desplazamiento previsto del vehículo. Se mantiene la parametrización original y se consulta la rasante en cada posición. La prueba compara el recorrido en planta con la curva previa en 5.401 puntos. El ensayo en navegador comprueba siete posiciones con la cámara ya existente.
- Las pruebas se hicieron con SwiftShader en Linux. No hubo acceso a GPU física ni a un móvil real. No se certifica el rendimiento en esos dispositivos.

## Rendimiento medido y recuperación

Mismo ejecutor Linux, Chrome, SwiftShader, 1100 × 700, calidad media con sombras. Mediana de cinco dibujos sincronizados tras dos de calentamiento. Una medición de carga por versión. El tiempo incluye la lectura de un píxel. Esta medición no predice la tasa de fotogramas de un teléfono.

| Vista | Astra 0.28.0 | Claude 0.28.0 | Integración 0.29.0 |
|---|---:|---:|---:|
| Carga instrumentada | 9,90 s | 9,94 s | 10,62 s |
| Capilla | 1.326 ms | 1.292,8 ms | 1.290,2 ms |
| Puente | 470,8 ms | 568,2 ms | 548,6 ms |
| Casco histórico | 781,1 ms | 1.379 ms | 1.392 ms |
| General | 762,9 ms | 1.442,5 ms | 1.508,7 ms |
| Marina | 513,3 ms | 832,6 ms | 910,6 ms |
| Triángulos en vista general | 298.057 | 825.782 | 854.282 |
| Memoria JS en vista general | 146,7 MiB | 240,2 MiB | 234,7 MiB |
| Llamadas en vista general | 75 | 79 | 79 |

El coste de dibujo de la vista general aumenta un 4,6 % frente a Claude y un 97,8 % frente a Astra. El mayor incremento se observa entre las dos bases originales. La integración añade 28.500 triángulos respecto a Claude y conserva sus 79 llamadas de dibujo. La marina requiere un 9,4 % más de tiempo que en Claude. En la vista general se mantienen 161 materiales visibles, 16 texturas y 29 programas frente a Claude. El uso de memoria JS en una toma puntual fluctúa con el recolector de basura y no es una medida de VRAM. La aplicación conserva los niveles de detalle y la selección por distancia.

La ejecución final de las 35 pruebas de Node, la apertura, el viario y las pruebas de patrimonio corresponde al commit 250c36a1e75081ec4b1a618a6ca7e40e479be84f. Los cambios posteriores corresponden a capturas, documentación y empaquetado. El paquete ligero debe producir el mismo SHA256 de HTML en la comprobación de recompilación.

| Control | Ejecución de GitHub Actions |
|---|---|
| Capturas originales de ambas bases | [50360977418](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/actions/runs/50360977418) |
| Históricos de Astra | [Trabajo 155366299679](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/actions/runs/50362035000/job/155366299679) |
| Maestro y perfiles | [50364997158](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/actions/runs/50364997158) |
| Pruebas y rendimiento finales | [50364997158](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/actions/runs/50364997158) |
| Vistas de detalle | [50364997158](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/actions/runs/50364997158) |
| Actualización de la columna integrada | [50365087854](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/actions/runs/50365087854) |
