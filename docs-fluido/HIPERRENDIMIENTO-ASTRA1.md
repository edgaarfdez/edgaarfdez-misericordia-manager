# Misericordia Manager · Fluidez en Viveiro

30 de diciembre de 2026 · Rama técnica `astra1/hiperrendimiento-3012` · sin fusión.

**Resultado.** En seis travesías por versión, mejoran los fotogramas de CPU más costosos y la cobertura durante el desplazamiento. Empeora el fotograma mediano. La GPU física, los FPS en pantalla y los tiempos de entrada con aceleración siguen pendientes. El mundo tarda más de dos segundos en estar listo.

## Qué se comparó

Revisión de GitHub por SHA, ascendencia y archivos. Al cierre de las mediciones los cuatro primeros SHA seguían vigentes.

| Rama | Commit | Relación observada |
|---|---|---|
| main | 453bb6bfd63c8ca665a349974796175610f01a80 | Referencia común |
| claude/hiperrendimiento | 2e9cc7f5f33057eb9298cc7770ad4b2245bf6cd5 | 3 propios, 1 por detrás de main. Incluida en la base elegida |
| claude/jugabilidad-viva | e9433f06af9ffc729546ec5c3c7f4a55c0592316 | 11 por delante de main, con cambios de motor, superficies y desplazamiento |
| astra2/integracion-tecnica-mapa-3012 | dec79257b834aa34fa7f6f2919ca86a7281fd6b5 | Base jugable. Añade 990fc659 y dec79257 sobre jugabilidad-viva |
| astra/0394-inteligencia-estabilidad | 166b522e | 4 por delante de main, ya en la base |
| claude/039-fluidez-total, claude/optimizacion | 4aaccffa, 29cafb3f | Antecesoras de main a 39 y 47 commits |
| astra/0393-mundo-interactivo, 0391 y 0392 | 319e5a89, b3468186 | Antecesoras a 36 y 38 commits |
| develop | 4bd31ec2 | 391 por detrás |
| astra1/394-estabilidad | 7cc24d8b | Copia histórica local, recuperada por partes |

Se eligió dec79257 para conservar las dependencias de Claude y la navegación y accesos de Astra 2. Comparar contra main habría mezclado trece commits ajenos con el cambio de rendimiento. No se fusionó ninguna rama. Para volver a la referencia basta abrir Base-dec79257.html. El HTML heredado de la raíz del repositorio no se regeneró.

## Intervenciones y límites

- **Cobertura.** Se mantiene la previsión de marcha de 45 m, la prioridad de las manzanas ausentes, los niveles de detalle, la reserva y el límite de obras parciales. La cobertura dispone del intervalo progresivo configurado. Si ya hay representación, las mejoras comparten como máximo 2,4 ms o el 55 % del intervalo, lo que sea menor. Es un plazo cooperativo y una tarea indivisible puede excederlo. No se añadieron cuadrículas ni descargas remotas.
- **Geometría.** Se reutilizan cálculos de planos para el recorte, límites de los grupos e índices de 16 bits cuando caben. Siguen separados los lotes espaciales y se mantiene WEBGL_multi_draw. La recuperación de f746205 incluye agrupación del mobiliario rígido por distribución y acabado. Se conserva el color por vértice, con puertas, personajes, rótulos, luces y patrimonio independientes. En la prueba local, café de 140 a 42 mallas con 5.641 triángulos y tienda de 176 a 42 con 6.073. No se cargan todas las salas al arrancar.
- **Instancias.** Se evitan subidas de color sin cambios y se mantienen las matrices móviles. Se preservan los grupos existentes de vegetación y elementos viarios. No hay evidencia para fusionar globalmente bancos, señales, farolas, ventanas, vehículos o edificios con distintas distancias de visibilidad. El exterior conserva prácticamente las mismas llamadas y triángulos.
- **Luces y sombras.** La rejilla existente de 160 × 160 usa celdas de 8 m. Se insertan directamente hasta cuatro índices con prioridad estable y el mismo radio, sin ordenar listas temporales. En el ensayo sintético local de 131 luces, 0,185 → 0,047 ms. Con 1.024 luces, 1,56 → 0,75 ms. Es coste de construcción, no ahorro por fotograma. Se mantienen los shaders, la caché solar, las cascadas alternas a intervalos de 400 ms y la capa móvil. Sin datos de GPU no se ha rebajado la resolución ni la frecuencia. Las vistas fijas no descartan defectos temporales en amanecer, lluvia o sombras en movimiento.
- **Colisiones y accesos.** De f746205 se recupera el índice de proximidad de 8 m. De 7cc24d8b, el almacenamiento temporal tipado y la reutilización de nueve bloques tras comprobar revisiones, visibilidad, matrices, posiciones e índices. Se conserva el criterio de Astra 2 en los bordes, empates y prioridades. Máximo de 30 bloques. En Node local, 6.144 posiciones y 12.288 respuestas de suelo y rayo equivalentes. Mediana tras calentamiento de 231,89 → 116,90 ms, primera pasada de 144,96 → 149,00 ms. Últimos búferes de 17.820 → 10.140 bytes. Selección de 1.640 cajas en 1.000 iteraciones de 24,74 → 18,45 ms.
- **Memoria y ciudadanos.** Se comparte la textura de hierba y se retienen las alturas necesarias del mapa decodificado. Se mantiene la animación individual, el calendario y la identidad. No se comparten esqueletos mutables ni se omiten decisiones de IA. Dos jornadas de simulación con semillas 351993 y 607, 172 residentes y 60 vehículos produjeron 953 y 985 viajes, sin bloqueos, pérdidas o saltos detectados. Prueba separada de 1.000 residentes, p95 de simulación de 9,68 ms sin dibujo. Ese coste por sí solo supera el presupuesto de 8,33 ms de 120 Hz.

## Medido en las compilaciones de entrega

[Compilación y prueba de CPU](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/actions/runs/52727132102) en Ubuntu, Node 24, Playwright 1.58.2 y Chrome. Tres pares alternados AB, BA, AB. Dos pasadas de 1.200 pasos por sesión, semilla 351993, 172 ciudadanos, perfil alto fijo, 1.600 × 900. Tiempo transcurrido en el hilo principal durante el paso, incluidas esperas. Reloj de animación controlado y órdenes de dibujo interceptadas. El recorrido desplaza al jugador por coordenadas. No mide cadencia de pantalla, carga gráfica física ni transitabilidad. No se han convertido estos tiempos a FPS.

| Travesía de 7.200 muestras por versión | Base | Astra 1 |
|---|---:|---:|
| Media / p50 en ms | 5,17 / 3,9 | 4,94 / 4,5 |
| p95 / p99 / máximo en ms | 10,7 / 13,8 / 38,9 | 9,1 / 11,8 / 32,1 |
| Muestras por encima de 16,7 / 33,3 / 50 ms | 25 / 1 / 0 | 11 / 0 / 0 |
| p95 de city.update en ms | 6,1 | 4,4 |
| Pasos con alguna manzana solicitada sin cubrir | 114 | 14 |
| Llamadas / triángulos medios | 224,52 / 1.149.308 | 224,63 / 1.149.504 |
| Búferes enviados por paso en KiB | 337,83 | 327,53 |
| Mallas visibles en árbol / luces activas fuera de rejilla | 316,80 / 2 | 316,76 / 2 |
| Pasos con envío de sombra estática | 786 | 792 |
| Memoria JS media tras solicitar GC en MiB | 571,71 | 563,29 |
| Geometrías / texturas medias al terminar | 436,67 / 143 | 442,5 / 145,5 |
| Mediana hasta mundo listo en ms | 8.020,1 | 8.012,4 |

El p95 de la ruta bajó en las seis pasadas emparejadas. La mejora coincide con un menor coste de sectores. Hay más recursos registrados al final de las rutas y una mediana más alta. No se demuestra una reducción general de memoria ni GPU. La bandera de cobertura no cuenta huecos observados en la pantalla.

| Vista | p95 de CPU antes y después, ms |
|---|---:|
| Misericordia | 3,3 → 3,1 |
| Puente | 4,9 → 4,5 |
| Plaza Mayor | 3,4 → 3,8 |
| Casco histórico | 3,7 → 3,6 |
| San Francisco | 3,7 → 3,4 |
| Estación | 4,7 → 4,8 |
| Cine | 3,6 → 2,9 |
| Interior de la capilla | 4,7 → 3,9 |

El cine pasa de 148,21 a 50,21 envíos medios con los mismos 23.310 triángulos redondeados. En capilla permanecen 134,21 y 528.958. La mediana desde E hasta el estado interior fue 589 → 641 ms en cine y 436 → 424 ms en capilla. Incluye Playwright y transición con reloj controlado, sin presentación. El coste de la estancia es distinto de la latencia de entrada. No se acredita entrada instantánea.

### Barrido de las 64 cuadrículas y equivalencia gráfica

[Segundo flujo de verificación](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/actions/runs/52727560138). Verificó los SHA-256 de los dos HTML antes de probarlos. Un barrido por versión en zigzag con la cámara fija respecto al centro, a las 16 h. Se repiten pasos de CPU sin dibujo hasta agotar la cola. En 64/64 centros coinciden las manzanas, el foco y el nivel de detalle final. El tiempo total pasó de 12,070 a 11,976 s. Es una sola pasada, insuficiente para afirmar una ganancia global. Cada salto puede requerir más pasos, aunque una parte de ellos sea más corta.

| Medida | Base | Astra 1 |
|---|---:|---:|
| Pasos para asentar las 64 celdas | 1.072 | 1.496 |
| p50 / p95 hasta asentar un centro en ms | 43,2 / 767 | 35,4 / 746 |
| p95 de un paso en ms | 18,4 | 15,7 |
| Primer paso en A1 en ms | 1.317,6 | 1.356,3 |
| Peor paso después de A1, en A7, en ms | 82,9 | 73,8 |
| F6 hasta asentar / máximo individual en ms | 1.076 / 26,0 | 1.286 / 20,9 |

El primer paso de A1 incluye el primer fotograma de esa secuencia. Hay que comenzar el próximo barrido en otro centro para separar los costes de inicio de los propios de A1. En F6 se distribuyó el detalle entre 215 pasos frente a 126. No se ocultó ese coste en las gráficas.

Con WebGL activo por software a 640 × 360, los seis pares PNG fueron idénticos byte a byte, sin errores ni pérdida de contexto. Se comprobaron Misericordia, puente, Plaza Mayor nocturna, casco con lluvia, San Francisco y estación. Son posiciones exteriores fijas. No acreditan la equivalencia de todos los interiores ni de una transición animada.

## Segunda plataforma y sesión prolongada

Antes de entregar se ejecutó en Mac arm64 con Node 26.9 y Chromium 153 una compilación local del mismo trabajo. Al perder la conexión a ese entorno, la versión para descargar se reconstruyó en GitHub con las dependencias del repositorio. Los HTML locales y los de entrega difieren de tamaño. Los datos del Mac que siguen son apuntes de esa sesión, sin sus JSON originales en el ZIP. No se agrupan con los de Linux.

- **CPU bajo carga concurrente.** Tres pares y 7.200 pasos por versión. Media de 6,23 → 6,04 ms, p50 de 5,0 → 5,5 ms, p95 de 12,9 → 11,4 ms y p99 de 16,9 → 14,9 ms. Sobre 16,7 / 33,3 / 50 ms, 73 / 10 / 4 → 40 / 7 / 4. p95 de sectores de 6,2 → 4,3 ms y cobertura pendiente de 130 → 24. Memoria JS tras GC de 638,07 → 639,08 MiB. Arranque mediano con esa carga de 6,12 → 6,31 s.
- **Regresión pendiente.** El peor paso subió de 137,4 a 518,3 ms. Ocurrió en hiper3, ruta1, paso 305, sin tiempo registrado de city.update ni cola. No se ha aislado la causa ni se atribuye a GC sin una traza. En los 64 centros, tiempo total de asentamiento de 7,536 → 7,955 s y p95 por paso de 15,9 → 13,9 ms. Misma selección final por nivel.
- **Sesión con dibujo.** SwiftShader por software, perfil bajo y búfer de 512 × 288, 30 min 31 s de recorridos, 1.280 intervalos, día y noche, 172 ciudadanos. Sin ocultación detectada ni pérdida de contexto. Mundo listo en 3,875 s en sesión nueva y 3,646 s al repetir. No se vació la caché del sistema operativo. Heap de 521,8 a 470,5 MiB, rango 468,3–587,1. Texturas 143, programas 103, geometrías 531–553 y 537 al final. Listeners DOM de 160 a 164, rango 158–217. Sin crecimiento sostenido observado. No se descartan fugas. Seis pares locales de capturas fijas idénticos. En tercera persona la trayectoria forzada puede acercar la cámara a una pared en San Francisco.

## Validación y recuperación

Git y conector GitHub para historia, diferencias, commits y Actions. Node y Three.js para las comprobaciones geométricas. Playwright y Chrome DevTools Protocol para muestreo de CPU, contadores del DOM y del heap. Instrumentación WebGL2 para envíos, índices, búferes y capturas. No se obtuvo Metal ni una medición física de GPU, VRAM, temperatura o energía. No se presentan estimaciones como mediciones.

Pasaron los 4 casos nuevos de motor, 5 de integración de Astra 2 y 8 de fluidez en CI. En el conjunto local pasaron 44/44, 181/182 y 21/21. El fallo en `viva/temporada.test.mjs:67` también ocurre en la base. Espera `trafico.diagnostico.desviados > 0` y falta el contador. No se modificó la lógica de tráfico.

El kit contiene la referencia y el candidato, las seis trazas de CPU, las gráficas y el lanzador. Para reproducir con aceleración, descomprimir, abrir Terminal en la carpeta y ejecutar con Node 22 o superior y Chrome instalado.

```sh
npm install --no-save --package-lock=false playwright@1.58.2
zsh Medir-Mac.command
```

Mantener Chrome visible y la misma pantalla. Dos vueltas de 90 segundos por versión con distinto horario y clima. Mide hasta el primer envío con el estado destino tras E/Q. Comparativa.html incluye FPS medios y bajos del motor, intervalos, CPU, GPU suavizada si hay extensión y las transiciones. El navegador puede presentar menos imágenes que las enviadas. Revisar el identificador de GPU, repetir con orden inverso y caminar manualmente por los accesos. Para 30 minutos con la compilación entregada usar `node audit/hiper/real.mjs Misericordia-Astra1.html larga.json 60 30`. El lanzador con GPU física queda pendiente de ejecución.

Para reproducir desde el repositorio con historial de la base disponible, usar `npm ci`, `node build.mjs Misericordia-Astra1.html`, `node --test audit/hiper/motor.test.mjs audit/astra2.test.mjs audit/fluido.test.mjs` y `node --expose-gc audit/hiper/atlas.mjs`. La secuencia de CPU completa se conserva en el flujo del commit 649c729c y la de atlas en 9a827713. Los artefactos de CI caducan a los siete días. El ZIP permite repetir las pruebas sin esos artefactos.

| HTML | SHA-256 |
|---|---|
| Base-dec79257.html | 2f7962e586093fcf7e32c008f8a010e1c3577047ddefa1edcb49c2f110650330 |
| Misericordia-Astra1.html | faeccb32b93cb9873a81a82d294da7c9bcb3388edeb30d943b077a6b55a06908 |

Siete de los ocho bloques empaquetados son idénticos. Solo varía mundo. Commits de motor bad8c9d7, regresión y diagnóstico 13a8e97b, compilación 649c729c y verificación visual 9a827713.

**Pendiente de validar** en el equipo de juego la cadencia con GPU física, las sombras en movimiento, el tiempo de entrada percibido y las pausas excepcionales. **No alcanzados** el arranque en menos de dos segundos y la eliminación de todos los tirones. **Sin certificar** los 120 FPS.
