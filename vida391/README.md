# Vida Real · rama experimental
Base 4aaccffa, 0.39.0-alpha.1. No fusionar hasta repetir el control visual.

## Integración para Astra 1
En una copia limpia de esta rama, con Node moderno, ejecutar desde la raíz:

    npm ci
    node --test vida391/pruebas.test.mjs
    node vida391/compilar.mjs
    node audit/red38.mjs
    node audit/ensayo38.mjs 3 1 39101 172 60
    node audit/ensayo38.mjs 3 1 39102 96 36

La compilación genera VidaReal-0391.html con el paquete ampliado y restaura el binario previo. No compilar en paralelo en esa copia. Si se interrumpe el proceso de forma abrupta, recuperar humanos41.bin del commit base. La compilación normal conserva el paquete anterior. Usar V y después G para comprobar los 13 gestos adicionales, probar teclado y ratón, verificar transición durante marcha y en reposo. Confirmar con grabación que la capa superior no deforma brazos ni cara. Medir tiempos de cuadro, memoria y coste de carga frente a la base. No se han tocado start.js, store.js ni el núcleo.

## Qué se ha probado
Se recuperaron módulos desde GitHub sobre una copia de geometría 0.38.2. Para Node se usó inflateSync de zlib y SkeletonUtils de Three 0.160 con Three local. El ensayo del protagonista usa texturas simuladas. El HTML local es una prueba híbrida distinta de la compilación anterior. No hay validación de navegador ni de la compilación completa 0.39.
Inventario.json (en minúsculas) mantiene el estado original de cada clip. Se revisan canales, muestras finitas, tiempos, norma de rotaciones y tallas. 373 clips y 2464 variantes, sin defectos estructurales detectados. La calidad visual sigue pendiente. Los 13 de acciones.mjs pasan el mezclador de Humano. Los 71 originales son la cifra heredada. No se ha certificado un total nuevo.
Ensayos.json (en minúsculas) recoge dos corridas de 86400 pasos de 50 ms cada una. Los contactos y saltos son los detectados por ensayo38. No cubren todas las colisiones físicas. El control de red local registró 7009 nodos en 613 componentes, 1124 descartes y cero errores en las aristas conservadas. No garantiza acceso a todos los portales. Investigar especialmente la cola ante el semáforo de x=-59.72 z=298.66, las esperas largas y los desvíos. No hay comparativa de FPS.
Bus.json (en minúsculas) conserva los nueve intervalos de invasión al prolongar la caja de 5,8 a 10,5 m sobre la tangente de L1. Se muestrean tres franjas de ancho total 2 m cada 10 cm a lo largo del circuito. Es una cota experimental, faltan la anchura exacta, ejes y barrido de giro. Corregir la trayectoria por ejes y voladizos o restringir el modelo a itinerarios compatibles. No se cambia el viario. La línea sigue siendo ficticia, con tres pasajeros recurrentes y ventanas de salida impares de 7 a 19 h.

## Intercambio para Claude
Llamar a exportar(g,c,j) de intercambio.mjs al guardar una instantánea, fuera del bucle de dibujo. JSON v1 usa metros, Y vertical, fecha ISO y hora de simulación. Conservar el guardado nativo para reanudar. El intercambio es unidireccional y omite rutas completas y semilla. Resolver casa, empleo y relaciones por identificadores originales. No usar índices de instancias gráficas como identidad.

Propuesta de adaptación, sin proyecto Unreal paralelo:
- Mass Entity para identidad persistente, hogar, turno, necesidades, vínculos y posición. Separar visualización cercana de agenda distante. Al reactivar, mantener nodo, meta y memoria de las ocho últimas llegadas.
- StateTree para libre → viaje → espera de paso o llegada → actividad → regreso. Priorizar descanso y culto programado, jornada y necesidades antes de ocio. La lluvia y el día modifican la selección de locales. Los eventos de llegada actualizan memoria.
- Behavior Trees para interacción cercana. Reservar plaza, aproximar, orientar, reproducir, liberar también al cancelar. Los gestos se superponen a la marcha. Aplicar histéresis 0,15/0,085 m/s y giro limitado a 4,8 rad/s.
- Mantener el grafo peatonal por encima de NavMesh. Vincular pasos a permisos de semáforo. Recalcular hacia la misma meta evitando la arista obstruida. Usar carriles dirigidos para tráfico y paradas independientes del render. Convertir unidades a centímetros y calibrar ejes con tres referencias antes de importar.
- Pendiente validar puertas, escaleras, grupos, física de vehículos y paradas, reducción de actividad por distancia, interacciones con objetos, conducción y equivalencia real en Unreal. No se han modificado edificios ni patrimonio.
