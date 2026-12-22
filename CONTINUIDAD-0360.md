# Continuidad desde 0.36.0 · 22 de diciembre de 2026

Base inmutable `astra/0360-viveiro` en `aa33024f8dceead303708681d328a94be4b7405a`. Registro documental sin cambios de juego. El README aún describe 0.34.0. La versión de package.json es 0.36.0.

## Evidencia

La consulta de ramas por 36 y las búsquedas de commits por versión no identificaron entregas posteriores. El inventario de la cuenta, las conversaciones consultadas y el kit de descarga no aportaron parches. Texto pegado(10).txt documenta los objetivos y la valoración parcial de Edgar. Los cuatro ZIP de recuperación identifican esta misma base en RECUPERACION-VERIFICACION.md. Coinciden con los blobs de GitHub los ocho archivos contrastados, package.json, start.js, frentes30.js, portales36.mjs, vecinos35.mjs, trafico35.mjs, estacion36.mjs y audit/rotacion36.mjs. Sin compilación, mediciones, juego ni revisión visual en esta auditoría.

## Orden de reconstrucción propuesto

1. **0.36.1**. Falta el cambio de altimetría y su listado por identificador. Medir cotas de huellas, puertas y terreno, cimentaciones, edificios enterrados o flotantes y triángulos invasivos en el extremo superior derecho, casco histórico, San Francisco y zonas altas. Corregir localmente sin aplanar ni elevar en bloque. Los 33 casos especiales y 99 portales inconexos son históricos. Repetir el recorrido desde el mismo origen y comparar identificadores tras cada etapa.
2. **0.36.2**. Faltan las dos variantes. Aislar circulación y fachadas. trafico35.mjs ya limita la velocidad ante pasos ocupados. Comprobar aceras, cruces autorizados, invasión de calzada, parada y reanudación sin atascos junto a la capilla. Contrastar ventanas, balcones, puertas y galerías con referencias antes de completar frentes.
3. **0.36.3**. Falta el árbol integrado o su diff y la procedencia de ambas líneas. Comparar por archivo e identificador contra el ancestro común, resolver solapes y repetir recorridos y capturas equivalentes.
4. **0.36.4**. Falta el parche de terreno, navegación y LOD. Repetir las mediciones y comparar fachadas desde cámaras fijas cercanas y lejanas con geometría simplificada reconocible. Antes de avanzar, compilar, ejecutar pruebas y jugar cada etapa conservando la escala, los 64 sectores, interiores, población y gestión.
5. **0.36.5 bloqueada**. Sin entrega confirmada. vecinos35.mjs ya gestiona bloqueos y regreso, pero escalona el descanso desde las 22 hasta las 23.17 con excepciones. Verificar regreso desde las 22 y entrada al domicilio de cada ciudadano, actividad, destino, rutas agotadas, inmovilidad, colisiones y bucles. Sin borrar ni teletransportar.

## Comprobaciones pendientes, sin declarar fallos resueltos

- portales36.mjs incluye conexiones de la escalinata de San Francisco. Revisar peldaños, descansillos, barandillas, pavimentos, terreno, físicas y tránsito. En Santa María y Concepcionistas comprobar materiales, texturas, solapes y encuentros.
- Revisar costa, jardines, puente, paseo, ría, aceras y accesos. Documentar huecos reales del muro del Conservatorio y jardines. Identificar con fuentes los dos bares y terrazas de Plaza Mayor, comprobar pavimento y enterramientos.
- Mantener la Misericordia aprobada. Verificar cubierta desmontable, asistentes visibles sentados en misa y visita a la reja fuera de culto. Revisar salida y regreso del ensayo desde la iglesia, sincronización y colisiones con tronos y personas.
- estacion36.mjs incluye entrada, subida, bajada y rotación. Ejecutar aparte audit/rotacion36.mjs y observar salidas y animaciones. Los estados lógicos no acreditan el resultado visual.

Prioridades de Edgar en orden. Pulido de Viveiro, gráficos, NPC, simulación de vida abierta, consolidación e interiores, tronos, patrimonio y Semana Santa. No integrar sin revisión.


## Evidencia nueva: HTML 0.36.5 recibido el 22-12-2026

Se inspeccionó el HTML local `Misericordia-0.36.5.html` (21,855,417 bytes; SHA-256 `d1f32e117868580327adcb0bf5514b04f83559452eef178f94a0405f16324c70`). Contiene un único bundle JavaScript integrado y no incluye source map. El bundle pasa `node --check`. Esto confirma que existe una entrega HTML rotulada 0.36.5, pero no recupera sus fuentes ni prueba la validación jugable.

La rutina minificada de decisión de NPC en el bundle contiene la condición equivalente a: ciudadano no conductor y (ID por encima del objetivo poblacional, o no estar en evento cofrade y hora >= 22:00 / antes del turno). En `vecinos35.mjs` se reconstruyó esa diferencia: se quitó el retraso nocturno escalonado de hasta 23:17 y la excepción periódica de uno de cada 21 ciudadanos. Se conserva la excepción de cofrades durante un evento y el comportamiento ya existente para ciudadanos sobre el objetivo. Es una reconstrucción de una condición observada en el bundle, no el fuente recuperado de 0.36.5.

No se revisó visualmente ni se ejecutó el juego; no se afirma que todas las rutinas NPC estén corregidas. Continúa pendiente recuperar o reconstruir y validar altimetría, circulación, fachadas, integración y el resto de la lógica NPC. El HTML recibido no se añade al repositorio en este cambio.
