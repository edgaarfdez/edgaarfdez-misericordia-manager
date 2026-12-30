# Traspaso a Astra

## Dónde está cada cosa

| Sistema | Entrada | Toca |
|---|---|---|
| Interiores | `salto/interior/interior45.js`, abierto desde `mundo393/libre.js` | Solo el inmueble `c9045000001` y el museo |
| Familia y visitantes | `salto/interior/gente45.js`, `familia45.mjs` | Estado `vida`, compatible con partidas viejas |
| Coche automático | `salto/coche/piloto45.mjs`, `circuito45.mjs` | `trafico35.mjs` acepta un coche ajeno (`propio`, `hasta`) |
| Menú circular | `salto/juego/rueda45.js` | — |
| Carrocerías | `cero/coches44.js`, `vehiculos43/flota43.bin` | La colisión no cambia |
| Pies en interiores | `mise41/tercera.js` | `apoya` recibe la posición del interior, no la de la calle |

## Decisiones que te corresponden

1. **Regla de acera en la conducción manual** (`conducir/coche41.mjs`, 990fc65). Corta dos tramos de `cero/prueba/recorrido.mjs`. Propuesta: comprobar la acera solo con el eje de las ruedas, sin el margen de 0,2 m.
2. **Longitud del autobús** en la simulación (5,8 m), para poder usar el modelo B01.
3. **Más destinos con aparcamiento** para el coche automático.

## Para comprobarlo

```
npm test && npm run test:urbano && npm run test:grafico
node --test salto/prueba/*.test.mjs
node salto/prueba/partida.mjs Misericordia.html
node salto/prueba/pies.mjs Misericordia.html
node salto/prueba/cuadriculas.mjs Misericordia.html carpeta
```

Hacen falta unos 8 GB de memoria. No lances dos a la vez.
