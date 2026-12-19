# Arquitectura · Misericordia Manager 0.32.0

Este documento amplía ARQUITECTURA-0310.md. Se mantiene la escala métrica, el mundo de 64 sectores, la cámara isométrica y el motor de gestión.

## Qué se ejecuta hoy

| Capa | Responsabilidad |
|---|---|
| urban.js, ribera31.js, urbano25.js, apoyo32.js | Dibujan el escenario, adaptan los apoyos y el pavimento y agrupan triángulos por zonas visibles. La malla completa conserva sus posiciones y colores. |
| rasantes292.mjs, altimetria.js | Definen el terreno, las alturas transitables, las plataformas y los niveles superpuestos. No se corrige la altura del personaje a partir de la superficie visual más alta indiscriminadamente. |
| movilidad31.mjs | Propone enlaces a partir de calles, senderos, rampas, tablero y pasos de la plaza. Usa identificadores métricos por nivel y coordenadas redondeadas al milímetro. Las huellas, la pendiente y el agua actúan como primer filtro. |
| audit/huella32.mjs y audit/barrer32.mjs | En preparación, indexan triángulos del modelo detallado en celdas de 3 m, incluidas las instancias visibles, los pretiles, la vegetación y el mobiliario presentes en ese modelo. Se descartan caras muy transparentes y fondos profundos. |
| pasos32.json y rutas32.mjs | Reconstruyen la red filtrada, ajustan 4.520 alturas, excluyen 271 conexiones directas y conservan trece alternativas de dos segmentos. El navegador recibe las correcciones y prescinde del índice de triángulos. |
| paseo32.js, world.js, start.js | Activación opcional, figura provisional, línea, mensaje accesible en castellano o gallego, selección, velocidad y seguimiento. Se eliminan los objetos y recursos de la prueba al salir. |

El barrido toma muestras en planta separadas como máximo 15 cm y localiza el apoyo en la capa esperada. Exige 1,84 m de gálibo, comprueba los triángulos contra un radio de 30 cm y trata por separado los primeros 19 cm sobre el suelo. El salto de apoyo admisible por muestra es de 16 cm, o 19 cm en escaleras. Son tolerancias de juego. Persiste el riesgo de contactos entre muestras y de diferencias entre la geometría visible y la usada para validar. Los cuerpos dinámicos aún no forman parte del barrido.

El experimento solo avanza por el grafo validado. La pulsación busca una cara opaca visible, excluye al propio peatón y respeta una diferencia de cota máxima de 45 cm. Hay un índice de proximidad de 8 m. Los puntos fijos buscan un nodo en un radio de 3 m. La Praza Maior usa segmentos acotados, sin movimiento libre fuera de ellos.

## Cálculo de rutas y aislamiento de la carrera

A* usa una cola de prioridad binaria y la distancia euclídea tridimensional al destino. Cada arista cuesta su longitud en 3D. La desigualdad triangular garantiza que la estimación no excede el coste real del camino. La comparación con Dijkstra arroja iguales distancias y menos extracciones. La caché guarda hasta 64 consultas por origen, destino y restricción de escaleras. Cerrar o reabrir un nodo invalida la caché. Los grupos desconectados se detectan antes de buscar.

Al cambiar de destino a mitad de una arista, el actor vuelve por el mismo segmento al último nodo alcanzado antes de tomar la nueva ruta. Cancelar detiene el movimiento sin recolocar la figura. El tiempo de integración se limita a medio segundo por actualización. Se puede cerrar un nodo en el enrutador, pero aún falta reaccionar automáticamente a un obstáculo que aparezca durante la marcha.

El formato mm.v02.career permanece intacto. El peatón es temporal. La gestión sigue disponible sin desplazarse, no hay coste de acciones y el jugador conserva el control del avance semanal. Un destino futuro debe tener una identidad de edificio o espacio, planta, portal y nivel. La posición métrica será recuperable desde el último nodo válido. Los nodos derivados de coordenadas pueden cambiar con una modificación cartográfica y requieren una tabla de equivalencias antes de persistirlos.

## Próxima fase, pendiente de desarrollo

| Categoría | Datos y comportamiento previstos |
|---|---|
| Principales | Presidente, Junta, responsables y círculo cercano. Identidad de carrera, agenda, tareas, vínculos y memoria de las interacciones. No atribuir vidas privadas ni conductas inventadas a personas reales. |
| Secundarios | Cofrades, músicos, portadores, voluntarios, comerciantes y nazarenos. Asignaciones y disponibilidad según sus funciones. Activación detallada cuando participen. |
| Ambientales | Visitantes, vecinos, turistas y público. Representación económica por zonas, instancias y actualización espaciada fuera de cámara. |

El futuro portal conectará dos umbrales comprobados con transformaciones explícitas y una zona de espera. Retirar un tejado solo afecta a la visualización. Los actos, reuniones, cultos y ensayos podrán iniciarse por presencia o por gestión directa. Ambas vías deberán enviar la misma orden al motor y compartir una clave única de ejecución por carrera, acto y edición para impedir pagos, premios o asistencias duplicados. Identidad, conversaciones, memoria social y agendas siguen pendientes.

El movimiento colectivo necesita un corredor con anchura y altura variables, radios de giro, espacio para filas, balanceo, paradas, público y formación de bandas. El trazado procesional conserva su propio eje. Un trayecto individual válido no acredita que pueda atravesarlo un trono.

## Regeneración

Al cambiar el terreno, el orden de los nodos, un muro o un obstáculo se debe regenerar el atlas antes de compilar. El control de tamaños protege frente a algunas incompatibilidades y el flujo remoto compara los archivos completos. El GLB separa los sectores de agua, aplica transformaciones y conserva colores de vértice. No reproduce las instancias dinámicas, los efectos de material, el paseo ni todos los estados interiores del navegador.
