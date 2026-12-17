# Misericordia Manager 0.20.0 · G6, H5 y H6

Base efectiva de trabajo en Biblioteca, Misericordia-0190.zip. La rama remota centro-f8-g8-0190 seguía en 00406ccc (0.18.0). Esta rama incorpora también los módulos necesarios de 0.19.0. Las entregas binarias y las capturas completas se conservan en Biblioteca. Abrir Misericordia-0.20.0.html en un navegador con WebGL 2.

## Registro

32 de 64 celdas intervenidas. No se asigna aprobación definitiva. H7 y H8 siguen reservadas. G6 aporta 107 plantas, H5 aporta 12 y H6 aporta 15. Los 176 volúmenes mantienen las huellas OSM, salvo 0,1021 m² de la medianera de 195079980 recortados junto a 195079978 en G5. Cada planta se asigna una vez por área máxima. registro0200.csv incluye la fracción de superficie de la mayor parte catastral solapada, que no equivale a confianza. Las alturas múltiples siguen el orden de los cuerpos en fg20.json.

En G6 se distinguen los paños con recercado rojo de Pérez das Mariñas, galerías, forja y bajos. En H5 se han adaptado las fachadas de la Praza de Lugo, los jardines y tres pasos de peatones con su zona rayada. En H6 se separan el Xulgado y sus alturas, los bloques escalonados y seis grupos de arbolado. Se conserva la rasante H y el perímetro. El terreno visible más allá del borde sur sigue sin urbanizar.

## Referencias del 17 de diciembre de 2026

- © colaboradores de OpenStreetMap, ODbL 1.0, según FUENTES.md y atlas de 0.19.0. Ejes y zonas en calles0200.csv y city.json.
- DGC INSPIRE Buildings, EPSG 25829, https://www.catastro.hacienda.gob.es/INSPIRE/Buildings/27/27067-VIVEIRO/A.ES.SDGC.BU.27067.zip . Se estiman cambios de plantas por intersección y cortes de la huella a partir de aristas de las partes. Los volúmenes menores se simplifican.
- Dirección General del Catastro, fotos de fachada OVC consultadas con fotos20.py. 120 imágenes legibles entre 129 referencias, asociadas a 125 huellas. No se redistribuyen. La foto de parcela puede representar solo uno de los frentes.
- IGN PNOA-MA, CC BY 4.0, https://www.ign.es/wms-inspire/pnoa-ma . Capa OI.OrthoimageCoverage en EPSG 25829, bbox 613070,4834980,613320,4835210 a 2000 × 1840. Contraste de cubiertas, vegetación y señalización horizontal.

Sin consulta directa de Google Earth, Maps, Street View ni LiDAR. No hay medición de desniveles, interiores, retranqueos, alturas métricas, muros, peldaños, farolas ni mobiliario a escala de parcela. Se interpretan colores, pendientes de cubierta, ventanas, balcones, galerías, accesos y bajos. Sin atribuir comercios. Se mantiene la documentación disponible en FUENTES.md sobre los 110 acuerdos. No se localizó el documento íntegro DISENO.md en la base ni en la raíz de main.

## Reproducción

npm ci, npm run build, npm test y npm run test:viario. No hacen falta datos remotos para jugar o compilar. Para recalcular, conservar ../cat.zip, ejecutar fotos20.py, fg20.py y pavimento20.py en el paquete completo con las dependencias geométricas de 0.19.0. Usar Python 3.12, Shapely 2.2, pyproj, NumPy, Pillow y py_straight_skeleton. Configurar CHROME con el ejecutable de Chromium y usar Playwright. Ejecutar python editar.py con Blender 4.3.2 y después blender -b Misericordia-0200.blend --python-exit-code 1 -P audit/blender20.py.

Las cámaras aisladas de audit/sector20.py se ejecutan con DEST=audit/pre20 antes de aplicar cambios y con audit/post20 como destino por defecto después. Ejecutar audit/validar20.py, atlas20.py y audit/lamina20.py desde la raíz de la entrega completa. El ZIP conserva los recursos de la versión precedente.
