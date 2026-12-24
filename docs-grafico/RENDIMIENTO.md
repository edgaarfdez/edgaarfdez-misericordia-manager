# Informe de rendimiento

## Cómo se midió

- Equipo real: MacBook Air con Apple M3, ANGLE sobre Metal, Chromium del panel de navegador de Claude, pantalla de densidad 2.
- Ventana de 1920 × 1080. Mediana de 56 fotogramas por lugar y percentil 95 aproximado.
- Las dos versiones estaban abiertas a la vez y se alternaban en tandas de 14 fotogramas. Así, un cambio de velocidad de la tarjeta afecta a ambas por igual.
- Cada fotograma se cierra leyendo un píxel, de modo que el tiempo incluye CPU y GPU.
- La resolución adaptable está apagada en la medición. En el juego está encendida.

El panel del navegador estaba oculto y el Mac se usaba para otras cosas. Entre tandas la misma versión llegó a variar casi al doble. Las cifras sirven para comparar versiones y perfiles; no son una certificación.

## Tiempo por fotograma (ms, mediana / p95)

| Lugar | 0.37 Alto | Bajo | Medio | Alto | Ultra |
|---|---|---|---|---|---|
| Capilla | 9,5 / 12,5 | 6,2 / 10,5 | 6,0 / 10,7 | 28,0 / 55,4 | 82,2 / 101,4 |
| Puente | 4,3 / 6,7 | 5,5 / 9,3 | 8,6 / 17,1 | 15,0 / 23,6 | 78,2 / 89,0 |
| Plaza Mayor | 6,1 / 9,2 | 5,6 / 10,2 | 7,5 / 9,0 | 17,4 / 27,0 | 74,8 / 120,3 |
| Panorámica | 12,7 / 18,2 | 12,2 / 18,2 | 18,9 / 31,3 | 33,8 / 51,5 | 102,1 / 126,5 |
| Resolución 3D | 1977 × 1112 | 1011 × 569 | 1419 × 798 | 1977 × 1112 | 3840 × 2160 |

Lectura en imágenes por segundo, a partir de la mediana:

- **Medio**, que es lo que elige Auto en un ordenador: más de 100 en calle y unas 53 en panorámica.
- **Alto**: unas 60 en puente y plaza, 36 en la capilla y 30 en panorámica, a resolución fija. Con la resolución adaptable, la imagen 3D baja por escalones hasta acercarse a 60.
- **Ultra**: 10 a 13 en este portátil a 4K. Es un perfil para tarjetas dedicadas o para capturas.

**La nueva imagen cuesta más que la anterior.** A igual resolución, Alto tarda entre 2,7 y 3,5 veces más que el Alto de la 0.37. Medio, con mejor imagen que aquel, queda entre 0,6 y 2 veces.

## Dibujo y geometría

Perfil Alto, 1280 × 720, mediodía. Llamadas de dibujo y triángulos de la escena principal.

| Lugar | Llamadas 0.37 | Llamadas 0.38.1 | Triángulos 0.37 | Triángulos 0.38.1 |
|---|---|---|---|---|
| Capilla | 73 | 76 | 190.127 | 221.377 |
| Puente | 27 | 29 | 61.223 | 70.439 |
| Porta de Carlos V | 117 | 117 | 112.626 | 112.626 |
| Plaza Mayor | 108 | 114 | 233.313 | 237.983 |
| San Francisco | 34 | 42 | 200.830 | 210.957 |
| Santa María | 32 | 33 | 149.015 | 149.863 |
| Concepcionistas | 33 | 34 | 133.525 | 134.373 |
| Noriega Varela | 30 | 36 | 194.119 | 218.985 |
| Estación | 23 | 26 | 140.515 | 142.946 |
| Paseo de la ría | 24 | 32 | 143.179 | 189.611 |
| Casco histórico | 22 | 24 | 97.762 | 98.668 |
| Panorámica | 98 | 144 | 860.968 | 897.534 |

## Memoria de vídeo del motor (calculada a partir de formatos y tamaños)

| | Bajo | Medio | Alto | Ultra (4K) |
|---|---|---|---|---|
| Texturas de material | 11 MB | 43 MB | 43 MB | 171 MB |
| Mapas del territorio | 12 MB | 12 MB | 12 MB | 12 MB |
| Sombras | 16 MB | 16 MB | 64 MB | 160 MB |
| Cadena de imagen | 22 MB | 43 MB | 108 MB | unos 390 MB |

La cadena de Ultra a 4K medía 596 MB. Desde entonces usa dos muestras por encima de 5 megapíxeles; la cifra de la tabla es la nueva estimación y no se ha vuelto a medir. La memoria total del proceso no se pudo leer: el navegador no la ofrece.

## Carga

Con los sombreadores en caché, 3,4 segundos hasta el primer fotograma en la 0.37 y 4,7 en la 0.38.1. Sin caché osciló entre 5 y 16 segundos en las dos, según la carga del equipo. Generar las texturas lleva 54 ms. El HTML ocupa 25,8 MB: 21,8 eran de la 0.38.0 y 1,7 los suma la geometría urbana.

## Qué se probó para bajar el coste

| Idea | Resultado | Decisión |
|---|---|---|
| Sombras: filtro ancho solo en la penumbra | Alto en plaza pasó de 3,9 a 1,3 veces el tiempo de la 0.37 en la misma sesión | Se queda |
| Coordenadas de sombra por píxel, 8 interpolantes menos | Dentro del ruido por sí sola | Se queda: permite el filtro nuevo |
| Reflejo de la ría solo si hay agua en pantalla | Quita picos de 4 ms por refresco en plaza | Se queda |
| Dos muestras en lugar de cuatro en Alto | Un pase HDR vacío con cuatro muestras costaba 4,3 ms | Se queda |
| Oclusión sobre profundidad a media resolución | Menos lecturas del búfer completo | Se queda |
| Pasada previa de profundidad | Sin mejora: la GPU ya descarta lo oculto | Descartada |
| Quitar el relieve de las superficies | Sin mejora medible y se nota | Descartada |
| Comparación de sombra por hardware | Mismo tiempo, desaparece el grano | Se queda por calidad |
| Bajar la resolución fija al mover la cámara | Tirones al recrear los destinos | Sustituida por resolución adaptable |

## Sin medir

- Tarjetas dedicadas de PC, Windows y Linux con GPU.
- Teléfonos y tabletas. El objetivo de 30 imágenes en móvil no está comprobado.
- Temperatura y consumo en sesiones largas.
