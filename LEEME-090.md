# Misericordia 0.9.0
Abre Misericordia.html con WebGL 2. En Capas → Explorar Viveiro, elige C1, C2 o B1.
Compilar con Node 22, npm ci y npm run build. Ejecutar npm test.
Para vistas y pruebas, CHROME debe apuntar a Chromium. Instalar Playwright para Python, ejecutar python mapa_test.py y python preview.py smoke.py. Para comparar, crear ../after/ y ejecutar python audit/compare.py. 
Geometría en generar.py (Python 3.12, shapely 2.2.0 y py_straight_skeleton 0.1.0) → manzanas.json y viario.json. Ejecutar python generar.py antes de recompilar si se modifican las plantas. Los perfiles de fachada se implementan en barrio.js. El modelo Blender es un derivado de edición local sin sincronización inversa, con el conjunto de la capilla y el barrio, sin el casco urbano lejano. Exportar con python editar.py y Blender 4.3.2.
 
Fuentes de contraste visual, sin incrustar las fotos
- Ortofoto PNOA-MA © Instituto Geográfico Nacional de España, CC BY 4.0, servicio https://www.ign.es/wms-inspire/pnoa-ma . Retícula EPSG:25829, esquina NO E 612650 N 4835750, escala de dibujo 3,44 px/m.
- Dirección General del Catastro, INSPIRE Buildings 27067 Viveiro, extracto 21/08/2026 y fotos de fachada OVC (incluye tomas de 2014). Consulta por parcela con datos.py y el ZIP de edificios indicado en FUENTES.md. Interpretación propia, sin valor catastral. C1, C2 y B1 incluyen piezas que cruzan los límites y se han prolongado los edificios contiguos para no cortarlos.
- Se conserva la base OpenStreetMap © colaboradores, ODbL 1.0, así como el MDT de IGN. Véase FUENTES.md. Los niveles habitables y los desvanes se interpretan por la fachada. No hay medición LiDAR nueva. Traseras, ventanas sin foto, pendientes, mobiliario, arbolado y pavimento aproximados. Sigue pendiente la validación a pie de calle.
