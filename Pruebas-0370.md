# Misericordia Manager · 0.37.0-alpha.1

**Candidata de desarrollo. No apta para sustituir la versión estable.** Consultar CURRENT_STATE.md para ejecución, arquitectura y migración. El diagnóstico de pendientes y la continuación se encuentran en KNOWN_BUGS.md. Las evidencias de las pruebas están en audit/evidencia37 y audit/final37.json.

## Pruebas y alcance

Se recompiló el paquete 0.36.12 y se comprobó su hash. La batería histórica ejecutada durante el desarrollo pasó 123 de 123 pruebas sin omisiones. Tras reforzar la validación del registro y los vencimientos se repitió un subconjunto de regresión junto con cuatro pruebas de gestión, con 13 de 13 superadas. No se suman los recuentos porque se solapan. La última compilación incorpora cambios posteriores a la batería completa.

| Ensayo | 0.36.12 | Alfa de desarrollo |
|---|---:|---:|
| Residentes en 48 horas virtuales | 172 | 172 |
| Solicitudes de ruta fallidas | 7 | 0 |
| Muestras de residentes en viaje sobre asfalto fuera de paso | 0 | 0 |
| Quietud máxima en viaje, segundos a ×1 | 4,40 | 4,40 |
| Residentes en casa a las 03 h | 166 y 162 | 166 y 162 |
| Recargas de la simulación urbana | 2 | 2 |
| Entradas hasta descenso / salidas hasta incorporación | 12 / 10 | 3 / 36 |
| Vueltas con tráfico / subidas / bajadas | 6 / 36 / 36 | 6 / 36 / 36 |
| Recorrido a pie del muelle sobre asfalto, muestras a 20 cm | 22.233 | 1.439 |
| Radio mínimo L1 aislada, metros | 2,35 | 3,29 |

La tabla combina dos ensayos distintos. La prueba urbana usa 57.600 pasos de 0,05, sin renderizado. Las cifras de base se toman del informe original y se reprodujeron las siete incidencias añadiendo trazas temporales. En la alfa se seleccionó un paseo local al detectar componentes incompatibles. Los siete intentos iniciales correspondían a los residentes 1, 3, 4, 5, 6, 9 y 20. No se ha abierto una ruta a través de obstáculos. Las plazas ya ocupadas pueden originar más salidas que entradas. Revisar la rotación antes de cerrar esta incidencia.

El radio y el barrido del microbús corresponden al ajuste posterior al ensayo urbano. Se probaron los 15 puntos de carrocería cada 15 cm con 0 fuera de asfalto sobre 48.015 muestras. En la prueba aislada de 48 horas con 16 recargas se observaron 8 vueltas, 48 subidas, 48 bajadas, 0 errores de puertas y 0 muestras de acceso exterior fuera de acera. La L1 es un servicio ficticio. Estos resultados no certifican la entrada en dársenas.

El nuevo recorrido de los conductores usa un campo de distancias de 25 cm con huellas de coches reservadas. En las 75 rutas completas hay 17.596 muestras de aparcamiento, 9.114 de acera, 1.439 en cruces propuestos, 156 de borde y 13 sin etiqueta. Ninguna muestra de asfalto cae fuera de las bandas definidas en el modelo. Son puntos de rutas nuevas, no una reclasificación individual de los 22.233 puntos originales ni un recuento de incidentes. Las bandas de cruce proceden del mismo modelo que genera las rutas. Falta validación independiente sobre el terreno y de holgura lateral. No se ha contrastado la señalización con fuentes municipales.

## Gestión y persistencia

La prueba anual convocó Junta, ejecutó campaña, celebró Asamblea y asignó 32 portadores. Procesó 52 cierres con restauración JSON, 13 ensayos, 121 apuntes incluido el saldo inicial y un cobro anual de cuotas. Terminó con 624 socios y 10.975 € de simulación. Se contrastó un cierre directo y el avance continuo con culto y flores. Se probó el rechazo de costes manipulados y vencimientos incoherentes. Las pruebas históricas cubren además 12 temporadas. No se ha ejecutado un mes entero de movilidad con renderizado.

En Chromium se recorrieron los paneles de gestión, un alta, un pedido de flores, un culto, un turno, una votación de Asamblea, notificaciones y el cierre. La semana 2 conservó 601 fichas, 4 bienes y ambos vencimientos completados. El recorrido de desarrollo no registró errores de página. Se realizaron capturas a 1152 × 768 y 390 × 844. La comprobación de la compilación final repitió el alta, el pedido, el culto y el cierre desde el HTML local y leyó el estado guardado. No se han certificado Safari, iOS ni Android.

## Rendimiento e imagen

Node 24.24, Three.js 0.180.0, Chromium 143 con ANGLE SwiftShader en Linux, sin GPU física de referencia. Los perfiles de desarrollo de la capilla usan 1050 × 770 y reducción de movimiento, cuatro cambios de cubierta y diez intervalos de requestAnimationFrame por cambio. La máquina también ejecutaba pruebas intensivas con cargas variables. Son observaciones de bloqueos, no cifras representativas de juego ni una prueba causal.

| Medida | Base | Desarrollo |
|---|---:|---:|
| HTML, bytes | 23.279.099 | 23.303.273 |
| Primer intervalo de apertura | 26.753 ms | 33.073 ms |
| Segundo ciclo de apertura | 828 ms | 7.054 ms |
| Intervalo medio de los 40 | 3.779 ms | 6.656 ms |
| P95 de intervalo, rango más próximo | 8.495 ms | 28.193 ms |
| Mayor intervalo | 26.753 ms | 36.931 ms |
| FPS agregados durante los cambios | 0,265 | 0,150 |

La precarga recurre a periodos ociosos y espacia la subida de texturas y lectura de piezas. No se acredita apertura fluida. En el recorrido controlado de la alfa, perfil bajo y fotogramas manuales, el puente registró 23 llamadas y 44.061 triángulos, la plaza 30 y 158.678, la ría 41 y 376.310. El interior durante la transición registró hasta 210 llamadas. Los recuentos de Three.js corresponden al pase registrado. No se midió memoria de vídeo ni se aislaron todos los shaders. La galería incluye transiciones incompletas. La vista del altar muestra la espadaña y la cubierta al principio del corte. Noche y precipitación se capturan durante el cambio, sin esperar una estabilización atmosférica. El nuevo tono neutro, la luz ambiental y la retención del detalle cercano no representan una renovación completa de materiales.

## Aceptación

| Criterio | Resultado | Evidencia o carencia |
|---|---|---|
| Ausencia de regresiones críticas | Pendiente de comprobación | Repetir batería en el último commit y revisar rotación del muelle |
| Navegación peatonal | Parcialmente superado | 48 horas, componentes aislados |
| Recorridos del aparcamiento | Parcialmente superado | Bordes y puntos sin clasificar |
| Autobuses | Parcialmente superado | L1 exterior, radio y dársenas pendientes |
| Apertura fluida de capilla | No superado | Bloqueos con SwiftShader |
| Geometría protegida | Superado | Sin cambios de mallas ni altimetría y pruebas históricas del puente |
| Recursos nuevos de Claude | Bloqueado por dependencia externa | Falta aprobación o entrega verificada |
| Gestión económica persistente | Superado | Conciliación, reservas y cierres con recargas |
| Registro de cofrades | Superado | Altas, bajas, puestos, búsqueda y persistencia |
| Junta Directiva | Parcialmente superado | Votos y actas, sin deliberación autónoma completa |
| Inventario patrimonial | Parcialmente superado | Encargos recibidos, catálogo incompleto |
| Calendario integrado | Parcialmente superado | Vencimientos sincronizados, asistencia física parcial |
| Mejora gráfica | Parcialmente superado | Comparativa, falta validar calidad y rendimiento |
| Interfaz renovada | Parcialmente superado | Centro y HUD, traducción y adaptación pendientes |
| Guardado y carga | Parcialmente superado | Migración sintética, faltan partidas reales intermedias |
| Controles principales | Pendiente de comprobación | Se probó el recorrido principal, sin barrido exhaustivo |
| Compilación jugable | Superado | HTML local probado con Chromium |
| Documentación de la candidata | Superado | Cambios, estado, recuperación, pruebas y pendientes |

## Comprobación adicional de migración

Se usaron los módulos originales de 0.36.11 y 0.36.12 para simular 45 vehículos por versión sobre terreno plano, con entrada, marcha atrás e incorporación a diferentes alturas del trayecto. Los 90 casos conservaron identidad, plaza y avance relativo con tolerancia de 10⁻⁸. Se comprobó una segunda restauración y se compararon censo y libro contable. Son escenarios sintéticos construidos con los motores anteriores. No prueban el comportamiento de una partida real de Edgar ni el tráfico simultáneo de 45 maniobras.

## Repetición aislada sobre el HTML entregado

Chromium 143.0.7499.0, dos procesos consecutivos, ANGLE SwiftShader, 1050 × 770, reducción de movimiento, sin los otros ensayos en ejecución. Se abrió una carrera limpia, se omitió el tutorial, se pulsó el indicador de la capilla y se esperaron seis segundos antes de retirar la cubierta. Una medición por versión. Tiempos desde el inicio del clic hasta los callbacks de animación, sin medir la presentación física del monitor.

| Control | 0.36.12 | 0.37.0-alpha.1 |
|---|---:|---:|
| Navegación hasta el evento de carga | 31,17 s | 58,79 s |
| Duración síncrona del clic | 35,7 ms | 70,3 ms |
| Primer callback | 3,81 s | 5,14 s |
| Segundo callback acumulado | 9,64 s | 12,06 s |
| Interior / GLB | módulo / cargando | módulo / cargando |

La candidata empeoró en esta repetición. No se alcanzó el objetivo de dos segundos. No atribuir el cambio a una sola causa sin perfilar el trabajo de escena, iluminación y precarga por separado. Revisar esta regresión antes de promover la rama.
