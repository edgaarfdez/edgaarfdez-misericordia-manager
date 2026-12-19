# Misericordia Manager 0.29.3 · candidata de revisión
19 de diciembre de 2026 · Misericordia y puente de Viveiro

Base remota 4010561a8c49c70c08944db11c50107996adaecb. El HTML original en el repositorio local 9f0f64e y en GitHub comparte el objeto 6f932b5cb39dbd7ad2ccf487288ce1647af56afc. Rama astra/0293-misericordia-puente. Código local 761d854. No promover la candidata a producción.

## Inspección
Comparativas-0.29.3.jpg muestra nueve pares con la misma cámara en ambas versiones. Son proyecciones ortográficas del GLB con luz direccional de inspección y agua simplificada. No reproducen los sombreadores del juego. Encuadres elegidos según REVISION-0292 y el modelo, sin disponer de los píxeles originales de las siete fotos.

1. El paño escolar se ve unido en el ángulo examinado. Se mantiene la solución 0.29.2. Pendiente corroborar trazado y accesos con imagen de calle.
2. En la bifurcación se interpola la ladera entre las calles respetando el apoyo de la casa granate. El primer ensayo afectaba a M032 y M092. Se corrigió sin cambiar las pruebas. Persisten facetas visibles en el talud. Falta resolver la transición completa sin cambiar la cota bajo la casa.
3. Ampliada la zona de rasante común por el lado de la ría. Se conserva terreno.bin y la planta de las calzadas.
4. El acceso y el arranque del tablero comparten un perfil cúbico entre las estaciones 289,88 y 336 obtenido de medias y tangentes del MDT. La vista lateral muestra una unión más regular junto al paso. Pendiente inspección a ras del bordillo.
5. Se añade una acera continua sobre el lado de la ría entre los quiebros de city.json (-39,50 / 135,17) y (-63,92 / 310,40). Se prolonga la plataforma hacia el agua sin recortar asfalto. Ancho de proyecto de 1,52 m tomado de viarioP0.py con transición a los 1,62 m de ponte14.py. Es una interpretación provisional del espacio disponible y requiere contraste con la costa real.
6. Muro con cuerpo, remate y testeros en margen292.js. Se emplean las secciones previas de 0,41 y 0,56 m y 0,32 m de resalto sobre la acera. No hay medición de campo. Revisar quiebro del paseo, extremos y mareas.
7. Se conserva la finca y se inspecciona desde varias orientaciones. Holgura mínima muestreada a la huella de 0,445 m descontando la albardilla. No certifica vuelos ni la separación real. Parte del perímetro queda oculta por tejados.

Se han usado las fuentes locales IGN MDT50cm y MDT02, la planta de city.json, manzanas.json y las lecturas PNOA archivadas en ponte14.py. No se consiguió una referencia actual de Google Maps o Street View que permita certificar medidas. No se han ampliado las cuadrículas.

## Reproducción
Con las dependencias de package-lock.json ejecutar npm ci, npm run build, npm test, node audit/cierre292.mjs, node audit/viario291.mjs Ejes.csv --comprobar y node audit/modelo29.mjs Viveiro-0.29.3.glb.

47 de 47 pruebas en 6,06 s. Máximo frente a alt_red de 0,00294 m en 367 controles. Ocho ejes con 712 muestras libres. La media absoluta de segundas diferencias cada metro respecto a 0.29.2 pasa de 0,84 a 0,22 mm en el perfil de acceso y de 64,19 a 76,69 mm en la bifurcación. Esta última métrica empeora y la foto 2 sigue abierta. Los controles incluyen cubierta, vehículos estáticos y boca del túnel. Las vistas de conjunto no descartan todos los objetos flotantes ni colisiones.

GLB 2.0 de 94.507.712 bytes, 826 mallas, 1.953.772 triángulos. Lectura independiente de buffers, índices, coordenadas finitas, colores y 64 sectores. Sin importación nativa en Blender. No incluye todos los instanciados ni materiales dinámicos. HTML de 8.247.292 bytes idéntico al incluido en el ZIP. Integridad del ZIP comprobada con unzip.

La ejecución local de Chromium, el servidor HTTP y el protocolo local de Chrome quedaron bloqueados. Se preparó audit/web293.py para WebGL, capturas, noche, tejados, consola y cadencia de fotogramas en Actions. Las mediciones de Node no equivalen a FPS. Falta comprobar la marea a ambos extremos y la iluminación en el juego.
a3aa2485693b1bfa550be59f12fe12ceb696d4f04b94b467f656d87970624bc4  Misericordia-0.29.3.html
33ecc3b1f3f41c4be4885ecb6bf0082e9c443694251b6603c5739e897b150b24  Misericordia-0293-Codigo.zip
cf9fedeac405e90f9ba854e17b91d9e02ca74f9ecb91f7fd80bcc792eaf16b7f  Viveiro-0.29.3.glb
4250b56360f8da4e715993c0aef221b19ac60ecb486bcde9738cb19a6f8797ad  Comparativas-0.29.3.jpg
