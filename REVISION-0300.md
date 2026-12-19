# Misericordia Manager 0.30.0 · Puente y centro
19 de diciembre de 2026. Candidata en astra/0300-puente-centro. Base recuperable astra/0293-misericordia-puente, a3f2f952d1aee03bc721d031299d68c67861c895. Se conserva el MDT, los 64 límites originales y la simulación anterior.

## Territorio
45 de 64 celdas con trabajo registrado (70,31 %). De ellas, 33 intervenidas y 12 perfeccionadas por una segunda intervención. Quedan 19 pendientes. La cobertura no mide el porcentaje de superficie terminada ni la fidelidad comprobada.

- C6 y D2 son las dos primeras intervenciones. Estación y marquesina sobre las huellas 151347026 y 768383852. En D2 se despieza el pavimento de la senda 849734279 sobre 18 triángulos originales. El ajuste alcanza bordes de C2 y D1 sin promoverlos. La senda no completa el resto de D2.
- E5, E6, F5, F6 y G5 reciben una segunda intervención. En la puerta se rehacen troneras, remates y arcos duplicados. Se conservan huellas y se detallan 62 fachadas en el entorno de la plaza y Travesía, 22 en E6, 16 en F6, 13 en F5 y 11 en G5. Nuevo despiece de la plaza y apoyo común del monumento. En Noriega se corrigen las farolas, la rampa, el pretil, el quiosco, la fuente, 16 parterres y la pista.
- D4, E4 y D7 reciben mejoras parciales. Se desplaza el muestreo del MDT al eje curvo del tablero y se revisa el pavimento de Fonte de Area. En E5 se separa la superficie superior del recorte de las rampas y el túnel. El atlas destaca diez celdas principales, sin sumar las intervenciones repetidas al total.

## Controles
47 pruebas superadas. 367 controles de altimetría, desviación máxima frente a alt_red de 2,94 mm. 712 muestras libres en ocho ejes de la auditoría previa. Paso ida y vuelta sin contactos en los dos niveles de detalle del puente. No es una prueba exhaustiva de colisiones.
En cada extremo, 97 pares de rayos sobre el GLB a 2 cm de la junta a cada lado, evitando la banda de bordillo. Máxima diferencia en el extremo urbano de 2,7964 m a 0,0027 m al recuperar la superficie superior. En la entrada pasa de 0,0040 a 0,0052 m. Los resultados incluyen la propia pendiente y no son cotas medidas en la calle.
GLB 2.0 de 827 mallas, 1.957.844 triángulos, 94.703.764 bytes. Lectura independiente de índices, posiciones finitas y 64 sectores. Las vistas son renders ortográficos de inspección. No se incluyen los materiales dinámicos ni todas las instancias del juego. En tres pasadas de doce vistas a 1280 × 720, mediana de 4,78 s en 0.29.3 y 4,82 s en 0.30.0 en el renderizador CPU local. Falta medir FPS y consola WebGL, comprobar mareas, vistas nocturnas y abrir el GLB en Blender. El nivel cercano de las fachadas añade hasta 23.916 triángulos si se visualizan las 62 a la vez.

## Fuentes y límites
Cartografía y atribuciones en FUENTES.md. Se reutilizan city.json, viario20.json, atlas.geojson, huellas OSM y Catastro del proyecto, IGN MDT50cm y MDT02, PNOA y las lecturas históricas de Street View registradas en urbano25.js y LEEME-0250.md. Sin nueva medición de campo, Earth o Street View. Las secciones y modulaciones de la estación, tamaños de ornamentos, despiece de pavimentos y detalles de fachadas son interpretativos. Sigue pendiente la talla del camarín, la comparación de todos los accesos del jardín con panorámicas actuales y la transición de la casa granate de 0.29.3.
- https://amarinalucense.gal/es/puerta-de-carlos-v
- https://viveiro.gal/wp-content/uploads/VIVEIRO26-5-1.pdf
- https://www.xunta.gal/es/hemeroteca/-/nova/107208/xunta-finaliza-las-obras-reforma-integral-estacion-autobuses-viveiro-las-que

## Reproducción
Con Node y Python con NumPy, ejecutar npm ci, npm run build, npm test, node audit/paso14.mjs, node audit/modelo29.mjs Viveiro-0.30.0.glb y python3 audit/juntas30.py Viveiro-0.30.0.glb. El HTML autónomo del código fuente se llama Misericordia.html.
