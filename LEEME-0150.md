# Viveiro · D6 y E6 · 17/12/2026

Base b95c7d1fd96321f09fbe3120702868b802a30f66. En 109 huellas asignadas por mayor superficie hay 90 sustituciones de bloques genéricos y 19 modelos de la fila 7 conservados. Se mantiene la huella completa de cada edificio limítrofe. F6 queda sin iniciar. El atlas distingue intervención de validación local.

## Referencias y límites

- Huellas y ejes de © colaboradores de OpenStreetMap (ODbL) del proyecto. Catastro INSPIRE 27067, fichero de partes del 21/08/2026, EPSG:25829, URL de FUENTES.md. Registro por parcela en registro0150.csv y calles en calles0150.csv. 101 fotos OVC completas y ocho con descarga incompleta o no legible. La del Concello mostró parcialmente su fachada y la ampliación. Las fotos no se redistribuyen.
- PNOA-MA © IGN, CC BY 4.0, WMS https://www.ign.es/wms-inspire/pnoa-ma, OI.OrthoimageCoverage en EPSG:25829, 613140,4835250,613400,4835560 a 2080 × 2480. Vista de control local, sin mover la retícula. Guía de turismo municipal https://viveiro.gal/wp-content/uploads/VIVEIRO26-5-1.pdf página 5 para la antigua casa consistorial, reloj de sol y monumento de Pastor Díaz.
- Fachadas interpretadas con perfiles por parcela. Las plantas catastrales no equivalen a alturas medidas. Rasante, huecos, traseras, cubiertas, colores, escultura, mobiliario y alineación de aceras son aproximaciones. Sin medición exhaustiva en calle o certificación de fidelidad. No se incorporan nombres comerciales sin contrastar.
- Se conserva viario142.json como entrada. suelo15.py y cervantes15.py ajustan la sección delante del mercado, integran el paso en el asfalto y recortan las losas contra los recorridos. Sin sustituir el trazado de Cruz Roja. En la plaza se mantiene la extensión preexistente y se introducen nuevos tonos solo en E6. Cámaras de control instrumentadas en la compilación de pruebas, sin cambios de navegación.

## Reproducción

En GitHub ejecutar python recomponer0150.py o python empaquetar0150.py. En el ZIP se entrega el Blender reunido. Para compilar desde los datos incluidos usar npm ci y npm run build. Para regenerar los modelos de D6 y E6 desde fuentes ejecutar python fotos15.py y python centro15.py con ../cat.zip de INSPIRE, después python suelo15.py. Se usan shapely 2.2, numpy, pyproj, Pillow y py_straight_skeleton. No ejecutar generadores de entregas anteriores sobre esta rama.

Pruebas con npm test, npm run test:viario, python mapa_test.py, python preview.py smoke.py, python audit/tactil15.py, python audit/sector15.py. Playwright Python con CHROME apuntando a Chromium. Para Blender 4.3.2 usar python editar.py y blender -b Misericordia-0150.blend --python-exit-code 1 -P audit/blender15.py. El atlas se genera con python atlas15.py. La comparación usa las mismas cámaras con python audit/lamina15.py.
