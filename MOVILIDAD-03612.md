# Misericordia Manager 0.36.12 · Movilidad y estabilidad

**Candidata de desarrollo con incidencias abiertas.** Mantener la rama estable y la 0.36.11 disponibles. No se recomienda fusionar mientras queden recorridos sin certificar.

## Resultado del ensayo integrado

Dos días virtuales de 28 800 pasos cada uno con 172 residentes, sin contar al presidente, al pasaje especial de la L1 ni a los conductores del muelle. Las identidades se cotejan tras cada día y se recupera la partida dos veces. El resultado detallado está en audit/final3612.json.

| Control | Resultado |
|---|---|
| Muestras de residentes en fase viaje sobre asfalto fuera de paso | 0 |
| Episodios de quietud en viaje superiores a 5 s a ×1 | 0 |
| Máxima quietud exterior medida sin charla, asiento ni espera de cruce o transporte | 4.40 s |
| Residentes en casa a las 03 h | 166 y 162 |
| Viajes por encima de 20 cm en un paso de 50 ms de marcha | 0 |
| Esperas registradas por el control de cruce | 2 |
| Solicitudes de ruta fallidas | 7 |
| Entradas hasta bajar del coche y salidas hasta reincorporación | 12 y 10 |
| Vueltas de la L1 con tráfico | 6 |
| Subidas y bajadas de la L1 | 36 y 36 |
| Duración de la prueba sin renderizado | 228.9 s |

No confundir las entradas y salidas totales con ciclos emparejados. Había plazas ocupadas al inicio. El barrido de las 75 plazas obtuvo cero muestras fuera de la zona rodada en 763 956 puntos de entrada y 573 075 de salida. Quedan 521 muestras en bordes de otros carriles y 16 355 sin clasificar. Las rutas a pie desde las plazas dieron 22 233 muestras sobre asfalto, incluidas posibles travesías y zonas de desembarque. No se pueden certificar como itinerarios peatonales seguros. La siguiente integración debe resolver el acceso desde las baterías hasta la acera, con cruces protegidos y prioridad coordinada. Los números de muestras describen puntos geométricos, no colisiones ni personas únicas.

## Recuperación y reproducción

La rama de GitHub `astra/movilidad-03612` parte de `astra/viveiro-vivo-salto-generacional` en `03709f5691b3ef98343830514ed251ba99f4d472`. El historial local independiente partía de `0b4411c0e7073dbdddc2c2804021ba9bc58f2151`. Se cotejaron los blobs originales de los archivos editados. `develop` estaba en `4bd31ec20785fd01b7006091fa19d9e0605b9d00`. Se conservan las ramas originales. En el árbol local no estaban DESARROLLO-COMUN.md ni MATRIZ-0260.md. Se consultó la recopilación disponible de decisiones y las instrucciones de rendimiento, calidad y WebGL del paquete del proyecto.

Con Node 24, instalar con `npm ci`, ejecutar `npm run build` y abrir el nuevo Misericordia.html con WebGL 2. La compilación genera un HTML autónomo con el código del trabajador de texturas integrado. La partida del navegador no está incluida. Usar un perfil separado para la primera prueba, especialmente si se conserva un coche a mitad de una maniobra antigua. Los recorridos nuevos tienen longitudes diferentes y queda pendiente migrar la posición longitudinal de esos guardados.

El HTML de entrega tiene SHA-256 `173a70867b37b9747c1e1a10d431b36842f828fbe33be96f4bf87fd9d78b467e`.

## Cambios y límites

- **Red de residentes.** Se duplican las conexiones peatonales, se muestrean los enlaces cada 20 cm contra los triángulos de viario20 y se recalculan componentes antes de buscar destinos. La red de vehículos sigue separada. Se controla la evasión lateral y se comprueba la aproximación de coches en pasos sin regulación. Algunos componentes quedan aislados. El conductor de P2 tiene un destino de proximidad cuando el empleo anterior ya no resulta accesible.
- **Rutinas.** Se conservan hogares, turnos, relaciones, portales y estados domésticos. Se evitan planes compartidos entre componentes incompatibles. El regreso se escalona desde las 22 h. La supervisión de progreso distingue el cruce, las esperas, la charla y el trabajo. Se prueban maniobras de salida en 48 direcciones, con control de ocupación y un historial circular de 32 incidencias. Los umbrales se miden en tiempo de simulación activa. A ×1 un minuto virtual equivale a un segundo de marcha. Las pausas del navegador, el modo acelerado y la suspensión de pestañas impiden certificar cinco segundos de reloj real.
- **Muelle.** El giro por la rotonda conecta el carril de ida con el vial de servicio. Se conservan E1–E75, la reserva de maniobra y la salida con cesión al carril de vuelta. Se rebajan los bordillos interiores junto a las marcas de estacionamiento. No se han alterado las huellas, la topografía ni los modelos de Claude. El barrido a intervalos de 20 cm comprueba nueve puntos de una carrocería de 4 × 1,80 m. El muestreo no cubre todas las dimensiones ni garantiza el espacio entre coches simultáneos. Revisar la orientación al pasar de retroceso a incorporación y los sentidos legales antes de aceptar la geometría.
- **L1.** En Capas, elegir L1 para ver la parada exterior. El servicio circular usa una ventana de salida en horas impares desde las 7 hasta antes de las 21 h, sujeta al tráfico. Es una programación de juego. El microbús de 5,8 × 2 m tiene ruedas directrices, puertas correderas, parada, embarque, desembarque y guardado. Tres viajeros específicos recorren la acera y esperan. Falta integrar los 172 residentes, los accesos del edificio y las dársenas. Los puntos de parada se documentan en linea3612.mjs. Coordinar con Claude el paso a través de los cerramientos, sin abrir huecos en los modelos patrimoniales. La prueba aislada detectó un radio mínimo de 2,35 m, demasiado cerrado para certificar conducción realista. No se ha homologado un autobús de tamaño estándar ni el respeto de todas las prioridades.
- **Capilla.** Se prepara una sola instancia. El trabajador genera mapas con OffscreenCanvas, los transfiere de uno en uno y el renderizador inicializa las texturas. Se conservan los GLB. Hay una vía de respaldo en el hilo principal. La preparación de la geometría, los materiales y la carga GLB siguen teniendo coste. No se aisló el tiempo de compilación de cada shader ni el consumo exacto de VRAM.
- **Edificios.** Se amplían los umbrales, se separan las distancias de entrada y salida y se almacenan hasta doce variantes para evitar reconstrucciones al volver. Las fachadas lejanas genéricas conservan puertas, balcones y galerías cuando corresponden. En el barrido 104→106 se conservaron los lotes detallados de plaza, capilla y estación. A 218 todavía se produce una sustitución visible. No se certifica equivalencia de todos los edificios.
- **Atlas.** Se mantienen las 64 celdas, con ocupación inicial y portales en vida3612. El trabajo es transversal. No se reconstruyeron edificios ni se produjo un nuevo Blender. El área de la estación corresponde a C6 según fuente30.js. Las referencias provienen de los datos del proyecto, sin horarios reales ni verificación municipal externa.

## Perfil de Chromium

Chromium 143 con SwiftShader a 1050 × 770. Se pulsó el control cuatro veces y se registraron diez intervalos de requestAnimationFrame por pulsación. Se midieron compilaciones de desarrollo durante las pruebas, con carga concurrente distinta y sin GPU física. La frecuencia agregada incluye los propios bloqueos. No representa los FPS de un ordenador de juego.

| Medida | 0.36.11 | 0.36.12 durante desarrollo |
|---|---:|---:|
| Primer fotograma al abrir | 36 642 ms | 5 056 ms |
| Segundo ciclo de apertura | 10 802 ms | 1 983 ms |
| Intervalo máximo de los cuatro cambios | 36 642 ms | 20 642 ms |
| Frecuencia agregada de los 40 intervalos | 0,30 FPS | 0,24 FPS |
| Mayor tarea larga observada antes de abrir | 10 859 ms | 25 057 ms |

Se completaron las dos aperturas y dos cierres en cada HTML. El tiempo previo a la primera apertura empeoró. Se observaron 2,22 s en la construcción del interior y 28,02 s transcurridos hasta completar los GLB en paralelo con el resto de trabajo. Estos intervalos no son sumables. El peor bloqueo inicial se redujo al pulsar el botón, pero parte del coste se trasladó al inicio. Falta un perfil comparable en hardware acelerado. Las capturas son de desarrollo, previas a ajustes posteriores de caché y circulación.

## Pruebas reproducibles

Ejecutar desde la raíz con `npm test`. La primera pasada detectó cuatro fallos. Se corrigieron la importación ESM, el cero negativo al serializar, el itinerario deportivo y la enumeración exacta de cambios aceptados en la prueba de firma histórica. La segunda pasada superó 123 pruebas sin omisiones. Tras cambiar la detección de llegada al bordillo, se repitieron las cinco pruebas de movilidad, el ensayo del semáforo y la simulación integrada. El ensayo anterior había señalado 33 muestras de asfalto en el extremo oeste del paso. El umbral de llegada ahora se amplía de 24 a 42 cm solo sobre acera. Los registros de desarrollo se conservan en audit/evidencia3612.

Ejecutar con Node los archivos de audit llamados ensayo3612.mjs, semaforo3612.mjs, barrido3612.mjs, cobertura3612.mjs, bus3612.mjs, contrato3612.mjs y lod3612.mjs. El ensayo usa el reloj del juego y una restauración cada día. El muestreo de asfalto de residentes considera la fase viaje y nivel calle fuera de cruces. No cubre los tramos privados de portal, los conductores que caminan ni todas las superficies sin clasificar. Las pruebas gráficas usan Python, Playwright y la variable CHROMIUM apuntando al ejecutable. Ejecutar `python audit/perfil3612.py Misericordia.html despues` y `python audit/estacion3612.py Misericordia.html`.

Los dos puntos de espera del puente se desplazaron físicamente desde el asfalto a las aceras. En ambos sentidos el ensayo específico comprobó tres segundos de espera sin desplazamiento, cambio de señal y llegada en 6,95 y 7,00 segundos. El barrido del microbús cubrió 48 090 puntos. El ensayo aislado de 48 horas con 16 restauraciones registró ocho vueltas, 48 subidas, 48 bajadas y cero aperturas en movimiento. Los datos de tráfico combinado se presentan por separado.

La cobertura de conductores a pie y el perfil gráfico se midieron antes del último ajuste de bordillo.

El ZIP de fuentes incluye la base recuperable en restauracion/Historial-03611.bundle. Para reconstruir esa base en una carpeta nueva usar `git clone -b astra/viveiro-vivo-salto-generacional restauracion/Historial-03611.bundle base-03611`. La raíz del ZIP ya contiene el código de la revisión 0.36.12. La recompilación desde el archivo Git local limpio con dependencias instaladas produjo el mismo SHA-256 que la entrega.
