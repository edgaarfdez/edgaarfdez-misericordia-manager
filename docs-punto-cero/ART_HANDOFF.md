# Entrega técnica para Astra · Punto Cero

Rama `claude/punto-cero-mapa`, base e9433f0. No toca `world.js`, `store.js`, tráfico, NPC ni economía.

## Módulos nuevos, en `cero/`

| Archivo | Contenido |
|---|---|
| `cero.js` | Monta todo lo demás y registra el recorte por encuadre |
| `muelle44.js`, `muelle44.json` | Aparcamiento del muelle |
| `sanfrancisco44.js` | Escalinatas, atrio, muros y jardín |
| `calles44.js`, `cierres44.js`, `casa44.js` | Mobiliario de calle; muretes y vallas; casa del jugador |
| `pavimentos44.js/.json`, `plataforma44.mjs`, `relleno44.json` | Aceras, plataforma de Cervantes, juntas y faldas de vado |
| `marcas44.js/.json`, `senales44.json` | Pintura y señales |
| `coches44.js`, `fijos44.json` | 413 coches fijos instanciados (94 del muelle y 319 de la villa) |
| `verde44.js/.json`, `arboles44.mjs` | Ladera del Chamorro y arbolado |
| `quitar44.js` | Triángulos de pintura antigua que se retiran, por lote |
| `ambito44.js` | Zonas donde se sustituye el dibujo antiguo y cota de calzada |
| `fuente/` | Guiones de Python y Node que generan los JSON |
| `prueba/` | `recorrido.mjs`, `puertas.mjs`, `nan.mjs` |

## Regenerar

1. `python3 cero/fuente/huecos.py`
2. `python3 cero/fuente/pavimentos.py`
3. `python3 cero/fuente/marcas.py`
4. `node build.mjs Misericordia.html`

El orden importa. `relleno.mjs`, `verde.py`, `muelle.py` y los de coches fijos son independientes. `marcas.py` alisa las líneas leídas en la ortofoto: si se corrige una, se edita `fuente/lineas_ortofoto.json`. Si cambia pintura dentro de la zona protegida, hay que renovar esa entrada de `audit/urbano/protegida44.json`, después de comprobar que no cambia ningún otro objeto.

## Al integrar

- `grafico/motor.js` llama a `scene.userData.encuadre?.(camara)` antes de pintar. Oculta coches fuera de cuadro. Sin esa llamada el juego funciona, pero San Francisco y la estación superan el presupuesto de triángulos.
- Con `astra2/viveiro-jugable-3012` (cab94b3) no hay conflictos de texto.
- Con `claude/viveiro-real-rescate-artistico` (079669e) hay dos: `Misericordia.html`, que se recompila, y `grafico/material.js`, en el interior de los escaparates. Ahí hay que elegir una de las dos versiones.
- Los datos JSON se importan siempre con `with {type:'json'}`; sin eso el empaquetador los duplica.

## Para el equipo de Astra

- `pasos32.json` ya no coincide con la geometría en la versión base (423 aristas). No se ha regenerado porque es una lista congelada; conviene hacerlo al integrar.
- La red de peatones tiene tramos sueltos, sin conexión con el resto. Conviene revisarlos al regenerar los pasos.
- Los coches fijos son decorado con colisión: no se conducen.
- Las 160 puertas son alcanzables; `cero/prueba/puertas.mjs` sirve como prueba de regresión.
