# Santa María Real · entrega técnica

- `santamaria47/entorno47.json`: datos generados. No editar a mano.
- `santamaria47/cota47.mjs`: `cota47(x,z)` devuelve la cota del pavimento dibujado o `null`. Módulo puro.
- `santamaria47/entorno47.js`: dibujo, plataforma transitable «Santa María» y recorte del suelo antiguo (`recortar47`, `vaciar47`).
- Compartidos tocados: `urban.js` (seis líneas), `escaleras.js` (tres escalinatas sustituidas), `santamaria.js` (sin la escalinata corrida cuando hay terreno real), `pasos32.json` y `banda33.json` (red a pie), `rescate44/calle44.json` (12 piezas asentadas), `audit/integracion29.mjs`, `audit/grafico38/referencia.json`, `package.json`.

## Regenerar

1. `node santamaria47/fuente/volcar_mdt.mjs /tmp/mdt47.json`
2. `python3 santamaria47/fuente/entorno47.py /tmp/mdt47.json` (numpy, scipy, shapely 2.1)
3. `sh viveiro45/fuente/red45.sh carpeta_de_main`: la red va por índices, y hay que rehacerla si cambian las cotas.
4. `node santamaria47/fuente/tapas47.mjs` y `node build.mjs Misericordia.html --publico`

Si otra rama cambia también `pasos32.json` o `banda33.json`, no se mezclan a mano: se fusiona el resto y se repite el paso 3.
