# Misericordia Manager 0.29.0 · Candidata de integración

Astra `6ccb98a8572dbb821c12144c6e56ee38973ee147` y Claude `4655b6672105e49496cf795f9d697394dc08b6ca`. Ancestro `2a32335b73707e07a1a549b4873fb10748bfabf7`. Sin promoción a develop ni main.

Compilar con Node 22 mediante `npm ci && npm run build`. Abrir el nuevo Misericordia.html con WebGL2. Ejecutar `npm test` y `npm run test:viario`. Los HTML, informes y maestros 0.28.0 son históricos. La carpeta entrega-0290 de la rama contiene el HTML de entrega, los paquetes y el maestro. En los paquetes se puede reproducir la compilación directamente. Las instrucciones y limitaciones están en MATRIZ-CONSERVACION-0290.md.

Los dos originales de Blender se recuperan por separado en blender-0280 (Astra) y originales/claude/blender-0280, concatenando parte-* por orden y cotejando cada SHA256.

Se conservan los 752 registros de atlas.geojson y las 43 intervenciones de Astra. Las 21 celdas restantes no se han intervenido. El terreno procesado de Claude se lee de altimetria/terreno.bin con su metadato original. Consultar LEEME-0280.md para el origen del MDT, su escala, límites de precisión y los resultados previos de Claude. El exportador histórico editar.js conserva el espacio de modelo. No usarlo para sustituir el nuevo maestro.

Las referencias de cada línea se conservan en originales. El sistema de gestión y el perímetro quedan intactos. Las imágenes y validaciones anteriores conservan sus fechas y no acreditan el estado de esta integración.
