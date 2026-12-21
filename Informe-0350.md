# Misericordia Manager 0.35.0 · Viveiro Inteligente

**Entrega de desarrollo del 21 de diciembre de 2026.** La ciudad mantiene residentes identificables aunque salgan del encuadre. Se pueden seguir a pie, en actividades y en el tráfico. La capilla incorpora el retablo y las dos imágenes de la rama de interior. El motor registró 3.054 viajes, 220 conversaciones, 477 regresos y 602 salidas de vehículos durante tres días. El resultado es jugable, con limitaciones importantes en horarios, contactos, densidad y extensión de la red vial.

- Rama de desarrollo [astra/0350-viveiro-inteligente](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/tree/astra/0350-viveiro-inteligente). Se mantuvo la base 0.34.0. No se modificó la web oficial ni se fusionó con producción.
- Código ensayado `e42a5414151d469c1bb313c481cc1213c9e4ad8c`. [Ejecución de validación](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/actions/runs/50796633631).
- Integración del HTML en GitHub `7553699533679a48049eff481bdd3fc42efa8082`. El cierre documental posterior conserva el juego y retira el paso puntual de publicación de la rama.
- SHA-256 del HTML autónomo `3356d9b4ece4c6a4572d2a8d5e3e68f05cc6ef92ab3181953a904b0853926473`.

## Cómo probarlo

1. Guarda el HTML y ábrelo en Chrome con WebGL 2. Crea una partida y omite la introducción para arrancar al mediodía. El archivo incluye también los tres modelos del presbiterio.
2. Pulsa el reloj de la parte superior. En **Viveiro vivo**, selecciona un ciudadano o un vehículo y pulsa **Seguir con la cámara**. También puedes tocar la figura. N1 empieza en el atrio y se dirige a la plaza. Usa la velocidad de juego para acortar la espera. La cruz del recuadro de seguimiento libera la cámara.
3. En el mismo panel, busca **Familia**, **Conversación**, **Footing**, **Descanso**, **Dos ruedas**, **Emergencias** y **Aparcamiento**. Los accesos dependen de que haya un caso activo. V1 puede estar aparcado durante varias horas de juego. Elige otro vehículo para observar circulación. El puente puede quedar vacío durante el ensayo procesional.
4. En **Capas**, usa **Retablo e imágenes**, **Ecce-Homo** y **Nuestra Señora de la Clemencia**. Comprueba el pavimento con la capilla abierta y cerrada. Santa María conserva su control de cubierta.
5. En **Perfil de ciudad**, empieza con Normal. Personalizado permite variar tráfico, población y detalle por separado. En equipos lentos usa Reducido. Para caminar con el presidente, abre **Presidente → Caminar** y elige un destino. El avance de semana, la Junta y la actividad de las otras cofradías siguen disponibles.

## Comparación y estado de las operaciones

| Área | 0.34.0 | 0.35.0 | Estado |
|---|---|---|---|
| A · Población | Preferencia inicial de 18, con límite según detalle | 150 identidades iniciales y cuatro perfiles de 50 a 600. La población en la calle varía | Completada y verificada para creación y conservación de identidades |
| A · Inteligencia | Actividad local y temporizadores | Domicilio lógico, centro, ocupación, vínculos y plan siguiente. Viajes y descanso según franja y clima | Implementada parcialmente. Quedan horarios anómalos |
| A · Navegación | Cruces conflictivos y viajes cortos | Selección de objetivos, reservas, separación, esperas, recorridos entre barrios | Implementada parcialmente |
| A · Interacción social | Encuentros breves | Interlocutores, grupos, carrera, bancos y mesas ocupables | Implementada parcialmente. Grupos principalmente de dos, con posibles separaciones |
| A · Edificios | Entrada y salida recurrentes | Seis hojas animadas y ocupación asociada a cuatro destinos | Implementada parcialmente. Se simula el umbral. Casas, empleos y compras genéricos se resuelven como estados, sin interior individual |
| B · Tráfico | Dos recorridos de paso más cortos y una maniobra cíclica | Dos sentidos de 1.352 y 1.240 m, derivación de P2, prioridades, peatones, clima y cortejo | Implementada parcialmente. Sin red completa, desvíos generales ni cambios de carril |
| B · Vehículos | Poca variación y conductor sin persistencia | 14 categorías registradas, incluidas bicicletas, motos, reparto y tres servicios de emergencia | Implementada parcialmente. Los servicios activan señales y respuestas simplificadas. La sirena está implementada sin verificación auditiva suficiente |
| B · Aparcamiento | Temporizador de ida y vuelta | Actividad de trabajo y recuperación de V1 por el conductor | Completada y verificada solo en P2. Extensión a las demás plazas pendiente |
| D · Personajes | Siluetas de detalle reducido | Edades, atuendos, proporciones, roles, grupos y movimiento por piezas | Implementada parcialmente. No hay animación esquelética avanzada |
| D · Gráficos | Materiales y clima anteriores | Fachadas, persianas, ventanas, reflejos, suelo húmedo, vegetación y acabados dependientes de detalle | Implementada parcialmente. Iluminación y contacto aproximados |
| D · Animación | Caminata y maniobra sencilla | Posturas, carrera, asiento, articulación de vehículos, puertas y transiciones de actividad | Implementada parcialmente. Falta validar todas las transiciones de cerca |
| D · Capilla | Interior ligero y césped visible | Pavimento con la huella urbana y tres modelos cargados bajo demanda | Completada y verificada la integración. Fidelidad artística parcial |
| H · Rendimiento | Menos población y más llamadas de dibujo | Instancias, índice espacial, niveles de detalle y simplificación lejana | Implementada parcialmente. La tasa media de cuadros bajó en software |
| H · Estabilidad | Ensayos cortos de tráfico y Chrome | 72 h de motor, 119 pruebas y recorrido en navegador | Completada y verificada en ese alcance. Rendimiento físico sin verificar |
| H · Persistencia | Partida de gestión y personaje | Identidades, posiciones, relaciones, vehículos, puertas, plaza y reloj | Completada y verificada en restauración y migración ensayadas |
| Juego | Presidente, calendario, Junta, cofradías y ensayo | Fichas y seguimiento individual, perfiles y vistas patrimoniales | Completada y verificada en los recorridos indicados. Revisión lingüística integral pendiente |

## Territorio, fuentes y decisiones

Se mantuvo el atlas de 64 cuadrículas. La única supresión de bordillos está en **C7**, con 42 segmentos de Benito Galcerán y 56 de Ramón Canosa que invadían el enlace, según la regla de intersección sobre la cartografía existente. Se ajustaron la nave y los accesos de Misericordia en **C1** y el control de cubierta de los claustros en **D7**. Los umbrales de Santa María, San Francisco y el mercado se sitúan en **F7, D7 y D6**. La terraza de juego se ubica en **E6**. P2 y sus ramales usan **B1 y B2**.

Las dos líneas de paso atraviesan A2, B2, B1, C1, C2, D2, D3, D4, E4, E5, E6, D6, C6, C7, B7 y A7 en conjunto. Atravesar una celda no constituye una reconstrucción de esa zona. Los materiales se aplican por lotes en toda la ciudad. El semáforo toma como referencia el nodo OSM 1227767482 y usa fases de juego. Las reglas de STOP, ceda y glorieta se prueban de forma controlada. No se añadieron señales reales sin ubicación acreditada. El cortejo retiene el tráfico y permite reanudarlo. Sigue pendiente el desvío por itinerarios alternativos.

Los modelos proceden del módulo de capilla conservado en el repositorio. Tienen 127.011 triángulos en el retablo, 72.080 en el Ecce-Homo y 51.661 en la Clemencia. Son reconstrucciones interpretativas. Las coincidencias de los binarios y la revisión en Chrome acreditan su integración, sin certificar exactitud fotográfica. La documentación del módulo detalla referencias y aproximaciones. Los nombres, empleos, hogares, actividades y mobiliario de simulación no constituyen un censo ni un inventario real de Viveiro.

## Pruebas y evidencias

Las 119 pruebas de Node pasaron en local y en Actions. Las siete prolongaciones y maniobras tienen 3.559 muestras de eje, con comprobación lateral, sin errores de apoyo en esas muestras. El ensayo principal ejecutó 86.400 pasos de 50 ms de simulación, con una restauración en el minuto 120. La partida de navegador se probó aparte. No se mantuvo el navegador abierto durante 72 horas.

| Comprobaciones solicitadas | Resultado y cobertura |
|---|---|
| 1–11 · Ciudadanos | Seguimiento diario de N1 en CSV, actividad nocturna, encuentros, terraza, edades, deporte y 20 peatones en cruce. Hasta 143 residentes en casa antes de las 05:00. El horario particular de N1 y los contactos quedan abiertos. |
| 12–18 · Edificios | Giro reversible de seis hojas, ocupación, estancia, reentrada, pavimento, selección y cubierta. Las series de cámara solo cubren parte del movimiento de puertas. |
| 19–33 · Tráfico | Trayectorias de seis vehículos, pruebas de control de paso y persistencia, recuperación de P2, 10 servicios prioritarios y 9 reacciones registradas. Los casos de prioridad se verifican por lógica y trazas. No se filmó cada servicio, la maniobra completa ni cada señal. |
| 34–44 · Estabilidad | Jornada, perfiles, recuperación y comparación. Chrome abrió el HTML local, leyó una partida 0.34.0, permitió pasar a 300 vecinos y volver a Auto, pausar, seguir la procesión hasta liberar el corte y llevar al presidente a la plaza. Se firmó el acta de 602 miembros, se avanzó a semana 2 y se recuperaron posiciones. La emulación táctil comprobó controles, Junta y cambio a gallego. |

Hay 51 capturas reducidas de ambas versiones, incluidas 27 imágenes de secuencias. El paquete dinámico contiene fotogramas ordenados, lecturas asociadas de Chrome y dos CSV de una ejecución local independiente. No hay grabación continua. La serie final del puente muestra tráfico. La ocupación varía con las restricciones y la hora. Las trazas permiten comprobar el desplazamiento aunque un vehículo no esté en el encuadre. Faltan vistas dedicadas de todas las emergencias, la reparación de C7 y la maniobra completa de recuperación. Las pruebas no descartan regresiones menores de interfaz, del minimapa o de traducción.

## Rendimiento medido

Chrome 159 en Linux, WebGL 2 mediante SwiftShader, 1280 × 800, escala 1, nivel gráfico 0 y movimiento reducido. Se compararon las versiones en el mismo proceso, con sus respectivas cargas de población. Se tomaron 11 intervalos por cada una de cinco vistas, excluyendo el salto inicial. El arranque incluye acciones automáticas. Los tiempos pueden variar entre ejecuciones.

| Medida | 0.34.0 | 0.35.0 |
|---|---:|---:|
| FPS medios | 2.97 | 2.79 |
| Tiempo medio por cuadro (ms) | 336.96 | 358.47 |
| Percentil 95 (ms) | 550 | 466.7 |
| Llamadas de dibujo | 74.13 | 38.71 |
| Triángulos por cuadro | 112117 | 117283.2 |
| Geometrías | 196.45 | 93.15 |
| Texturas | 12.53 | 15.53 |
| Heap JS antes de GC (MiB) | 273.5 | 322.5 |
| Heap JS después de GC (MiB) | 37.0 | 33.5 |
| Arranque con acciones (s) | 8.66 | 6.676 |

Las llamadas de dibujo bajaron un 47,8 %. El tiempo medio por fotograma subió 21,51 ms y el percentil 95 bajó 83,3 ms. El heap previo a la recolección fue mayor. El retenido después fue 3,5 MiB menor. Los FPS corresponden a software. La emulación de 390 × 844 solo acredita funcionamiento táctil en Chrome. Los objetivos de 30 y 60 FPS en hardware siguen sin verificar.

| Residentes / tráfico objetivo | Minutos virtuales | Pico de vehículos | Máximo de peatones con espera superior a 3 s |
|---|---:|---:|---:|
| 50 / 25 | 180 | 25 | 1 |
| 150 / 60 | 4.320 | 71 | 2 |
| 300 / 120 | 180 | 120 | 4 |
| 600 / 240 | 180 | 184 | 36 |

El objetivo vial varía según hora, lluvia, festivos y disponibilidad de espacio. En Ultra quedaron 22 peatones en espera al final del ensayo corto. Conviene mantener el perfil Normal hasta resolver esa congestión. En Node, sin dibujo, el heap retenido en Normal se situó entre 109,23 y 109,48 MiB desde el minuto 720. Esto no descarta fugas de GPU.


## Incidencias comunicadas

El ensayo de referencia simula tres días desde el mediodía con 150 residentes, objetivo de 60 vehículos y el presidente en el atrio. Los contadores se leen cada minuto virtual. Una distancia entre centros no equivale a la distancia entre las prendas de dos modelos.

| Caso | Diagnóstico y corrección | Estado y evidencia |
|---|---|---|
| Vecinos sin interacción | La actividad anterior no mantenía vínculos individuales entre partidas. Ahora las parejas comparten planes, se reservan asientos y los interlocutores cambian juntos de estado. | Implementada parcialmente. 220 conversaciones, 82 usos de asiento y escenas de charla y terraza. No hay diálogo libre ni relaciones familiares complejas. |
| Recorridos demasiado cortos | Parte de la población se gestionaba por visibilidad y con objetivos locales. Se conservaron los nodos transitables y se separó la identidad del dibujo. | Implementada parcialmente. N1 llega desde Misericordia hasta la plaza en el minuto 624. La vuelta termina a las 07:47 del día siguiente. Un segundo de marcha cuesta un minuto de calendario. Los trayectos largos todavía consumen demasiadas horas de juego. |
| Entrada y salida continua en la capilla | La visita se trataba como una secuencia temporizada. Cada acceso tiene ahora usuario, hoja, ocupación, permanencia y control de reentrada. | Completada y verificada para la regresión reproducida. La prueba sigue al visitante durante su estancia y salida. Hubo 39 visitas de capilla y cero reentradas anómalas registradas en 72 h. |
| Peatones que se atraviesan | La separación en calles estrechas, el presidente en el atrio y la salida simultánea de asientos creaban conflictos. Se añadió búsqueda por proximidad, paso lateral, espera y maniobra al levantarse. | Implementada parcialmente. Los 20 caminantes del ensayo de puente pasaron con 0,72 m de separación mínima. En la ciudad se observó hasta una pareja a menos de 0,52 m al mismo tiempo, 34 esperas largas y hasta dos personas bloqueadas a la vez. Ninguna al final. |
| Vehículos que desaparecen | Se alcanzaban extremos de líneas cortas dentro de la vista. Se prolongaron los dos recorridos y se independizó la vida del vehículo de la cámara. | Implementada parcialmente. 663 entradas acumuladas, 602 salidas, 61 vehículos presentes y cero pérdidas de identidad. La baja sigue ocurriendo en el extremo de la vía. Si se mira ese extremo puede verse la retirada. El ocultamiento por distancia tampoco se ha descartado en todas las vistas. |
| Coche aparcando y saliendo en bucle | P2 alternaba marcha y retroceso tras 14 y 4 segundos. Ahora hay reserva, destino laboral, conductor, permanencia, recogida, maniobra y reincorporación. | Completada y verificada en P2. Cuatro estacionamientos, tres recuperaciones, uno en curso y cero repeticiones anómalas. Permanencia máxima observada de 301,8 minutos virtuales. El resto de plazas decorativas no tiene este comportamiento. |
| Paradas injustificadas sobre el puente | La interacción entre peatones y colas podía bloquear ambos sentidos. El peatón reserva el cruce al llegar y quien ya ha entrado puede despejarlo. Se usa una zona de detección orientada. | Implementada parcialmente. Cero paradas con motivo «marcha» de más de un segundo entre z 325 y 480, cero atascos de más de 240 s registrados. La espera en cola llegó a 220,95 s. El detector no prueba que cada espera de todos los vehículos estuviera justificada. |
| Césped dentro de la capilla | La planta del módulo presupone muros interiores más gruesos. La nueva solera ocupa la huella original, con las coordenadas de las losas ajustadas y una única superficie activa. | Completada y verificada. 4.085 rayos, holgura mínima de 9,4 cm respecto al terreno, comprobación al abrir y cerrar y vistas de día y noche. |
| Cubierta desmontable de los claustros | El control permitía separar una cubierta sin interior jugable. Se retiró la acción del panel y se bloqueó también en la API. | Completada y verificada. Se mantiene la selección del edificio. Capilla y Santa María siguen admitiendo desmontaje. |

#La captura de la Xunta de Goberno en gallego muestra la fecha abreviada del reloj en inglés en Chrome Linux, aunque la cabecera y el acta se muestran en gallego. Falta asegurar un formato de fecha propio cuando el navegador no resuelve el idioma solicitado.

### Límites de la validación

El contador de proximidad detecta pares en muestras, sin dar una duración precisa de cada contacto. Las métricas de rutas y reentradas no detectan todos los ciclos semánticos. Los ensayos de retención con recolección de memoria y de liberación de geometrías cubren una sesión finita. Falta certificar sesiones largas con GPU física, cambios continuos de interiores y los perfiles más densos.
