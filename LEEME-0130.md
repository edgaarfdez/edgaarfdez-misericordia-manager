# Misericordia Manager 0.13.0 · Oeste y norte

Base tramos-0120, c9615e95cedde74b0fce66ef8210f51017e7740e. El árbol de origen 5803fd396bcd81fae6d21886ff68a56790e92b60 coincide con el verificado en GitHub. Abrir Misericordia-0.13.0.html con WebGL 2 y seleccionar Capas → Explorar Viveiro.

Se mantienen plantas, alturas sin nueva medición, perímetro, 752 asignaciones y capilla. Véanse registro0130.csv, registro0120.csv y RUTA.md. Se intervino en perfiles y elementos concretos. Los edificios compartidos se conservan completos. A3 y B3 carecen de edificios propios. C1, C2, C7, D7 y E7 quedan fuera del encargo.

- A1 y A2. Secciones laterales acristaladas, miradores, frentes de locales, esquina de balcones rojos, remates de pizarra, franjas escolares y estacionamientos.
- B1 y B2. Se retira una copa duplicada, se articulan portales, bajantes, cornisas y el frente residencial. Plazas ocupadas y pistas con líneas, porterías y pavimento diferenciado.
- A3, B3 y C3. Arbolado escolar, follaje instanciado en primer plano, juntas del paseo, coronación de la ribera y detalles del instituto. El Blender emplea copas macizas. Sin intervención en el agua ni el puente.

## Evidencia y límites
16/12/2026. PNOA-MA © IGN, CC BY 4.0, https://www.ign.es/wms-inspire/pnoa-ma OI.OrthoimageCoverage EPSG:25829 612580,4835490,612960,4835860 a 1520 × 1480. Fotos OVC disponibles en el trabajo previo por referencia de parcela, algunas parciales, y extracto INSPIRE Buildings 27067 del Catastro. © colaboradores de OpenStreetMap ODbL 1.0. Ver FUENTES.md. No se incluyen las fotos. Sin Street View, LiDAR nuevo ni inspección física. Las fotos no cubren todos los alzados. Posición de coches, elementos de pista, materiales, vegetación, traseras, cubiertas y detalles de fachada son estimaciones. Hay diferencias de alineación entre ejes OSM y ortofoto. Sin certificación individual de pendientes, solapes o accesibilidad. La especificación íntegra de 110 decisiones no figuraba en el árbol de partida.

## Reproducción
npm ci, npm run build, npm test. Copiar Misericordia.html a Misericordia-0.13.0.html. Los datos se incluyen. Para recalcular pulido.json usar python pulido.py con Shapely, NumPy y PyProj. Con CHROME apuntando a Chromium y Playwright instalado, ejecutar python atlas13.py, python mapa_test.py, python preview.py smoke.py y python editar.py con Blender 4.3.2. Para la comparación ejecutar audit/pulido.py en la base y la versión nueva con DEST=audit/pre13/ y DEST=audit/post13/ respectivamente, guardando la salida en log.txt de cada directorio. Reunir las dos series y ejecutar python audit/lamina13.py. Cámaras de calle solo para auditoría.

## Consolidación y verificación
Rama consolidacion-oeste-norte-0130. Se conserva el trabajo del commit 703dbc2, hijo directo de c9615e9. En GitHub ejecutar `python empaquetar0130.py` para reunir las partes verificadas del Blender, incluir las capturas y crear Misericordia-0130.zip. El ZIP distribuido ya contiene el modelo y las capturas. El HTML versionado y Misericordia.html son idénticos.

Se han revisado 29 referencias fotográficas OVC del proyecto. El chaflán rojo 2736716PJ1323N recibe carpintería y una banda de remate. Se han añadido recercados, persianas y cierres comerciales estimados en los frentes altos de A1 y A2. Se han corregido las ruedas de los 11 coches. No se asignan nombres de negocios ni se infieren nuevas alturas. Los cuatro registros de B1 carecen de foto vinculada. No se recuperó una ortofoto nueva. Se reaprovecha la lectura de PNOA de pulido.py. El entorno acaba en el perímetro existente, visible al fondo de algunas cámaras.

Ejecutar `python audit/validar13.py` con las capturas del ZIP. Se controlan las huellas de estacionamiento, la propiedad de las 33 edificaciones y los ejes heredados del paseo y ribera, con tolerancia de 1 mm por redondeo de coordenadas. El extremo del eje del paseo excede el límite en 0,46 mm. No se ha movido. En Blender ejecutar `blender -b Misericordia-0130.blend --python-exit-code 1 -P audit/blender13.py`. La prueba de área se restringe a las 24 mallas de tramos y paseo. Los cambios conservan los módulos de gestión, el perímetro y el modelo de la capilla.
