# Evaluación del motor gráfico · 0.39.0-alpha.1

25 de diciembre de 2026.

## Recomendación

**Seguir con three.js r180 sobre WebGL2.** No hay motivo medido para migrar ahora. Los bloqueos de la 0.38.3 (arranque de 16 s, tejado, llegada a zonas) estaban en cómo cargábamos el mundo, no en el motor, y se han reducido sin cambiarlo.

No se ha hecho prueba de concepto de otro motor: el encargo la pide si la migración ofrece ventajas sustanciales, y con los datos actuales no las ofrece. La migración que más sentido tendría más adelante es a WebGPU dentro de three.js, no a otro motor.

## Lo que manda en la decisión

- El coste actual es de **procesador**, no de motor: 2,4 ms de media por fotograma en isométrica y 4,0 ms a pie, en un equipo de 2 núcleos. Eso deja margen para 120 imágenes por segundo por el lado del procesador. Falta medir la gráfica en el Mac.
- Hay unos 35 módulos de sombreado, materiales y generación de geometría escritos para three.js. No se exportan a otro motor: habría que rehacerlos.
- El juego se distribuye como un único HTML que se abre con doble clic, sin instalar ni firmar nada.

## Comparación

| Opción | A favor | En contra para este proyecto | Aprovecha lo hecho | Veredicto |
|---|---|---|---|---|
| **three.js + WebGL2 (actual)** | Funciona en Mac y Windows; GLB directo; todo está hecho | Sin cálculo en la gráfica; un solo hilo de dibujo | Todo | **Seguir** |
| three.js + WebGPU | Mismo ecosistema; cálculo en la gráfica para multitudes | Hay que reescribir los sombreadores en TSL. En una prueba publicada con 4.000 mallas gastó 9,7 ms de procesador frente a 4,5 ms de WebGL, y el primer fotograma 167 ms frente a 32 ms [1] | Geometría, lógica, animaciones | Vigilar y repetir la evaluación |
| Babylon.js 9 | Luces agrupadas en WebGL2 y WebGPU, mundos grandes [2] | Rehacer materiales, sombras, cielo, agua, vegetación y personajes; ninguna de sus ventajas resuelve un problema medido aquí | Lógica y GLB | No |
| Godot 4 | Libre y sin cuotas; app nativa con Metal y Direct3D | En navegador solo tiene el dibujado de compatibilidad con WebGL2; su WebGPU no es oficial [3]. Reescribir juego e interfaz | GLB y datos | Solo si se decide una app nativa |
| Unity 6 | Herramientas maduras; gratis hasta 200.000 $ de ingresos [4] | Reescribir en C#; motor cerrado; la prueba y publicación dejan de ser un archivo | GLB y datos | No |
| Unreal 5 | Es la referencia en calidad de mundo abierto; gratis para uso no comercial [5] | No genera HTML; reescritura completa; exige un equipo potente para trabajar; en contra del objetivo de poco calor y consumo | GLB y datos | No |
| Aplicación nativa con el juego actual dentro | Mismo código; archivos sueltos, caché de sombreadores y mejor control de energía | Hay que firmar y publicar por sistema | Todo | Buena opción futura, sin migrar |

Lo que se dice de coste de reescritura y de equipo necesario es valoración nuestra, no una medida.

## Cuándo reabrir la decisión

1. Si en el Mac M3 el F3 indica **«Limita: la gráfica»** en Alto a 1080p y la resolución adaptable no lo resuelve.
2. Si se quieren más de 1.000 vecinos visibles a la vez.
3. Si three.js corrige el coste por objeto de su WebGPU.
4. Si Covas y Celeiro duplican la memoria: hoy la villa ocupa 472 MB de media en JavaScript.

En los casos 1 a 3, la primera prueba de concepto sería la Praza Maior con sus vecinos en WebGPU de three.js, comparada en el mismo Mac con esta versión.

## Fuentes

1. Foro de three.js, «WebGPURenderer ~2× slower CPU…», r183, RTX 4090 portátil: https://discourse.threejs.org/t/91904. Es una prueba de un usuario con una escena sintética, no del equipo de three.js.
2. Microsoft, anuncio de Babylon.js 9.0 (26-3-2026): https://blogs.windows.com/windowsdeveloper/2026/03/26/announcing-babylon-js-9-0
3. Documentación de Godot, exportar a web: https://docs.godotengine.org ; situación en la 4.7: https://app.cinevva.com/news/2026-06-19-godot-4-7-released
4. Unity, planes de 2026: https://unity.com/runtime-fee
5. Epic, licencia: https://www.unrealengine.com/license y https://www.unrealengine.com/eula/unrealengine
