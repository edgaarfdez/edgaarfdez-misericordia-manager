# Misericordia Manager 0.34.0 · Viveiro Vivo

**20 de diciembre de 2026 · Rama de desarrollo `astra/0340-viveiro-vivo`**

## Cómo verlo en cinco minutos

Descarga el HTML y ábrelo en Chrome con WebGL 2 y aceleración gráfica. El archivo funciona sin servidor. Al empezar una partida puedes omitir el tutorial. La partida se guarda en el navegador. Con archivos locales, cambiar de ruta o de nombre puede aislar el guardado. Conserva el HTML anterior y sus datos. La migración se probó cargando un guardado 0.33.0 en el almacenamiento de la nueva versión.

1. Deja correr el reloj a ×1 frente a la capilla. Sigue una de las dos puertas y pulsa el indicador de culto para ver cómo cambia la ocupación.
2. En **Cofradías**, abre una entidad y luego pulsa **Seguir cortejo** o **Ver ensayo ahora**. El ensayo arranca por sí solo a las 12:10 del primer día de juego. A ×12 tarda unos 26 segundos de simulación sin contar la ralentización de equipos con baja tasa de imágenes. También se convoca los sábados y en la Semana Santa simulada.
3. Pulsa **el reloj → Ponte da Misericordia**. Vuelve al reloj y activa **Diagnóstico vial**. Las líneas muestran los carriles. Cada coche indica destino, prioridad, velocidad real y objetivo, precedente, motivo y segundos de espera. Durante el corte se vacía el puente. Tras la llegada, deja tiempo para que los vehículos lleguen desde los accesos.
4. En el reloj, cambia **Cielo** a lluvia intensa. En **Capas** cambia a noche. Devuelve el tiempo a automático cuando quieras. Los indicadores admiten todos, solo actos u ocultos.
5. En **Presidente** entra a caminar, elige Praza Maior y activa **Correr** o pulsa R. Puedes soltar la cámara. La velocidad de marcha y la del reloj son controles distintos. Avanzar semana sigue siendo una decisión del jugador.

## Aceptación

| Criterio | Estado | Evidencia y alcance |
|---|---|---|
| Actividad urbana autónoma | Completado | El reloj avanza al jugar. Se ven visitas, conversaciones, tráfico y actividades sin dar órdenes. |
| Peatones con destinos y rutinas | Parcial | Vecinos, turistas, visitantes, cofrades y secretaría eligen destinos por perfil, franja, clima y actos. Se conservan componentes locales de la red. Falta una población persistente con viviendas individualizadas. |
| Vehículos coherentes | Parcial | Dos carriles de paso, maniobra de aparcamiento, semáforo, espera y reapertura. Falta la red completa de cruces y rutas alternativas. Véanse las pruebas del puente. |
| Entrada y salida de edificios | Parcial | Seis accesos en cuatro lugares. La ocupación se calcula durante la visita. Los últimos metros son secuencias locales, sin continuidad de identidad con todos los transeúntes. No se añadieron domicilios, interior comercial, entrada de la casa ni local de ensayo sin validar. |
| Personaje controlable | Parcial | Aceleración, paso y carrera, giro, seguimiento, reacción al tráfico y ruta hasta la plaza. Continúa sobre la red peatonal. Falta validar exhaustivamente colisiones con mobiliario y todos los desvíos. |
| Renovación de la interfaz | Completado | HUD de gestión y tiempo, minimapa, mensajes de actos, escudo de la Misericordia y paneles de ciudad y cofradías. Se conservan pantallas anteriores. |
| Reloj, fecha y meteorología | Completado | Pausa, ×1, ×4, ×12, fecha, estación, temperatura y siete estados de cielo. El cierre semanal conserva el avance manual. |
| Indicadores de edificios | Completado | Selección, agrupación por proximidad en pantalla, filtro y fichas. El directorio reúne diez lugares, no todos los edificios de la malla. |
| Mejora gráfica global | Parcial | Luz estacional, atardecer, humedad, charcos, niebla, viento y oleaje. Se mantienen los cinco perfiles. Quedan materiales patrimoniales, sombras de contacto generalizadas, nubes volumétricas y reflejos físicos. |
| Otras cofradías independientes | Parcial | Siete fichas autónomas con caja, socios, turnos, estado patrimonial, actividades, reputación y relaciones. La Xunta coordina una agenda común simplificada. Falta profundizar en el gobierno y patrimonio de cada una. |
| Demostración autónoma | Completado | Un ensayo del Rosario con ocho fases, 259,22 m, salida, parada, llegada y levantamiento del corte. El seguimiento de cámara es opcional. |
| Integración | Completado | El mismo reloj determina calendario, luz, lluvia, visitas, población, intensidad vial, semáforo y corte. El acto se refleja en la interfaz, el mapa y la reputación. |
| Funciones anteriores | Parcial | Se probaron la migración, Junta, firma, avance de semana, paseo, guardado y gallego. La suite heredada se ejecutó completa. Queda probar cada combinación de menús y dispositivos físicos. |

## Tráfico y causa de las paradas

En 0.33.0 el vehículo al final de la vía esperaba a que la cámara dejara de verlo para salir del sistema. Con el extremo visible, se formaba una cola que podía ocupar el puente. Además, la detección por tangente en curva podía confundir la acera con el carril. El nuevo motor separa la vista de la marcha, proyecta los obstáculos en el arco de la vía y comprueba la cota. Las entradas y salidas usan un fundido de siete metros en el límite del corredor. Aún se puede percibir el fundido si se mira directamente ese límite.

| Ensayo controlado | Resultado |
|---|---|
| 180 s al mediodía, extremos visibles, sin obstáculos, paso de 50 ms | 0.33.0 terminó con 18 vehículos de paso inmóviles. En 0.34.0 hubo 44 salidas, cero inmóviles al final y circulación simultánea en ambos sentidos. |
| 1.800 s con hora punta, noche, lluvia, semáforo y corte de 150 s | 429 salidas, cero muestras detenidas en el tablero entre z 325 y 480, separación longitudinal mínima de 6 m entre centros en el mismo carril. La mayor espera en cola fue de 136,35 s. Esta prueba usa una lista de peatones vacía. |
| Obstáculo peatonal independiente a 38 m del origen de la vía 0 | El coche se detuvo a 34,82 m con causa peatón. Al liberar la vía llegó a 62,17 m a 4,7 m/s. |
| Apoyo de vehículos y anchura del ensayo | 2.444 muestras de eje en las tres vías. 649 controles laterales del recorrido procesional con ajuste del giro en Carlos V. Son comprobaciones geométricas discretas. |

El semáforo utiliza el nodo [OSM 1227767482](https://www.openstreetmap.org/node/1227767482) del mapa del proyecto. El plan de fases y velocidades son parámetros del juego. Hay verde, ámbar, despeje, fase peatonal y rojo. Falta coordinar explícitamente todos los peatones con su fase. STOP, ceda y prioridad de glorieta se prueban inyectando controles en un circuito aislado. No se colocaron señales sin ubicación comprobada. El motor sigue carriles muestreados, sin planificación completa de viajes, giros restringidos, cambios de carril ni selección de plaza libre. La maniobra usa una plaza y el corte regula los accesos, sin calcular desvíos urbanos. El detector de espera injustificada vuelve a evaluar el avance sin teletransporte. No garantiza resolver cualquier bloqueo.

## Simulación y documentación

El programa del [libro de mano de 2026](https://www.semanasantaviveiro.com/pdf/2026/librodeactos/librodemano26.pdf) de la [Xunta de Cofradías](https://www.semanasantaviveiro.com/) se usó para contrastar entidades y participación en actos, en particular las páginas 5–22 y 34–35. Se distingue la colaboración de O Nazareno dos de Fóra en el Prendimiento. Los marcadores de iglesias son referencias de actividad, sin atribuirles la condición de domicilio oficial. La consulta no permitió verificar un catálogo de escudos, hábitos, imágenes, sedes y páginas propias de todas las entidades. No se reprodujeron esos bienes. Para las reglas generales de circulación se consultó el [Reglamento General de Circulación](https://www.boe.es/buscar/act.php?id=BOE-A-2003-23514).

Las cifras, turnos, convocatorias, horarios comerciales y meteorología de la partida son ficticios. Santa María, Praza Maior, el entorno de Carlos V y Travesía forman un recorrido de juego. Es un ensayo con guía, filas, ocho portadores, andas provisionales sin talla, percusión y público. El cortejo se forma y se disuelve en los extremos. No reproduce un itinerario oficial ni el regreso de una procesión histórica. No hay relevos decididos ni gestión de otras entidades por el jugador. El programa de 2026 no se trasladó a 2027.

La actividad peatonal se calcula cerca de la cámara y las visitas se animan en los tramos de acceso con cotas muestreadas. El vestuario ambiental incluye bufandas y paraguas. El motor de gestión conserva la economía semanal. El reloj no contrata, firma ni descuenta acciones al jugador. La luz y los materiales se interpolan. Las ventanas y la vegetación se distinguen mediante color y orientación del material. Eso puede afectar superficies parecidas. La marea es sinusoidal, sin predicción real. La tormenta combina lluvia, viento y oscuridad.

## Validación reproducible

El [flujo de verificación](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/actions/runs/50662965948) ejecutó 100 pruebas con éxito, 86 heredadas y 14 nuevas. También pasaron la revisión viaria, regeneración del atlas, rutas, carriles y bandas peatonales, exportación GLB y control de uniones. La malla de inspección tiene 975 mallas y 2.042.736 triángulos. A ambos extremos del puente se contrastaron 97 pares de puntos por unión, sin huecos. En un barrido local separado se validaron 295.995 matrices de objetos visibles del grupo de visitas y cortejo sin valores no finitos.

El primer intento de Chrome detectó errores de geometría al cambiar de vista. Se inicializó la velocidad del peatón desde su creación y se protegió la animación antes del primer paso. La segunda ejecución acabó con cero errores de consola o de página. Se cargó una partida de la versión previa con 600 cofrades, se firmó un acuerdo que la llevó a 602 y se comprobó su persistencia en la segunda semana. Se emularon controles táctiles y gallego en una ventana de 390 × 844.

| Chrome 159 · 1280 × 800 | 0.33.0 | 0.34.0 |
|---|---:|---:|
| Arranque hasta partida operativa en la prueba | 13,14 s | 11,59 s |
| FPS medios | 2,33 | 2,11 |
| Tiempo medio de fotograma | 429,38 ms | 473,62 ms |
| Percentil 95 | 866,6 ms | 683,4 ms |
| Llamadas de dibujo por fotograma | 47,93 | 95,42 |
| Triángulos dibujados de media | 104.275 | 117.021 |
| Memoria JS antes de recoger basura | 262,6 MiB | 250,6 MiB |
| Memoria JS retenida tras recoger basura | 33,1 MiB | 36,6 MiB |

Se midieron 55 fotogramas por versión en cinco vistas en el mismo entorno de GitHub, perfil automático en nivel bajo y movimiento reducido. SwiftShader renderiza por software. El promedio de FPS disminuyó cerca de un 9,4 % y aumentaron las llamadas de dibujo. Conviene agrupar más figuras y materiales antes de subir la densidad. No se midió memoria de vídeo ni el consumo sostenido de una partida larga. Quedan sin validar los objetivos de 60 FPS en PC y 30 en móvil con hardware físico.

Las 20 capturas JPG de la versión nueva son copias reducidas de la prueba real. Las originales y los registros JSON están en el artefacto de la ejecución mientras se conserve. Las vistas de la plaza y del puente muestran el ensayo y el tráfico tras el corte. El vehículo 25 avanzó de 487,94 a 545,17 m en la serie registrada. En calles estrechas algunos tejados aún ocultan parte del cortejo. Las etiquetas de diagnóstico se solapan si hay muchos coches. La lluvia y las superficies mojadas aún tienen un aspecto estilizado.

Dos compilaciones sucesivas coincidieron byte por byte. [HTML verificado en GitHub](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/1757a446fc5b2cb2bf376250bae8b285a7230cc1), 9.029.541 bytes, SHA-256 `a624059c4ee906c82ddf4f0f32f4a6b2d3446924f92f1617b7a7c52bf88ba852`.

## Reproducción y recuperación

La base local `b1e8ed9` y la [versión remota 0.33.0](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/b16e397a3abb2581e39d0ca72816aa7b8a1e5ce9) conservan el mismo HTML, SHA-256 `7123f342f91c8f9c0f46a3b6a51cb7cebb62edf1b551ae30484b70767b57d477`. El trabajo se hizo en una rama separada sin promover cambios a producción. Se conservan las 64 cuadrículas.

Con Node 24, descomprime el ZIP, abre la carpeta de código y ejecuta `npm ci`, `npm test` y `npm run build`. El resultado es `Misericordia.html`. La exportación opcional se obtiene con `npm run glb`. Para comparar en navegador deja el ejecutable anterior en `base330/Misericordia.html`, instala Playwright para Python y ejecuta `python audit/web340.py` con la variable `CHROME` apuntando al binario de Chrome. El flujo de GitHub incluye también las comprobaciones geográficas, de uniones y exportación.

El nuevo código se concentra en `ciudad34.mjs`, `trafico34.mjs`, `calle34.js` y `tablero34.js`. Se integró en el motor y en los módulos existentes de paseo, movilidad, figuras, atmósfera y ría. Dos pruebas históricas se adaptaron para distinguir alturas al comprobar proximidad y aislar las conexiones nuevas al comparar la cámara anterior. El ZIP de código incluye los datos necesarios para construir la partida. Los maestros históricos de arte siguen en el repositorio.
