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

## Datos para rutas de NPC

`audit/urbano/resultados/puertas.json`: 990 puertas con `id`, `celda`, posición del umbral `x,y,z` (coordenadas de juego), normal exterior `nx,nz`, `ancho` y `salto` respecto a la acera. Si trae `nodo`, hay un recorrido libre comprobado hasta ese nodo peatonal. `portales36.mjs` sigue estimando portales por huella: conviene que lea este archivo. No he tocado la IA.

`audit/urbano/resultados/asientos.json`: ancla, cota de forjado y plantas bajo la calle principal de cada cuerpo.

## Cómo comprobarlo

    npm ci && npm test            # 123 pruebas del proyecto
    npm run test:urbano           # 4 pruebas de validación urbana, incluida la zona protegida
    npm run auditar:urbano -- salida.json
    node --max-old-space-size=6000 audit/urbano/accesos.mjs puertas.json
    node audit/urbano/visor.mjs . visor.html && python3 audit/urbano/fotos.py visor.html vistas.json carpeta
    ./audit/urbano/regenerar.sh   # si cambian terreno, huellas o fachadas

## Integración

Los conflictos previsibles están en `urban.js` (función `batch`) y en los tres JSON de navegación: ante la duda, integrar el código y ejecutar `regenerar.sh`. El HTML de la raíz no se ha recompilado en la rama.
