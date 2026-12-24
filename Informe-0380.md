# Misericordia Manager · Viveiro autónomo 0.38.0-alpha.1

**Decisión de entrega.** Mantener como alfa de desarrollo. La capilla no alcanza un tiempo de apertura fiable. La red sigue fragmentada y la L1 funciona con una sola unidad. El ensayo nocturno extremo falla. No se recomienda sustituir la versión estable ni fusionar con la rama gráfica sin una nueva integración.

El HTML se corresponde con el árbol de código 9eb6ca9d54476529960192ed1cc735dedb1aec95 en astra/0380-viveiro-autonomo. El commit posterior incorpora la adaptación del contrato de prueba y la documentación. La base recuperable es c4f461807cc0ebdda0d9a29cf5dda85759d5a223. No se modificaron main, develop ni la rama de Claude.

## Resultados del motor

Comparación de la base 0.37.0-alpha.1 y 0.38.0-alpha.1 en Node 24.24.0. Dos ejecuciones por versión, en orden anterior, nueva, nueva, anterior. Cada una midió 600 pasos fijos de 50 ms a partir de las 09 h, semilla 351993, 172 residentes y objetivo de 60 vehículos. Mismo grafo de referencia y mismo escenario. Se comparan los módulos de residentes y circulación, sin renderizado. Las cifras son medias de las dos ejecuciones, incluidos los percentiles calculados por ejecución. Se compartió el procesador con otras pruebas.

| Indicador | Base | Alfa |
|---|---:|---:|
| Paso medio | 4,27 ms | 3,62 ms |
| Mediana | 3,05 ms | 2,71 ms |
| P95 | 8,99 ms | 8,35 ms |
| P99 | 21,30 ms | 14,94 ms |
| Construcción de residentes y circulación | 413 ms | 466 ms |
| CPU del proceso en 600 pasos | 4.987 ms | 4.749 ms |

La media del paso bajó un 15,2 %. La inicialización de esos módulos subió un 13 %. En una prueba aislada de intersección con la ría y huellas, la mediana de CPU pasó de 257,86 a 39,16 ms. Los ocho lotes dieron 14.200 coincidencias cada uno. Este resultado sólo mide esas consultas. En la primera integración la simulación empeoró. Se revisó el perfil de CPU, se filtraron los edificios por envolventes y se calculó la orientación sólo al consultar una celda. La primera serie se conserva en audit/carga-previa38.json.

En la carga elevada de 1.800 pasos con semilla 945, 360 residentes y flota objetivo 160, el máximo fue 359 residentes fuera y 164 vehículos en red. Media 9,39 ms, P95 21,06 ms y P99 47,90 ms. No hubo fallos de ruta, atascos contados ni bloqueados al cierre. Los 90 segundos simulados son inferiores al umbral de atasco de 240 segundos.

## Veinticuatro horas

| Indicador del primer día | Base | Alfa |
|---|---:|---:|
| Población persistente | 172 | 172 |
| En casa a las 03 h | 166 | 166 |
| Activos fuera al acabar | 77 | 88 |
| Viajes registrados | 972 | 949 |
| Conversaciones | 88 | 92 |
| Rutas fallidas | 0 | 0 |
| Activaciones de recuperación | 188 | 158 |
| Desvíos | 173 | 146 |
| Mayor quietud no exenta en la muestra | 4,35 s | 4,15 s |
| Mayor espera en paso | 28,10 s | 25,00 s |
| Retenciones superiores a 240 s | 0 | 0 |

El ciclo final de 28.800 pasos registró 0 saltos de más de 20 cm entre muestras consecutivas de vecinos en exterior y 0 muestras de viaje sobre asfalto no amparadas por el clasificador. Se verificó una recarga a mediodía. El registro contabilizó 154 resoluciones, con un máximo de 8,55 segundos desde la activación hasta detectar avance o cambio de fase. Varias activaciones pueden pertenecer a la misma incidencia. La mayor detención de tráfico duró 220,95 segundos con corte procesional activo, cerca de (−36,77, 513,99). No se infiere que todas las colas estuvieran justificadas.

La barrera artificial alrededor del vecino 1 permaneció siete segundos. El sistema intervino a los 2,40 s, avanzó más de 65 cm a los 7,65 s y conservó la meta. Máximo por paso de 7,3 cm. Se comprobaron también el cierre y reapertura de aristas y defectos sintéticos de aforo, población, teletransporte, atasco y ocupación.

## Semana y noche

El ensayo semanal con física y reloj sincronizados avanzó 201.600 pasos y realizó 7 recargas. Usó la semilla 381 y arrancó antes de incorporar la exclusión mutua de la L1 y los últimos filtros de rendimiento. A las 03 h había 168, 165, 168, 169, 169, 169, 169 residentes en su domicilio, por orden de día. Registró 2 episodios que alcanzaron 5,05 s de quietud en viaje, un máximo de 10,35 s, 0 muestras peatonales de asfalto fuera de paso según el detector, 0 saltos, 0 rutas fallidas y 0 retenciones superiores al umbral de 240 s. No certifica una semana de la compilación final. Los recuentos se conservan incluso si el agente terminó recuperándose.

Los vecinos 32 y 68 registraron retroceso y enlace en calle:-116286:716976 y calle:-74157:641940. Volvieron a avanzar tras 11,80 y 6,85 segundos respectivamente desde que se abrió la incidencia. Son dos casos recuperados que superan la alerta conservadora de cinco segundos. Hubo además dos observaciones de proximidad inferior a 52 cm. No equivalen por sí solas a dos impactos.

El ensayo independiente con semilla 837 comprimió sólo el calendario por 20. Hubo siete recargas, pero sólo 504 segundos de movimiento. A las 03 h se contaron 48, 161, 36, 161, 36, 163 y 39 residentes en casa. El validador marca el fallo nocturno. Este desfase forzado no reproduce el avance normal del reloj del juego.

## Muelle y transporte

El ensayo integrado de un día registró tres entradas y tres salidas en la batería y una operación de estacionamiento y recogida en P2. La L1 completó tres vueltas, 18 subidas y 18 bajadas. Son operaciones, no 18 personas distintas. Los horarios son ficticios. El ensayo independiente sin peatones completó cuatro vueltas, tres entradas y cuatro salidas del muelle. Distancia mínima observada entre centros del autobús y el coche en maniobra de 16,29 m. Se verificaron 75 plazas saturadas, renuncia por caducidad y nueva asignación, y la L1 limitada a una plaza. El cierre de acceso durante la espera del autobús restringe la rotación. No hay certificación de ausencia de impactos con otras entidades ni de acceso a aparcamiento para cada clase de vehículo.

El barrido encontró 0 muestras del eje en acera entre las 6.286 posiciones del viario principal, P2 y L1, y ninguna en los 150 itinerarios de maniobra. 724 posiciones del puente se comprobaron contra sus dos mallas. No se midió toda la carrocería. El atlas tiene 504 nodos sin salida en el grafo derivado. Faltan rutas globales, transbordos y asignación dinámica entre múltiples autobuses y dársenas. Los datos no validan por sí solos el comportamiento de cada pasajero o conductor a pie.

## Capilla y navegador

Chromium 158.0.8127.0 con SwiftShader, 1050 × 770, movimiento reducido, procesos nuevos, archivo local, partida nueva y seis segundos de espera tras abrir el panel. Las cifras históricas de 3,81 y 5,14 s proceden de Chromium 143 y medían la llegada al primer callback de animación, con patrimonio aún en carga. Se repitió el protocolo con la base disponible. No se ha reproducido la comparación histórica exacta en ese mismo navegador.

| Medida de la última pareja | Base | Alfa |
|---|---:|---:|
| Navegación inicial | 19,61 s | 27,80 s |
| Primer callback tras pulsar | 3,29 s | 23,28 s |
| Segundo callback | 9,63 s | 30,97 s |
| Intervalo de carga de GLB | 66,52 s | 51,56 s |
| Patrimonio al segundo callback | En carga | Completo |
| Heap JS puntual | 1.720 MB | 1.620 MB |
| Reapertura 1 y 2 | 33,88 y 31,18 s | 0,48 y 0,04 s |
| Intervalos de transición | 9 | 7 |
| Tiempo medio de intervalo | 7.459 ms | 3.664 ms |
| P50 / P95 de intervalo | 422 / 33.881 ms | 477 / 21.598 ms |
| FPS medios durante transiciones | 0,134 | 0,273 |
| FPS mínimos / P05 | 0,030 / 0,030 | 0,046 / 0,046 |
| FPS P50 | 2,37 | 2,10 |

El primer ensayo escalonado de la candidata midió 1,26 s y la segunda apertura en frío 23,28 s. La diferencia impide dar por logrado el objetivo. La carga de piezas se solapa con la navegación y no debe sumarse directamente a la primera apertura. Los FPS anteriores se deducen de intervalos entre callbacks durante dos cierres y dos reaperturas, después de esperar al patrimonio. Son muestras pequeñas y muy variables con renderizado por software. No miden FPS estables de juego ni el instante de presentación efectivo del monitor. El heap puntual no es la memoria total, ni una prueba de ausencia de fugas.

En una sesión intermedia del paseo con diagnóstico, seis observaciones durante 146,43 segundos de reloj real mantuvieron 172 residentes, 76 plazas contando P2 y cero excepciones de página. Se procesaron 1.801 pasos y 64 actualizaciones registradas. La velocidad de renderizado fue insuficiente. No se han certificado varias horas de juego continuo ni rendimiento en GPU de escritorio.

## Evidencias y recuperación

Pasaron las 127 pruebas históricas y las 13 específicas. Los validadores de escenario señalan dos incumplimientos independientes en los ensayos semanales, registrados en audit/validacion38.txt. Las pruebas históricas de gestión, interiores, topografía, trayectos y partidas se ejecutaron por separado de las pruebas específicas. El control de identidad histórica detectó el nuevo argumento de cámara. Se adaptó la línea esperada por el contrato manteniendo la comprobación del identificador original. Consultar audit/regresion38.txt, audit/adicionales38.txt, audit/recuperar38.json y audit/resumen38.json. El ZIP incluye los resultados por etapa. La comparativa visual documenta una integración anterior a la última precarga. No se generó un Blender porque no hubo edición artística.

Para recuperar la versión anterior usar una copia independiente del árbol base y el JSON original de la partida. No sobrescribir el único guardado. VIVEIRO-0380.md contiene las instrucciones de compilación, diagnóstico y repetición. No se auditó individualmente cada una de las 110 decisiones de diseño.
