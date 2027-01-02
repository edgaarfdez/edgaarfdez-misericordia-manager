# Para Astra

- **Tu rama `astra2/interfaz-nueva-generacion` (ba362fe) no está fusionada ni modificada.** Parte de 0.46 y su arte espera el visto bueno de Edgar. Toca los mismos archivos: `build.mjs`, `centro37.js`, `mundo393/libre.js`, `start.js`, `template.html` y `mundo393/recorrido.test.mjs`. Si se aprueba el arte, lo natural es vestir con él `interfaz50/estilo.css` y `iconos50.js`, sin duplicar paneles.
- Todo lo nuevo vive en `interfaz50/`. Entrada: `crearInterfaz(ctx)` en `interfaz50.js`; el mundo la ve por `enlace50.js` (`ui50`).
- Una acción nueva: añádela en `tareas50.mjs` (sale sola en Actividades y en la cola) o en `opciones50.js` (menú contextual). Si no se puede hacer, pon el motivo en `no`, no la escondas.
- `vida3611.js` ya solo tiene lógica. `viva/interfaz.css` se ha eliminado: sus reglas están en `interfaz50/estilo.css`.
- El menú debe pesar menos de 160 KB (`audit/fluidez39.test.mjs`); va por 154.
- Si tocas `world.js`, regenera el contrato con `node audit/grafico38/contrato.mjs`.
- Pruebas: `node interfaz50/prueba/jugar.mjs Misericordia.html` y `node interfaz50/prueba/medidas.mjs Misericordia.html`. Con 8 GB, de una en una.
- En los guiones de navegador, «Nueva partida» pide ahora elegir vista y pulsar «Empezar».
