# Misericordia Manager 0.29.2 · candidata de revisión

19 de diciembre de 2026. Rama astra/0292-cierre-puente. Base local ff2eca3e6460519dd5dcd8fb11cc0d354e3df15e. Referencia remota de la 0.29.1 b5e73b9b9aa8a6a88e38f2e71c31b84a5e95c2dc. No promover sin inspección visual.

## Intervenciones y límites

1. jardin.js prolonga el mismo paño del colegio desde (62,634 / 115,968) hasta la cara interior del tramo de ladrillo (71,668 / 140,969). No se mueve el portón. Se infiere la continuidad de las dos alineaciones. Pendiente comprobar accesos en calle.
2. altimetria.js y rasantes292.mjs ajustan la red compartida de 3 m sobre la bifurcación y el acceso. El promedio triangular del perfil IGN se obtiene sobre los ejes, con transición al terreno. En la vía inferior se prolonga la tangente de la recta local. Se conserva la planta del viario. Pendientes las juntas frente a la casa granate, esquina trasera, vegetación y pasos. El perfil, pendiente y apoyo originales de ALT siguen midiendo el terreno de referencia.
3 y 4. La vía de margen y el tablero tienen generadores distintos. Corregida la rasante del acceso hasta la transición al tablero, que conserva su perfil independiente. Pendientes la inspección de la junta y el paso en el estribo.
5. Se conserva el pavimento disponible. En viarioP0.py el recorte de la plataforma contra la ría deja tramos sin anchura útil. No se ha estrechado la carretera ni desplazado la costa para ganar acera. Pendientes sección de acera y altura real del pretil.
6. urban.js, margen292.js y marina14.js sustituyen la cara simple y el tramo condicional del puerto por fábrica con volumen, ingletes y coronación en la base común. Línea de city.json entre (-164,94 / 44,05) y (-63,92 / 310,40). Espesores de la sección previa del juego, sin validación de campo. Pendientes extremos, material, cotas y mareas.
7. jardin.js modifica el trazado de finca sin desplazar la villa. Distancia mínima muestreada a la huella de manzanas.json descontando la albardilla de 31 cm de ancho, 0,445 m. No incluye vuelos, huecos ni cimentación.

## Comprobaciones reproducibles

Con Node y dependencias del bloqueo de versiones, ejecutar npm ci, npm run build, npm test, node audit/cierre292.mjs, node audit/viario291.mjs Ejes.csv --comprobar y node audit/modelo29.mjs Viveiro-0.29.2.glb. El HTML se abre independientemente. El GLB de inspección conserva colores y geometría exportable, con las limitaciones de interiores y sombreadores del exportador 0.29.1.

47 pruebas superadas y 712 muestras libres en ocho ejes. La diferencia segunda absoluta media a intervalos de 1 m baja de 35,16 a 0,84 mm en la línea de control del acceso y de 165,98 a 64,19 mm en la bifurcación. Son dos perfiles del modelo, no mediciones de campo ni una garantía del resto del tramo. GLB de 826 mallas, de 1.948.863 a 1.953.670 triángulos. HTML de 8.243.203 a 8.245.662 bytes. Sin prueba de FPS, memoria, consola, navegación, rotación, zoom, cambios de luz o mareas. Chromium rechazado por macOS al registrar el puerto Mach y apertura file local bloqueada por el navegador integrado. Sin capturas certificadas, sin validación nativa de Blender y sin cierre visual de la zona.

## Fuentes

Siete capturas de Edgar, vista previa escolar de 0.29.1, ANEXO-0291.md, LEEME-0250.md, city.json, manzanas.json, viario20.json, viario18.json, ribeira14.json y terreno.bin del IGN MDT50cm y MDT02. Atribuciones en FUENTES.md. Los registros previos contienen referencias a Google Maps, Street View y PNOA. No se obtuvo imagen nueva verificable de Maps, Street View, Google Earth o PNOA en esta sesión. Las dimensiones heredadas y las intersecciones geométricas no certifican el trazado real.
