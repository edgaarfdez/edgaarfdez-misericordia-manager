# Viveiro entre motores · contrato inicial

Ejecutar desde la raíz `node audit/intercambio391.mjs intercambio391.json`. El resultado es local, en UTF-8. El script valida propietarios, cuenta las 64 celdas del Atlas-0390, cruza los identificadores y calcula SHA-256 de once entradas críticas. No accede a las partidas. No publicar los datos derivados sin revisar atribución y permisos.

## Georreferencia y convenciones

- Plano XZ en metros, Y hacia arriba. ETRS89 / UTM 29N (EPSG:25829). Origen 612721,259 E y 4835578,943 N. La matriz de paso al juego tiene filas (0,362, 0,93218) y (0,93218, −0,362). Para invertir con precisión, dividir la traspuesta por 0,362² + 0,93218². La función histórica aUTM omite ese divisor. Los puntos aproximados se etiquetan como tales. El GeoJSON del atlas conserva sus coordenadas originales.
- Altitud ortométrica REDNAP en metros menos 4,37. El MDT en altimetria/terreno.bin contiene diferencias por fila int16 en centímetros comprimidas con zlib, paso de 1 m. Conservar su JSON y aplicar las correcciones de rasante, apoyos y tablero. La cota bruta del cauce no es la del puente. Contrastar las 367 muestras de la red antes de migrar.
- Propuesta de escena Unreal en centímetros, X = 100 z, Y = 100 x, Z = 100 y. Validar orientación, normales, caras y transformaciones con puntos de control. Evitar doble inversión al importar glTF. Blender usa (x,−z,y). El origen local se mantiene para evitar problemas de precisión.
- El atlas contiene 752 propietarios únicos, 727 con huella en city.json. Las otras 25 entradas llevan null. Conservar la autoría por celda y los cruces compartidos. No deducir demoliciones ni reconstruir parcelas a partir de null. Hay 352 líneas viarias base. Los siete tramos de carriles35 pasan de milímetros a metros. Faltan los ajustes dinámicos de trafico35, límites, semáforos, pasos y enlaces. No es una malla navegable completa.

## Reutilización y adaptación

| Sistema | Tratamiento | Contrato y prueba de aceptación |
|---|---|---|
| Economía, inventario, cuotas y junta | Conservar reglas y casos de engine, junta33 y simulation | Comandos JSON versionados, ordenados por secuencia. Conservar las unidades monetarias y redondeos originales. Verificar saldo, cobros únicos y libro al cierre de 52 semanas |
| Socios, turnos y citas | Reutilizar hermandad37 como referencia ejecutable | Claves estables, bajas y responsable suplente, sin referencias a objetos Three. Repetir las mismas acciones y comparar los avisos |
| Reloj, agenda y calendario | Adaptar ciudad34 y calendario litúrgico | Conservar año, semana, minutos y citas ejecutadas, sin depender de FPS. Comparar saltos y pasos de un minuto durante 48 h |
| Partida y mundo | Sustituir solo el adaptador localStorage al portar | Sobre de versión, revisión, principal y respaldo, validación verify y escritura atómica. Mantener presidente, relaciones, necesidades, bienes y eventos persistidos. Separar buffers de dibujo y estado temporal de agentes. No asumir persistencia de cada peatón |
| Navegación y tráfico | Reutilizar fuentes y reglas, regenerar navegación y colisión | GeoJSON para vías geográficas, JSON local para nodos XYZ con ID, sentido, altura, restricciones y coste. Comparar rutas, barreras, cruces, L1 y puente |
| Patrimonio, ciudad y animación | Adaptar originales y geometría exportada por propietario | GLB por zona con identificador externo y manifiesto de licencia. Comprobar piel, esqueleto, pivotes, materiales, interiores y tejados desmontables |
| Motor y presentación | Reconstruir en el motor elegido | WebGL, pases, shaders, cachés, DOM, entrada y audio son específicos. Conservar objetivos visuales y comparar cámaras, luces, memoria y tiempo por fotograma |

La lógica JavaScript es reutilizable en su entorno. Para C++ haría falta un adaptador o una reimplementación verificada con las mismas entradas y salidas. Se propone primero un registro JSONL de comandos con semilla, índice, tiempo virtual y versión. No se ha implementado un segundo motor ni una importación de partidas a Unreal.

## Reproducción del recorrido

Usar ruta viveiro-iso-1 de fluido/ruta391.mjs. Interpolar por longitud acumulada durante 30 s, mirando a la rasante transitable + 1,5 m. Empezar a las 16:00 con clima 0. Es una trayectoria de cámara, no una prueba de navegación peatonal. En ambos motores fijar versión de datos, partida inicial, resolución, perfil, hora, clima y dispositivo. Repetir tres veces tras un arranque frío y documentar aparte caché caliente. Rechazar resultados con pestaña oculta, cancelación, errores o distinta escala de render. El azar de la partida en la interfaz no queda fijado por el recorrido. El arnés de CPU sí fija la semilla.

## Exportación completa opcional (mm.intercambio/2)

Desde la raíz, ejecutar `node audit/intercambio391.mjs --v2`. Se crea intercambio391-v2.json. Para elegir el destino, añadir la ruta como argumento. Sin el indicador se mantiene la versión 1. Comprobada la igualdad byte a byte con la salida anterior de la misma base.

Cada entrada de edificios conserva id y celda. La propiedad fuente identifica la procedencia. En metros XZ, huellaXZ_m es el contorno exterior y huecosXZ_m contiene los anillos que hay que restar al triangular. El cierre es implícito. No interpretar los huecos como edificios ni rellenarlos. No se modifica la escena ni la distribución territorial.

| Fuente | Contornos |
|---|---:|
| city.json · buildings | 727 |
| volumes.json · models | 12 |
| city.json · courts | 8 |
| planta.json · claves del atlas | 5 |

Las 64 fichas se conservan. Hay 37 con identificadores de edificios asignados. Las 25 entradas adicionales ya existían en el atlas. Las cinco de planta corresponden a 186001860, 186001861, 204520316, 204520321 y 204520324. El manifiesto de 13 recursos incluye los dos archivos adicionales.

Ejecutar `node --test audit/cimientos391.test.mjs`. Sobre 87582e4, seis pruebas superadas. Se contrastó la superficie neta de los ocho conjuntos con su triangulación. La revisión independiente del JSON con Shapely detectó 752 polígonos válidos de área positiva, 752 distintos tras normalizar y ocho anillos interiores. Esto comprueba geometría del juego, sin certificar exactitud catastral ni importación en Unreal.
