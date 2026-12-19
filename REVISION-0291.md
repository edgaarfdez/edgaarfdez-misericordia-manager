# Misericordia Manager 0.29.1 · Candidata técnica del 19 de diciembre de 2026

**Zona abierta.** Sigue pendiente la aprobación visual de Edgar. Se mantiene la cobertura de 43/64 (67,19 %). Las siete etiquetas históricas de «perfeccionada» se conservan en el atlas sin otorgar una nueva validación. No hay un porcentaje defendible de fidelidad arquitectónica ni de finalización. No se ha tocado la aplicación oficial, main ni el perímetro.

## Recuperación y procedencia

La rama de GitHub astra/v0.29.1-misericordia-definitiva parte de 51fe39f y contiene el desarrollo en cadd8a9. La copia de trabajo procede de c9f96a2 y el código local está en decbf82. Historias diferentes. La rama remota de integración y la local de 0.29.0 se mantienen intactas. En la copia local se conserva la cota de los claustros. De GitHub se han recuperado recorrido29 y puente29, los peldaños de Noriega y las seis pruebas de integración. No se ha desarrollado una fase nueva del puente.

No llegó adjunto el HTML en el mensaje. Existen tres huellas SHA256 distintas de la 0.29.0. El HTML de salida local comienza por 6a365e0e, el de cierre por 38973add y el del manifiesto remoto por a46bde93. Las mediciones A/B usan el cierre local de 0.29.0. El fichero de cubiertas remoto asignaba 5,5 por el factor de apertura como altura absoluta. Se recuperó la suma con la altura inicial del cierre local. Esto prueba el defecto del código remoto, sin atribuirlo a todas las copias del HTML.

## Nueve incidencias

|Foto|Intervención y evidencia|Pendiente|
|---|---|---|
|1|Nave con faldones unidos, alero de espesor definido y cumbrera. Se conserva la pendiente. Pizarra más oscura y mate. Se mantiene la elevación al abrir y cerrar.|Verificar el encuentro de la cabecera con la nave desde arriba y el acabado en WebGL2.|
|2|Cinco coches. El asfalto y el borde recortaban el fondo de la batería definido en viarioP0.py. Se recupera el rectángulo de 5,30 m y la separación de 2,52 m. Cada coche se orienta como una sola pieza a partir de las cuatro ruedas. Se ajustan biseles, luces, espejos y pilares.|Comprobar el ancho libre de circulación y el acabado visual a ambos niveles de detalle. La plaza es la del generador, sin nueva medición de campo.|
|3|Sin cambiar. El generador de jardín contiene siete trazados con reja.|Vista con los dos extremos del muro señalado y la calle contigua.|
|5|Se elimina en la sacristía el solape entre una cubierta a dos aguas y una pirámide. Los nuevos faldones comparten aristas. La prueba examina también los anexos.|Identificar el inmueble de la foto 5. No se presupone que sea la sacristía.|
|6|Se corrige el apoyo del terreno. El eje peatonal 625734714 queda libre de esa capa en las 71 muestras.|Medir ancho y bordillos en la acera enfrentada y comprobar los extremos. La muestra del eje no valida toda la sección.|
|7|Vivienda conservada. No se cambió su orientación ni se inventaron cierres.|Fotografía frontal y lateral derecha con la esquina de la calle y el acceso a la finca.|
|8|Sin reconstruir. El generador presenta una isleta alargada entre (-42,21.5) y (-23,26.1). La cartografía de cuatro ramales tampoco identifica un círculo único.|Ortofoto o vista general actual con la casa roja y los dos pasos. Mantener el requisito de círculo sin árboles.|
|9|El césped se proyecta en la red local del MDT. En el eje 395907284 tapaba 141 de 145 muestras y ahora ninguna. No se ha retocado el MDT. Se conserva la traza viaria.|Revisar el paseo, la farola y ambos cerramientos con imágenes desde las dos orillas de la calzada.|
|10|Ajustada la malla a postes verdes de 7 cm. Se reservaban 42 cm, como en los pilares de ladrillo.|Los trazados de urbano25.js y tramos.js terminan en (50.2,152.66) y (82.43,135.33). La separación de unos 36,6 m requiere confirmar accesos y si pertenecen al mismo recinto. No se cerró a ciegas.|

## Inventario y fuentes

Inventario parcial de 64 registros. Hay 23 edificios por centroide, 17 farolas, 10 bancos, una fuente, 5 coches y 8 ejes. Los 49 registros pendientes de referencias no se certifican como correctos. Dos registros de edificios tienen ajustes parciales, cinco coches tienen corrección geométrica y ocho ejes tienen medición. No se certifica ninguna reconstrucción completa ni ninguna incidencia cerrada visualmente. Las unidades no equivalen a mallas ni a cuadrículas. Las columnas de estado originales del atlas pertenecen a la versión anterior.

Los puntos de intervención de capilla, sacristía, anexos, aparcamiento y malla identifican B1, C1, C2 y D3. Los ejes de comprobación atraviesan también A2, A3, B2, B3, C3 y D2. Las muestras no suponen ampliar la cobertura. El terreno del sector se adapta por vértice, los coches por plano de apoyo, los edificios conservan las cimentaciones de la integración y las plataformas y los muros de contención no se han certificado de nuevo.

Se han usado las capturas locales de las 10.19.16 y 10.19.59, Capilla_de_la_Misericordia_@_Viveiro.jpg (frontal sin fecha verificada), Comparativa-Urbano-0250.jpg y Comparativa-Parque-Misericordia-0250.jpg (históricas del juego). La fotografía frontal documenta las dos puertas, la espadaña y la fachada blanca anexa, sin mostrar la cubierta completa. Las otras siete capturas de la Biblioteca se localizaron por nombre, sin acceso a los píxeles. La documentación de 0.25.0 reconoce un desplazamiento de 7 m del parque que se mantiene pendiente de contraste. Faltan vistas acotadas del parque, trasera, patios, local de ensayo y dependencias interiores. No se añadieron imágenes ni objetos litúrgicos.

Datos del proyecto en FUENTES.md, LEEME-0250.md, planta.json, geo/atlas.py, atlas.geojson, city.json, viarioP0.py, viario20.json y altimetria/terreno.json. IGN/CNIG MDT50cm y MDT02, OSM y Catastro según los créditos originales. No se obtuvo una ortofoto actual nueva ni una comprobación independiente de Street View.

## Ensayos y coste

44/44 pruebas locales en tests.txt. Incluyen gestión, almacenamiento, 367 controles, 5.401 posiciones del recorrido, cubiertas, elementos patrimoniales y 20 apoyos con desviación vertical máxima de 4,4 mm. En la primera iteración apareció una diferencia fuera del ámbito en Z531. Se evitó partir los triángulos ajenos al aparcamiento y se conservó el umbral original. Una segunda prueba independiente de ejes con 712 muestras pasa. Los CSV Ejes comparan la superficie base superior con el césped del sector a intervalos máximos de un metro. Un campo vacío indica que no hay césped en esa posición. No mide la anchura ni detecta todos los obstáculos.

El GLB de salida 0.29.0 tiene 1.936.021 triángulos y el cierre local 1.936.593. El nuevo modelo tiene 1.945.082 (+8.489 respecto al cierre, +0,44 %), 827 mallas y 94.160.916 bytes. El HTML pasa de 8.236.559 a 8.240.053 bytes. Son medidas de tamaño, no de FPS. Faltan medición de cuadros, memoria gráfica, zoom, rotación, calidad, consola, partida real y capturas WebGL2. El entorno bloqueó Chromium, el servidor local y la navegación file. No se han sustituido capturas de juego por renders. El GLB de inspección no incluye todos los interiores ni sombreadores. No se ha generado ni comprobado el .blend nativo.

## Reproducción

Con Node 22 ejecutar npm ci, npm run build y npm test. Ejecutar node audit/viario291.mjs Ejes-0291.csv --comprobar y python3 audit/atlas291.py . para reproducir los registros. Para el modelo ejecutar node audit/modelo29.mjs Viveiro-0.29.1.glb. El auxiliar para Blender queda sin probar y requiere una sesión nueva con blender --background --factory-startup --python audit/blender291.py -- Viveiro-0.29.1.glb. El flujo de integración no ha devuelto ejecución verificable. No promover la candidata.
