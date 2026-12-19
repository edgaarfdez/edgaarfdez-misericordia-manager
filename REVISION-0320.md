# Misericordia Manager 0.32.0 · Viveiro a pie

19 de diciembre de 2026 · Rama [astra/0320-perfeccionamiento-mundo-vivo](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/tree/astra/0320-perfeccionamiento-mundo-vivo)

Se conserva la [0.31.0](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/c3e14a00b07a7297cbd44dda2ed5091afaab3dea) como punto de retorno. La 0.32.0 permite recorrer la ruta desde el entorno de la capilla hasta la Praza Maior por la acera del puente, la Travesía y el arco de Carlos V. Las actividades presenciales y los accesos interiores siguen pendientes.

## Cómo probar el paseo

1. Descarga y abre Misericordia-0.32.0.html en Chrome con WebGL2. También puedes abrir Misericordia.html dentro del código descomprimido. El archivo lleva el juego incorporado. Conviene conservar una copia de la carrera desde Ajustes, ya que el almacenamiento del navegador puede cambiar al abrir otro archivo o perfil.
2. Entra con Continuar si la partida ya aparece. Para probar en un perfil vacío, crea una partida y salta la introducción.
3. Pulsa Capas, el icono de capas apiladas de la izquierda. Selecciona «Caminar · experimental». El marcador dorado aparece junto a la capilla.
4. Escoge «Praza Maior» en el desplegable. La línea indica la ruta calculada. La marcha normal es de 1,42 m/s. Pulsa ×1 dos veces para pasar por ×10 hasta ×40. La aceleración afecta solo a la prueba.
5. Comprueba el cruce por el tablero y el aviso «Destino alcanzado». Pulsa «Soltar cámara» para inspeccionar el mapa y «Seguir» para centrar al peatón. También puedes tocar una senda visible a menos de 1,6 m de un nodo compatible, cambiar el destino o cancelar.
6. Selecciona «Paso inferior» o «San Francisco · Alfolíes» para comprobar el aviso de falta de conexión. Una orden inválida no sustituye una ruta válida en marcha. Usa Cancelar para detenerla. Salir retira la figura y la línea. La posición temporal no se guarda.

## Qué cambió en el mapa

| Zona | Intervención y evidencia | Por comprobar |
|---|---|---|
| Casa granate y bifurcación | Corrección del terreno contiguo a la calle alta. El máximo entre puntos separados 3 m pasa de 0,75985 a 0,31258 m/m. Se mantiene la cota protegida de −1,303840 m. | Continúa un talud pronunciado. Faltan sección del acceso y cotejo de las cuatro fachadas hacia el cine. |
| Puente y Travesía | Cierre de intradós, cantos, extremos y caras laterales bajo las losas. Retornos de la barandilla y ajuste del pretil. Dos encuentros sin huecos en la muestra. | Geometría exacta de bordillos, transiciones y anchuras en ambos extremos. |
| Puerta de Carlos V y plaza | Cuatro tramos antes bloqueados por la huella rectangular atraviesan el hueco real de la malla. Se conserva el bloqueo de los machones. Nuevos pasos acotados sobre el pavimento de la plaza. | Contraste del camarín y de los itinerarios colectivos. La banda de 1,64 m es una tolerancia de navegación del modelo. |
| Xardíns de Noriega Varela | Despiece de losas sobre las caras ya adaptadas a la altura. Se mantiene el encuentro con el paseo. | Los accesos, la pista, los parterres, el quiosco, la fuente y el mobiliario necesitan nuevas vistas oblicuas. |
| E1, huella 219485064 | Remates de los cuatro faldones, cumbrera y alero. Supresión de huecos inferiores que coinciden con la ladera alta. | Dos plantas heredadas. Pendientes las dimensiones, los materiales, los accesos y la distribución de huecos reales. |
| Otros edificios | En 106 identificadores se ha ajustado la profundidad de cimentación. Se añade detalle de pizarra por distancia en superficies inclinadas compatibles. | El efecto de material es visual. El color de una cubierta por sí solo no acredita que sea pizarra. |

La auditoría inicial de apoyos contó elementos decorativos. El filtro final exige que ambos extremos estén por debajo de la rasante original y que haya una desviación de más de 1 cm. El CSV de apoyos compara la misma malla con y sin los cortes, sobre el terreno de la 0.32.0. En 203 paños distintos de 106 edificios, 39 paños de 14 edificios superaban en más de 1 cm la superficie de referencia y ninguno la supera después. En 141 paños de 73 edificios disminuyó en más de 1 cm la cota máxima relativa. El resto incluye refuerzos por debajo del terreno. Esta medida local no equivale a 106 edificios que antes flotaban.

## Estado de las 64 cuadrículas

| Procedencia | Con cambios localizados | Sin edición localizada | Total revisado |
|---|---:|---:|---:|
| Pendientes de segundo pulido | 23 | 29 | 52 |
| Perfeccionadas en el registro anterior | 7 | 5 | 12 |
| Total | 30 | 34 | 64 |

Las 30 son A1, A2, A6, A7, A8, B6, B7, B8, C1, C7, C8, D4, D6, D7, D8, E1, E5, E6, E7, E8, F5, F6, F8, G5, G6, G7, G8, H5, H6 y H8. No se computan efectos globales, como la optimización del dibujado, como ediciones locales.

El atlas separa 26 celdas terrestres, 22 mixtas y 16 acuáticas. Registra el área recortada del agua, los IDs asignados, pasos, contactos y referencias. La revisión de las 64 es geométrica y documental con capturas selectivas. Las 12 clasificaciones históricas se conservan en su columna. Se añaden cero cuadrículas perfeccionadas y cero validaciones fotográficas integrales. Las 52 siguen abiertas. En agua se contrastarán línea de costa, mareas y reflejos donde corresponda.

## Recorridos desde la Misericordia

| Destino | Ida, en metros | Regreso |
|---|---:|---|
| Paseo de Ameixoá | 259,21 | Comprobado |
| Acceso al puente | 454,59 | Comprobado |
| Ponte da Misericordia | 556,78 | Comprobado |
| Travesía | 651,63 | Comprobado |
| Porta de Carlos V | 717,32 | Comprobado |
| Praza Maior | 781,93 | Comprobado |
| Xardíns de Noriega Varela | 796,62 | Comprobado |
| Santa María, entorno | 894,01 | Comprobado |
| Porta do Valado, entorno | 992,39 | Comprobado |

Se verificaron 18 trayectos sobre el grafo. En Chrome se recorrió físicamente el de la plaza. El grafo utilizable suma 12.790,50 m, 6.865 nodos y 6.814 conexiones. Hay 87 componentes en 45 cuadrículas con red. El mayor tiene 3.327 nodos. La 0.31.0 contaba 50 componentes y 3.903 nodos en el mayor. Los filtros de paso fragmentan la red en zonas donde antes se admitían contactos. Se conserva esta limitación para evitar atajos.

## Fuentes y alcance

Se reutilizan los levantamientos e inventarios guardados en city.json, viario20.json, planta.json, volumes.json, atlas.geojson, altimetria y sectores. Los datos se atribuyen a [OpenStreetMap y sus colaboradores](https://www.openstreetmap.org/copyright) bajo ODbL, IGN y CNIG para MDT50cm y MDT02 bajo CC BY 4.0, PNOA y DGC para las referencias catastrales. Las referencias del atlas proceden del inventario heredado. No se ha podido confirmar con nuevas fotografías georreferenciadas cada fachada o acceso.

El [libro de mano de la Xunta de Cofradías de Viveiro de 2026](https://semanasantaviveiro.com/pdf/2026/librodeactos/librodemano26.pdf), páginas 11 y 21–22, sirve para identificar el itinerario 4. El trazado de juego se conserva. Los horarios de 2026 no se han trasladado a otra temporada.
