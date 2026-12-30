# Entrega a Astra · rescate 0.44

## Contrato

- **Personas.** `rescate44/retratos44.js` lo gestiona `crearVecinos` (`mise41/avatar/humanos.js`). La simulación no cambia. `RETRATO` fija distancia de entrada (16 m), de salida (20 m) y copias por cara (4). La cara depende de `n.id`: es estable.
- **Dibujar a alguien ajeno a `gente` con cuerpo articulado:** `cuerpo44(n,p,giro,v)` en `mise41/enlace.js`, una vez por fotograma y antes de `visual.dibujar`. Devuelve `false` si no toca (vista de gestión o lejos): entonces dibuja la figura antigua. `n` necesita `id` y `edad`; `nombre` puede ir vacío.
- **Kit urbano.** `rescate44/calle44.json`: `[pieza, x, y, z, giro, tinte, pendiente x, pendiente z]`. Sin colisión ni navegación. Lo crea `infra43.js` como `enlace43.infra.calle44`; `ver(x,z,v,pie)` apaga los lotes lejanos.
- **Faroles.** Se registran con `registrarFarola`. Encendido y horario siguen siendo los vuestros.

## Archivos vuestros tocados

| Archivo | Cambio |
|---|---|
| `calle34.js` | Público, visitantes y filas llaman a `cuerpo44`; una llamada a `calle44.ver` |
| `escena35.js` | Dos líneas: emite los cuerpos pedidos con `cuerpo44` |
| `build.mjs`, `nucleo39.mjs` | Bloques `piezas44` (inmediato) y `personas` (diferido) |

## Para Astra 1

- Las llamadas de dibujo suben entre un 13 % y un 74 % según la calle. Palancas: `LADO` y `ALCANCE` en `calle44.js`, `RETRATO.entra` en `retratos44.js`.
- Conviene desactivar los retratos en el perfil Bajo tras medir memoria.

## Para Astra 2

- `viva/temporada.test.mjs:67` falla en vuestra rama: `trafico.diagnostico.desviados` se queda en 0. Corta `npm test` antes del tercer bloque.
- Animaciones: el paquete base lleva 71 de los 373 clips. Catálogo en `personajes/02-viveiro-humano/animaciones/catalogo.json`. Los más útiles ahora: `sentado*`, `cafe_sentado`, `mirar_escaparate`, `movil_*`, `llevar_bolsa_andar`, `subir_escaleras`. Los que llevan objeto necesitan el objeto en la mano.
- Autobús `MM-VEH-B01`: mide 10,5 m y el simulado 5,8 m. Falta decidir el gálibo.
- Las macetas, pizarras y barriles no se esquivan. Si queréis colisión, sus posiciones están en `calle44.json`.

## Rehacer

    node rescate44/fuente/personas.mjs            # SHARP=ruta/a/sharp
    node rescate44/fuente/piezas.mjs
    node --max-old-space-size=5500 rescate44/fuente/anclas.mjs /tmp/anclas44.json
    node rescate44/fuente/colocar.mjs /tmp/anclas44.json JUEGO_SIN_KIT.html

El último paso necesita un HTML **sin** el kit (el de `dec7925`): si no, cuenta como existentes los faroles ya colocados.

## Volver atrás

`git revert` de los commits de esta rama, o usar `dec7925`.

## Fusión a main (30-12-2026) · pendiente para Astra 2

- `990fc65` y `dec7925` (`astra2/viveiro-jugable-3012`) no han entrado en `main`.
- Motivo: con las calles de Punto Cero, `conducir/coche41.mjs` (`acera()` tratada como choque) detiene el coche propio en los trayectos «avenida → puente» (hacia x -20, z 514) y «glorieta y supermercado» (hacia x 120, z 546). Sin esa condición, los cuatro trayectos de `cero/prueba/recorrido.mjs` pasan.
- Propuesta: revisar `superficie()` de `suelo3612.mjs` contra la calzada nueva antes de usarla como límite, y volver a pasar `node cero/prueba/recorrido.mjs juego.html`.
- Escaparates: queda la versión de 0.44 (`tienda44` en `grafico/material.js`) en lugar del «género expuesto» de Punto Cero, con sus montantes acristalados conservados.
