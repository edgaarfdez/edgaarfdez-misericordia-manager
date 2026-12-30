# Misericordia Manager · Viveiro jugable · Astra 2

**Abre Viveiro-Jugable-Astra2.html y selecciona Vida libre.** El archivo Misericordia.html que figura en la raíz es una compilación histórica. Para generar la versión de esta rama desde el código fuente, ejecuta en la raíz con Node 24 los siguientes comandos.

```sh
npm ci
node build.mjs Viveiro-Jugable-Astra2.html
```

Camina con WASD. Pulsa E junto a una puerta, un vecino o un objeto. Q sale del interior, M permite elegir el recorrido, I abre el inventario, B muestra contactos y guardado, J abre la agenda y V alterna con gestión. Consulta la [guía de partida, pruebas y límites de la entrega](ASTRA2-JUGABLE.md).

---

# Misericordia Manager 0.39.1 experimental

Rama de integración de Cimientos. Para probar esta versión ejecutar `npm ci` y `node build.mjs Misericordia-0391.html` desde la raíz con Node 24. Abrir **Misericordia-0391.html**. La compilación histórica Misericordia.html corresponde a 0.39.0. Ver [informe y controles](docs-0391/INFORME.md), [pruebas](docs-0391/RESULTADOS.md) e [intercambio](docs-0391/INTERCAMBIO.md).

## Documentación histórica

---

# Misericordia Manager 0.34.0 · Viveiro Vivo

Descarga `Misericordia.html` y ábrelo en Chrome con WebGL 2. El reloj abre las opciones de clima, lugares y diagnóstico del tráfico. En **Cofradías** puedes seguir el ensayo autónomo del Rosario. En **Presidente** puedes caminar o correr por la red de Viveiro.

Con Node 24, ejecuta `npm ci`, `npm test` y `npm run build`. Consulta el [informe 0.34.0](Informe-0340.md) para ver pruebas, controles, límites y recuperación de la entrega anterior.

---

## Referencia histórica de la versión 0.33.0

Descarga `Misericordia.html` y ábrelo con WebGL 2. La partida se guarda en el navegador. Desde **Presidente** puedes moverte por Viveiro. Entra por **Instalaciones → Casa de Hermandad** o por **Junta** para convocar, votar y firmar. El [informe de la versión](Informe-0330.md) explica la migración de partidas, las pruebas, el rendimiento y los límites de esta entrega.

Con Node 24, ejecuta `npm ci`, `npm run build` y `npm test`. Para exportar los modelos de inspección, ejecuta `npm run glb` y `node audit/capillaGLB.mjs`. Las fotos y los archivos maestros de versiones anteriores se conservan en el repositorio. La referencia de recuperación inmediata es el [commit 0.32.0](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/78aee24ed9d5ea38a31b7af427a531c84941191e).

---

## Referencia histórica de la integración

### Misericordia Manager 0.29.0 · Candidata de integración

Astra `6ccb98a8572dbb821c12144c6e56ee38973ee147` y Claude `4655b6672105e49496cf795f9d697394dc08b6ca`. Ancestro `2a32335b73707e07a1a549b4873fb10748bfabf7`. Sin promoción a develop ni main.

Compilar con Node 22 mediante `npm ci && npm run build`. Abrir el nuevo Misericordia.html con WebGL2. Ejecutar `npm test` y `npm run test:viario`. Los HTML, informes y maestros 0.28.0 son históricos. La carpeta entrega-0290 de la rama contiene el HTML de entrega, los paquetes y el maestro. En los paquetes se puede reproducir la compilación directamente. Las instrucciones y limitaciones están en MATRIZ-CONSERVACION-0290.md.

Los dos originales de Blender se recuperan por separado en blender-0280 (Astra) y originales/claude/blender-0280, concatenando parte-* por orden y cotejando cada SHA256.

Se conservan los 752 registros de atlas.geojson y las 43 intervenciones de Astra. Las 21 celdas restantes no se han intervenido. El terreno procesado de Claude se lee de altimetria/terreno.bin con su metadato original. Consultar LEEME-0280.md para el origen del MDT, su escala, límites de precisión y los resultados previos de Claude. El exportador histórico editar.js conserva el espacio de modelo. No usarlo para sustituir el nuevo maestro.

Las referencias de cada línea se conservan en originales. El sistema de gestión y el perímetro quedan intactos. Las imágenes y validaciones anteriores conservan sus fechas y no acreditan el estado de esta integración.
