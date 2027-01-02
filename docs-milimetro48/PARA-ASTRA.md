# Entrega a Astra

- **Sin colisión ni navegación.** Todo lo de `milimetro48/` lleva `userData.noColision`. Bolas, soterrados, contenedores, jardineras, tiestos, papelera y buzón se atraviesan. Si queréis que frenen, sus posiciones están en `sitios48.json > piezas`: `[pieza, x, y, z, giro, tinte, escala]`.
- **Ninguna pieza grande queda a menos de 1,15 m del eje de una calle** (`prueba48.test.mjs`).
- **Enganche:** `vehiculos43/infra43.js` crea `micro48` y lo actualiza desde `calle44.ver`. `world.js` y `calle34.js` no cambian.
- **Palancas de rendimiento:** `CAPAS` y `PRADO` en `micro48.js`; el desgaste del suelo está tras `NIVEL38 > 0` en `grafico/material.js`.
- **Bloques nuevos:** `piezas48` y `verde48`, inmediatos, en `build.mjs` y `nucleo39.mjs`.
- **Archivos compartidos tocados:** `constructivo.js` (color del peldaño), `grafico/material.js`, `grafico/superficies.js`, `cero/marcas44.js`, `cero/calles44.js`, `real/aceras40.js`, `build.mjs`, `nucleo39.mjs`, `package.json`, `audit/urbano/`.
- **Misericordia al Detalle:** al unirla con esta rama choca `audit/urbano/ambito.json`: se conservan las dos entradas. `Misericordia.html` se recompila, no se mezcla.

## Regenerar

    node --max-old-space-size=5500 milimetro48/fuente/anclas48.mjs /tmp/anclas48.json
    node milimetro48/fuente/capas48.mjs JUEGO_SIN_MICRODETALLE.html /tmp/capas48.bin
    node milimetro48/fuente/piezas48.mjs
    node milimetro48/fuente/colocar48.mjs /tmp/anclas48.json JUEGO_SIN_MICRODETALLE.html /tmp/capas48.bin
    node build.mjs Misericordia.html --publico

Hay que repetirlo si cambian cotas de calle, fachadas o bordillos: las alturas se miden sobre la malla dibujada.
