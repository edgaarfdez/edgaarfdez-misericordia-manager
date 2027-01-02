# 0.50 · Interfaz de simulación de vida

2 de enero de 2027. Informe en `docs-interfaz50/INFORME.md`.

- Interfaz nueva y común para gestión y a pie: retrato, estado, dinero, hora, velocidad, acción en curso y cola de acciones.
- Menús contextuales de personas, vehículos, comercios, vivienda y Cofradía, con el motivo cuando algo no se puede hacer.
- Paneles de perfil, familia, relaciones, inventario, vivienda, economía, agenda y actividades. Despacho de la Cofradía.
- Portada con cinco planos reales de Viveiro. Cargar partida, Controles y Salir.
- Sin cambios en reglas, guardado, colisión, sectores ni interiores. Sin medir con gráfica real.

---

# 0.49 · Humanidad Realista

2 de enero de 2027. Informe en `docs-humanidad48/INFORME.md`.

- Cuerpos, rostros, pelo y ropa nuevos para el protagonista, los vecinos, la familia, el público y los conductores, a pie y en la vista de gestión.
- Cada vecino conserva su identidad y su agenda; su ropa es siempre la suya y cambia con la estación.
- Probador: peinados, conjuntos nuevos y colores también para el personaje propio.
- La gente proyecta sombra y pisa el pavimento. Brazos y manos ya no se hunden en la ropa.
- El HTML baja de 93,6 a 86,7 MB. Sin medir con gráfica real.

---

# 0.48 · Viveiro al milímetro

2 de enero de 2027. Informe en `docs-milimetro48/INFORME.md`.

- Microdetalle a pie de calle: bajantes de fundición, herrajes, cableado, placas de calle, sumideros, hierba, hojas y suciedad en los muros.
- Mobiliario documentado en la Marina, Avenida de Galicia, Cervantes y la praza dos Abastos. Rayas azules de aparcamiento.
- Pavimento, calzada y piedra con uso. Escaparates con género y prendas creíbles.
- Roca en la escollera y hierba con viento en las praderas.
- Sin cambios en colisión, navegación ni tráfico.

---

# 0.47 · Misericordia al Detalle

31 de diciembre de 2026. Rama `claude/misericordia-al-detalle`, fusionada en `main` el 2 de enero de 2027. Informe en `docs-detalle47/INFORME.md`.

- Museo: interior nuevo, recorrido numerado, atriles, muro cronológico, cruz de guía y faroles.
- Portón de la capilla: la cámara ya no pierde al protagonista, la hoja no atrapa y los vecinos entran hasta un banco.
- Exterior de la casa: patio, césped, escalones y puerta. Escalones provisionales.
- Dormir: secuencia completa, manta con la forma del cuerpo y una plaza por persona.
- Corregido: la búsqueda de caminos en interiores podía congelar el juego.

---


# 0.47 · Santa María Real

31 de diciembre de 2026. Informe en `docs-santa-maria-real/INFORME.md`.

- El montículo junto a Santa María desaparece: ahora hay un muro de contención de sillería con pretil y la cuesta de Teodoro de Quirós a su lado, según el MDT del IGN, la ortofoto y fotos de calle.
- Escalinata completa de Felipe Prieto, atrio con sus peldaños, pretil del suroeste, enlosado, farolas, cruceiro, bancos y árboles.
- La iglesia no cambia de sitio ni de forma.

---

# 0.46 · Consolidación

31 de diciembre de 2026. En `main`. Informe en `docs-consolidacion-046/INFORME.md`.

- Museo con el patrimonio montado, cartelas y vista de cerca. Todo provisional.
- Las 74 animaciones pendientes se usan jugando: capilla, parque, taller de porte, bicicleta, coche, autobús y tráfico.
- 13 rostros más; vecinos sentados y viajeros con cuerpo. Microbús B01 en la L1, habitáculo en el coche y ciclomotor nuevo.
- Texturas comprimidas en memoria y asfalto rehecho.
- Corregido: la partida no se guardaba con vecinos con rostro cerca, y el autobús al muelle no arrancaba.

---

# 0.39.0-alpha.1 · Fluidez Total

25 de diciembre de 2026. Rama `claude/039-fluidez-total`. Informe en `docs-0390/INFORME.md`.

- El menú aparece y responde en unas décimas; la villa se levanta por pasos detrás. El HTML baja de 54,6 a 28,7 MB.
- La capilla se prepara al acercarse. Abrir y cerrar la cubierta deja de recompilar la villa.
- Sale del juego el interior antiguo de la capilla. Recuperable desde el commit 29cafb3.
- Marcha nueva del protagonista: mezcla por velocidad, pies fijos, aceleración, trote y esprint. Z para pasear.
- Vecinos con 21 formas nuevas de andar y esperar. Hasta 1.000. Vecinos y tráfico se mueven interpolados.
- Límite de imágenes por segundo y modos de energía en Configuración. Panel F3 ampliado.
- Arbolado por cuadros y farolas agrupadas: menos tirones al llegar a una zona.
- Sin cambios en reglas de gestión, circulación ni formato de guardado. Sin medir con gráfica real.

---

# 0.38.3-alpha.1 · consolidación de Claude y Astra

25 de diciembre de 2026. Rama `claude/consolidacion-0383`. Informe en `INTEGRACION-0383.md`.

- Protagonista con rostro que salta, se agacha, gesticula y se sienta.
- Turismos, furgonetas y motos modelados en el tráfico y los aparcamientos.
- Semáforos del puente sincronizados con el tráfico, farolas, contenedores y registros.
- Acera que faltaba en el estribo este del puente. Sin público dentro del arco de la Porta.
- Sin cambios en simulación, gestión ni guardados.

---

# Juego integrado · 25 de diciembre de 2026

Rama `claude/juego-integrado`: Viveiro Humano unido a la rama maestra 0.38.2-alpha.1 y HTML recompilado. Protagonista nuevo con salto, agacharse, gestos y asiento.

---

# Operación Viveiro Real · fase II · rama gráfica, sin versión

Rama `claude/assets/viveiro-real-fase2`. Puente, Porta de Carlos V, Noriega Varela, conservatorio, avenida, puerto y Praza Maior. Documentación en `docs-viveiro-fase2/`.

---

# Operación Viveiro Fluido · rama de rendimiento, sin versión

24 de diciembre de 2026. Rama `claude/viveiro-fluido`. Documentación en `docs-fluido/`.

- Arranque, subidas a la gráfica, memoria y tirones al cambiar de sector.
- Panel F3, prueba guiada, perfil Muy bajo y perfil automático estable.
- Sin retirar contenido.

---

# Operación Misericordia Real · rama gráfica, sin versión

24 de diciembre de 2026. Rama `claude/assets/misericordia-real`. Documentación en `docs-misericordia-real/`.

- Orilla de la Misericordia reconstruida: calles, 17 edificios, cierres, paseo, escollera, mobiliario y paseo de poniente.
- Vista a pie en tercera persona (tecla V), alternable con la isométrica sin reiniciar el mundo.
- Praza de Abastos, pabellón de piedra, Oficina de Turismo y centro de Benito Galcerán rehechos. 196865779 con sus alturas reales.
- Aparcamiento del supermercado y dársena de la estación sin huecos de hierba.
- Las cadenas comerciales muestran rótulos genéricos.

---

# Operación Viveiro Real · rama gráfica, sin versión

24 de diciembre de 2026. Documentación en `docs-viveiro-real/`.

- Aceras de la villa con bordillo real de 13,7 cm, vados y un pavimento por calle.
- Explanada de Noriega Varela junto al puente, según la ortofoto.
- Praza Maior con peldaños, gradas, tarima arbolada y terrazas. Concello con sus cinco ejes y el anexo de hormigón.
- Estación de autobuses y supermercado reconstruidos. Sin marcas comerciales.
- Retiradas las cinco farolas de la plaza, el césped de la estación y los colores del Concello que no existen en la realidad.

---

# Cambios de 0.38.1-alpha.1 · Revolución gráfica

24 de diciembre de 2026. Rama `claude/revolucion-grafica-0380`. Documentación en `docs-grafico/`.

**Nuevo**

- Sol, luna y cielo reales para Viveiro según fecha y hora. Nubes con sombra, estrellas y transiciones de tiempo.
- 16 materiales físicos generados por código, con humedad, desgaste y charcos que siguen el terreno.
- Ventanas con interior, visillo y horario. Escaparates que alumbran la acera.
- Farolas que iluminan de verdad. Las linternas del Puente de la Misericordia ya dan luz.
- Iluminación de la Porta de Carlos V y de los arcos del puente, con referencia fotográfica.
- Ría con profundidad, oleaje, espuma, marea y reflejo de la orilla.
- Arbolado con hojas, viento y estaciones en los mismos puntos.
- Cámara de ciudad en perspectiva y cámara a pie de calle. La isométrica sigue por defecto.
- Perfiles Bajo, Medio, Alto y Ultra, siete ajustes y resolución adaptable.

**Cambia**

- Sombras en dos cascadas con penumbra según la distancia. Personas y vehículos tienen mapa propio.
- Cadena de imagen en alto rango: oclusión, reflejo en mojado, destello contenido, mapa de tonos neutro y suavizado.
- Los ajustes gráficos dejan «Perfil de ciudad» y pasan a «Calidad gráfica».
- La resolución adaptable sustituye al recorte fijo durante el movimiento en Auto y Bajo.

**Integra**

- `astra/0380-viveiro-autonomo` (9675472) y `claude/assets/viveiro-urbano` (553c279).

**No cambia**

- Geometría de la Misericordia y del puente, altimetría, huellas, navegación, guardado y gestión.

# 0.38.0-alpha.1 · Viveiro autónomo

Rama de desarrollo `astra/0380-viveiro-autonomo`. No sustituye a la versión estable. Documentación técnica y recuperación en VIVEIRO-0380.md. Consultar Informe-0380.md antes de integrar.

- Agenda individual por necesidades, horarios y lugares de la red. Recuperación escalonada y seguimiento del destino.
- Índice de huellas de vehículos y filtros de polígonos, caché de portales y reutilización de grupos espaciales.
- Reservas de aparcamiento con expiración y exclusión mutua entre el muelle, la L1 y el carril de retorno.
- Perfiles de conducción y control de aforo del servicio ficticio. Se conserva la cabecera exterior.
- Preparación de la capilla por etapas, lectura solapada, carga GLTF secuencial y compilación asíncrona de programas.
- Atlas técnico por cuadrícula, panel optativo #debug38, pruebas de bloqueo artificial, saturación y transiciones.

# Cambios del desarrollo 0.37.0-alpha.1

El historial previo permanece en los documentos VIVEIRO, ESTADO y MOVILIDAD y en las ramas originales.

- af28bd5 · Itinerarios del muelle, migración, destinos y preparación progresiva de la capilla.
- d730176 · Registro e integración con ciudadanos, citas, encargos, tesorería, asamblea y calendario.
- 7724b19 · Centro de gestión, mapa de tonos, ambiente, marcas de cruce y nivel de detalle próximo.
- 3bd1471 · Ajustes de trayectoria de la L1, validación de datos, avisos y tamaño de texto.

Las 25 fuentes y configuraciones de ejecución modificadas o nuevas se cotejaron por identificador de blob con GitHub en 3bd1471. Compilación autónoma de 23 303 273 bytes. SHA-256 0cd3814e00069ddca1d971977d1dc9a2e51c942c2e2ca33713f0b8c90af75c6d.
