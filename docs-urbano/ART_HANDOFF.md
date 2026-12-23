# Viveiro urbano · entrega para Astra

Rama `claude/assets/viveiro-urbano`, creada desde `astra/movilidad-03612` (`89b83f5`, 0.36.12). Sin fusionar. 23-12-2026.

## Causa del hundimiento

`rigidoEdificio()` bajaba cada edificio en bloque a la cota **mínima** de su huella. En cuanto la calle subía, portales, bajos y pisos quedaban bajo tierra. Además, los generadores colocaban puertas y ventanas sobre la rasante histórica `H(z)`, no sobre el terreno real.

No hay desplazamiento horizontal: la pendiente transversal de 3.132 secciones de calle es mínima con desplazamiento 0 (`audit/urbano/alineacion.mjs`). El terreno original (`terreno.bin`, `altimetria_nucleo.mjs`) no se ha tocado.

## Qué cambia

| Archivo | Función |
|---|---|
| `asiento.js` | Asienta cada cuerpo en la calle de su fachada principal. `frente()` da la rasante delante de cada vano: qué planta es la baja en ese punto, qué huecos quedan contra tierra, zócalo escalonado y umbral |
| `asiento.json` | Ocho excepciones documentadas, casi todas con foto de fachada del Catastro |
| `lados.json` | Fachadas a calle que estaban marcadas como medianera (38 inmuebles) |
| `tapados.json` | Vanos que daban contra la pared de un colindante más alto (81 puntos) |
| `calles.mjs`, `calles.json` | 1.558 nodos de la red de 3 m suavizados a lo largo de la calle. Respeta los 367 puntos de control |
| `centro15.js`, `siete.js`, `norte22.js`, `este27.js`, `lodeiro28.js`, `marina14.js`, `chamorro.js` | Los generadores consultan `asiento.js`. Se conservan colores, tipologías y número de plantas |
| `urban.js` | `batch()` admite triángulos exactos (`b.exacto`) y expone `b.cota`. No cambia nada para quien no los usa |
| `altimetria.js` | Encadena `regularizar()` tras `construir()` |
| `pasos32.json`, `banda33.json`, `anchos34.json` | Regenerados con tus propios scripts, porque la rasante cambia 17 aristas de la red |
| `integracion29.test.mjs` | Una prueba comprobaba la regla antigua de asiento; ahora comprueba la nueva |

Las huellas en planta no cambian, así que `bloqueo` y las colisiones por huella siguen valiendo.

## Fase 2: archivos nuevos y modificados

| Archivo | Función |
|---|---|
| `fachadas_doc.js`, `fachadas_doc.json` | Dibujan las fachadas transcritas de foto. El JSON sale de `audit/urbano/documental/fachadas.txt` con `compilar.py`: se edita el texto, no el JSON |
| `escaleras.js`, `escaleras.json` | Escalinatas. Registran la plataforma `escalinata` en `altimetria.js`, así que `transitable(x,z)` ya devuelve la cota del peldaño |
| `muros_doc.json` | Muros y cierres (los dibuja `contencion()` en `escaleras.js`) |
| `sanfrancisco.js` | Fachada y torre. Sin cambios en atrio, escalinata ni anclaje |
| `urban.js` | Añade las mallas `Escalinatas` y `Muros_de_contencion` a la superficie |
| `asiento.js`, `asiento.json`, `lados.json`, `siete.js`, `centro15.js`, `norte22.js`, `calles.json`, `tapados.json` | Ajustes del asiento y ganchos a las fachadas documentadas |
| `pasos32.json`, `banda33.json`, `anchos34.json` | Regenerados con tus scripts |

No se ha tocado la IA de los NPC, el tráfico ni la lógica del juego.

## Datos para navegación

`audit/urbano/resultados/navegacion.json` (y `.geojson`, para verlo en un mapa en coordenadas locales):

- `puertas`: posición, umbral, normal, ancho, `estado` y nodo peatonal al que llega. Si hay que rodear, `camino` trae los puntos.
- `escaleras`: eje, **eje centrado**, ancho, cotas, cada peldaño y sus aristas de red.
- `muros`: línea, pie, coronación, grosor y puerta. **Son obstáculos.** `bloqueo()` de `movilidad31.mjs` trabaja por huella de edificio y no los conoce: conviene añadirlos. Las aristas que los cruzan ya están descartadas en `pasos32.json`.
- `aristasBloqueadas`: las 132 de la zona, con nota cuando se explican solas.

`portales36.mjs` sigue estimando portales por huella: conviene que lea `puertas`. Faltan nodos peatonales junto a 54 puertas, sobre todo en G7 y E7.

## Cómo comprobarlo

    npm ci && npm test            # 123 pruebas del proyecto
    npm run test:urbano           # 10 pruebas de validación urbana, incluida la zona protegida
    npm run auditar:urbano -- salida.json
    node --max-old-space-size=6000 audit/urbano/accesos.mjs puertas.json
    node audit/urbano/visor.mjs . visor.html && python3 audit/urbano/fotos.py visor.html vistas.json carpeta
    ./audit/urbano/regenerar.sh   # si cambian terreno, huellas o fachadas; después, accesos.mjs y navegacion.mjs
    python3 audit/urbano/fotos_comparativa.py visor.html audit/urbano/comparativa.json carpeta   # 21 cámaras fijas

La máscara protegida se configura en `audit/urbano/ambito.json`. Las incidencias aceptadas están en `audit/urbano/conocidos.json`: el validador falla si aparece una nueva.

## Integración

Probado con `git merge-tree`, sin fusionar:
- `astra/0370-cofradia-cobra-vida` (c4f4618): choca solo `package.json`. Conservar las dos partes: tus scripts y los míos (`test:urbano`, `auditar:urbano`).
- `astra/movilidad-03612` (8bff7d5): sin conflictos.

Que Git no marque conflicto no garantiza la red: si tu rama cambia la red peatonal o el terreno, ejecuta `regenerar.sh` después de integrar. El HTML de la raíz no se ha recompilado en la rama; va aparte.
