# Nuestra Señora de la Clemencia · reconstrucción facial
Diciembre de 2026. Estado: **modelado, optimizado, exportado y validado como archivo. Pendiente de aprobación visual de Edgar. No integrado ni probado en el juego.**

## Método
1. **Fotogrametría automática: no viable.** COLMAP registró 3 de 15 imágenes (tres tomas casi iguales de 2026) y 52 puntos, ninguno útil. Son fotos de años, luces y tocados distintos, sobre una superficie lisa y brillante. No se forzó.
2. **Fotogrametría por puntos medidos.** Puntos anatómicos marcados a mano en 10 fotos (2010-2026) y ajuste de haces: error mediano 2,36 px, p90 7,0 px. Las diez fotos son compatibles con una misma forma rígida.
3. **Escultura asistida.** Párpados, labios, narina derecha y globos oculares se generan desde curvas trianguladas entre vistas. El óvalo se ajusta a los contornos de siete fotos. Cejas, pliegues, filtrum y mentón se tallan sobre lo que muestran las fotos.
4. **Policromía.** Proyección de seis fotos (A, B, C, G, H, R), separando luz y color.

## Desviación entre modelo y fotos (mm, mediana / p90)
| Vista | Párpados | Labios | Cejas | Contorno |
|---|---|---|---|---|
| A · tres cuartos, 2013 | 0,5 / 1,1 | 0,2 / 0,7 | 0,1 / 0,2 | 0,3 / 0,6 |
| B · tres cuartos girado, 2013 | 0,6 / 1,0 | 0,3 / 0,9 | 0,7 / 2,6 | 1,2 / 1,5 |
| C · desde abajo, 2010 | 0,5 / 1,4 | 0,9 / 2,6 | 0,4 / 3,0 | **3,3 / 6,3** |
| D · perfil derecho, 2012 | 0,7 / 1,9 | 0,4 / 1,3 | 1,4 / 2,4 | 0,4 / 1,1 |
| E · perfil, 2015 | sin medir | 0,7 / 1,2 | 0,7 / 2,3 | 1,5 / 2,0 |
| G · frente, 2010 | 0,7 / 1,5 | 0,4 / 1,2 | 0,6 / 4,3 | 0,7 / 2,6 |
| H · frente, media luz, 2010 | 1,2 / 1,9 | 1,0 / 1,8 | 1,6 / 7,6 | sin medir |
| R · tres cuartos opuesto, web | 0,6 / 3,7 | 0,4 / 1,0 | 1,8 / 6,3 | 0,3 / 0,7 |

Es el ajuste a las mismas fotos con que se construyó: mide coherencia, no exactitud contra la talla. Los milímetros dependen de la escala supuesta.

## Límites
- **Escala supuesta.** No hay ninguna medida real. Se adoptaron 56 mm entre pupilas para medir y el tamaño de la cabeza existente para montar (unos 59 mm). Una sola medida del rostro lo corrige.
- **Contorno en C.** La mandíbula del lado izquierdo de la talla queda unos 3 mm corta en la toma desde abajo. Contradice a D y E; prevalecieron los perfiles.
- **Sin documentar, resuelto en neutro:** cráneo, orejas, nuca y nacimiento del pelo bajo la toca (en G y H se ve cabello pintado que esta toca cubre).
- **Resolución.** El rostro ocupa entre 500 y 700 px en las mejores fotos. Los mapas son de 2048 px; 4096 u 8192 no añadirían información real.
- **Detalle aproximado.** Radios del iris, grosor y número de pestañas, dientes laterales y pincelada fina. Lagrimal simplificado.
- **Color.** Tono medio fijado por A y C, equilibrado con la toca. Falta una foto con carta de color.
- **Vista superior:** ninguna foto la documenta.

## Ciclos de corrección
0. Ajuste de rasgos medidos.
1. Óvalo, orejas e interiores; párpados nuevos.
2. Labios y narina nuevos; dientes, lágrimas; carnación.
3. Perfil labio-mentón y curvatura de las mejillas; cejas y órbitas; color de labios.
4. Ajuste conjunto de contornos (las mejillas habían encogido 4 mm); ojeras a pardo tostado.
5. Globos oculares: de frente el ojo quedaba 3 mm más cerrado que en G; recolocados con cinco vistas por ojo. Párpado y pliegue rehechos.

## Qué convendría conseguir
1. Ancho de boca, distancia entre lagrimales o altura del rostro medidos en la talla.
2. Quince o veinte fotos en círculo, a la altura del rostro, el mismo día y con luz difusa. Con eso la fotogrametría densa sería posible.
3. Las 20 fotografías de la carpeta «juego misericordia», que no estuvieron accesibles.
