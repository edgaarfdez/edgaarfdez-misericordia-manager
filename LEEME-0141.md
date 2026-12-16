# 0.14.1 · P0 de viario · 17 de diciembre de 2026

Base recuperable en operacion-puente-0140, commit 23f9f0b6d4a907ccbc7c71c61674057837269ca1. Sin expansión territorial. Se mantienen atlas, capilla, itinerarios, cámaras y simulación. La ampliación sigue suspendida. No se recibió la captura del parte. Falta validar su posición y encuadre con Edgar.

## Evidencia

El bucle de urban.js de la 0.14.0 emitía un rectángulo por tramo, con calzadas y sendas a H + 0,04. En los giros dejaba cuñas y en los cruces generaba caras competidoras. El corte local de tramos tampoco coincidía con el viario dibujado por district.js y jardin.js. En la primera columna numérica de audit/solapes0141.csv se mide solo la intersección de las dos familias de rectángulos del bucle global en terreno plano, dentro de cada celda. La cifra mide conflicto potencial de profundidad, no píxeles visibles. Hay 18 celdas con área positiva. D3 concentra 327,812 m² y D4 otros 79,981 m².

En D4 y E5 los remates de ribera de marina14.js invadían el tablero. El filtro por punto medio descartaba tramos completos y dejaba otros en mitad del acceso. Las marcas se pintaban con cajas independientes. En D4 el nodo de cruce generaba además un semáforo en el eje. Se conserva la reubicación lateral estimada de la corrección de acceso. Los suelos generales usaban colores por vértice, sin mapas UV que pudieran explicar los recortes. Se han contrastado los fallos en vistas cenitales, oblicuas y rasantes. No hay certificación de fidelidad de cada elemento del municipio.

## Cambios

viarioP0.py reúne las líneas de city.json, los patios y el paseo de paseo12.json, las marcas de aparcamiento y bancos de ribera de ribeira14.json y los polígonos locales extraídos en jardinesP0.json. Ajusta la sección de los accesos al eje de ponte14.py y sustrae la huella del tablero del cantil. Une las calzadas, reserva las isletas, recorta las sendas, inserta la pintura y genera una sola partición a precisión de milímetro. Cada cara tiene un único material. Los bordillos tienen caras verticales. La pendiente se corta en su línea de cambio. La precisión numérica no representa precisión topográfica.

urban.js, jardin.js, district.js, tramos.js, exterior.js y marina14.js dejan de emitir sus superficies sustituidas. El juego y editar.js leen la misma malla mediante viarioP0.js. Se conservan las entradas históricas para reconstrucción. compactar.mjs comprueba en compilación que los datos descomprimidos son idénticos. Se agrupan triángulos por cajas completas para descartar solo lotes fuera del volumen visible. Las cámaras no cambian.

## Reconstrucción y control

En un checkout de GitHub, ejecutar python recomponer0141.py para recuperar el Blender o python empaquetar0141.py para reconstruir el ZIP con Blender y las imágenes. Las partes llevan SHA-256. El ZIP de entrega ya incluye los ficheros reunidos.

Usar npm ci y npm run build. Para regenerar los datos desde la raíz, ejecutar python viarioP0.py con Shapely 2.1 o superior, numpy y pyproj. Antes de cada entrega territorial ejecutar npm test, npm run test:viario y repetir las vistas. Para las pruebas gráficas usar Playwright Python con Chromium en CHROME, y Pillow. Ejecutar MOV=1 DEST=audit/finalP0/ python audit/hotfix.py, python audit/movimientoP0.py y python audit/compararP0.py. Las vistas base proceden del mismo guion ejecutado en la raíz de la 0.14.0. Para el modelo ejecutar python editar.py con Blender 4.3.2 y después blender -b Misericordia-0141.blend --python-exit-code 1 -P audit/blender14.py.

## Fuentes y límites

© colaboradores de OpenStreetMap (ODbL), cartografía catastral del proyecto y ortofotografía PNOA-MA del IGN, CC BY 4.0, consultada como referencia mediante https://www.ign.es/wms-inspire/pnoa-ma (OI.OrthoimageCoverage, EPSG 25829, ventanas 612560,4835350,612990,4835760 y 612820,4835230,613225,4835510). No se redistribuyen ortofotos. Las isletas, anchuras secundarias, cebreados y pasos son aproximaciones visuales. La revisión de 64 celdas es geométrica. Las capturas son de zonas de control. Las pruebas no descartan defectos ajenos a la partición, como encuentros con objetos antiguos en puntos no inspeccionados.
