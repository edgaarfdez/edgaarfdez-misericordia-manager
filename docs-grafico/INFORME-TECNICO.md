# Revolución gráfica · informe técnico (0.38.1-alpha.1)

24 de diciembre de 2026. Rama `claude/revolucion-grafica-0380`. Sin fusionar con main, develop ni ramas de Astra.

## Base

| Origen | Revisión | Qué aporta |
|---|---|---|
| `astra/0370-cofradia-cobra-vida` | c4f4618 | Juego 0.37.0-alpha.1 |
| `claude/assets/viveiro-urbano` | 553c279 | Geometría urbana y altimetría corregidas |
| `astra/0380-viveiro-autonomo` | 9675472 | Juego 0.38.0-alpha.1, publicado mientras se hacía este trabajo |

La unión solo dio conflicto en `package.json`. La versión pasa a 0.38.1-alpha.1 porque Astra ya usó 0.38.0-alpha.1. Los nombres de archivo y de variable con «38» son de este motor y no chocan con los suyos.

## Auditoría del motor anterior

| Área | Estado en 0.37 | Decisión |
|---|---|---|
| Biblioteca | three.js r180, WebGL 2, HTML único | Se mantiene. Permite todo lo que hacía falta: matrices de texturas, destinos HDR con multimuestra, instancias |
| Materiales | Lambert con color de vértice. Sin relieve ni rugosidad. Agua sin iluminación, pintada a mano | Material físico único |
| Sol | Dirección fija, dos estados: día y noche | Posición astronómica real |
| Sombras | Un mapa, filtro de three.js | Dos cascadas con penumbra según distancia |
| Color | Salida directa a 8 bits | Cadena HDR y mapa de tonos neutro |
| Reflejos | Espejo de la ría en 8 bits, solo isométrica | HDR, dos cámaras, más reflejo en pantalla para el suelo mojado |
| Suavizado | El del navegador | Multimuestra sobre HDR más suavizado final |
| Vegetación | Copas poliédricas | 57.121 tarjetas de hoja instanciadas en los mismos puntos |
| Cuello de botella | CPU baja. GPU por relleno | Ver RENDIMIENTO.md |

## Cómo está hecho

Todo vive en `grafico/`. El juego solo llama a `motor.js`.

| Archivo | Función |
|---|---|
| `astro.mjs` | Sol y luna para 43,66° N 7,59° O con hora peninsular. Paleta de luz por altura solar. Mojado y secado del suelo |
| `cielo.js` | Cúpula, nubes, estrellas, luna y mapa de entorno. Nubosidad, lluvia y niebla con transición |
| `global.js` | Cambios comunes a todos los materiales: sombra, sombra de nube, faroles, oclusión urbana, rebote y perspectiva aérea |
| `material.js`, `texturas.js`, `capas.mjs` | Material físico del territorio y sus 16 superficies, generadas en la tarjeta gráfica al arrancar |
| `superficies.js` | Decide de qué está hecho cada triángulo. No cambia posición, normal ni color |
| `mapas.js`, `mapas.bin` | Cielo visible a cuatro alturas, cota, zonas que retienen agua, césped y altura edificada. Se regeneran con `npm run mapas` |
| `agua.js`, `lluvia.js` | Ría y lluvia |
| `arboles.js`, `copas.mjs` | Arbolado instanciado, viento y estaciones |
| `revestir.js` | Pasa la capilla al mismo material, sin tocar su malla |
| `focos.js` | Iluminación monumental con referencia fotográfica |
| `camara.js` | Cámara de ciudad en perspectiva y cámara a pie de calle |
| `post.js` | Oclusión, reflejos en suelo mojado, destello, mapa de tonos y suavizado |
| `presets.mjs`, `ritmo.mjs` | Perfiles, siete ajustes y resolución adaptable |

### Iluminación

El sol sale, sube y se pone donde corresponde a la fecha y la hora del juego. Con sol alto manda la luz directa. En sombra, la luz llega del cielo que realmente se ve desde cada punto de la calle y del rebote del suelo soleado.

De noche hay 132 luminarias en las vistas comprobadas. Todas son farolas que ya estaban dibujadas en el modelo; no se ha añadido ninguna. Cada una ilumina de verdad suelo y fachada. Los escaparates alumbran la acera en horario comercial. Las ventanas se encienden según la ocupación y el turno de cada vivienda.

Las linternas del Puente de la Misericordia estaban en el modelo y no daban luz. Ahora la dan.

### Fachadas y pavimentos

El color documentado de cada fachada manda. La textura se normaliza para que su media sea 1, así que no desplaza el tono. Encima van relieve, rugosidad, zócalo húmedo y churretes de lluvia.

Tras cada cristal hay una estancia con fondo, visillo y persiana. Al alejar la cámara el vano sigue ahí: cambia el detalle, no el hueco.

Los charcos salen donde el terreno retiene agua, según el mapa de cotas. Se forman en minutos y se secan en horas según sol, viento y nubes.

### Cámaras

La isométrica sigue siendo la de siempre y la que sale por defecto. En Capas se puede elegir ciudad en perspectiva o a pie de calle. Ninguna atraviesa edificios.

## Qué no se ha tocado

- La geometría de la Misericordia y del puente. Comprobado triángulo a triángulo (PRUEBAS.md).
- Altimetría, huellas, red peatonal, tráfico, NPC y gestión.
- `tejados.js`, originales y maestros.
