# Misericordia Manager · base común 0.26.0

El juego compilado y el maestro corresponden al commit de integración e278263ad1f5e8373e319e8a16613a07d8bdbf1f. El cierre añade documentación, atlas rotulado, utilidades de edición y controles. Identificar su SHA con git rev-parse origin/recuperacion/v0.26.0-unificada. La referencia de trabajo es develop. main queda reservado a producción.

## Procedencia y recuperación

- astra/operacion-viveiro-0220-b7-b8-c8 · 8cf57096e0db83a6f5e7f5405538f9f3ff803edf
- v0.25.0/concepcionistas-lourdes · 6813bcc7988d19ac25e2b88116ea60c096968b32
- Ancestro 0.20.0 · cda8a6bd212d28e1a31b49c4e4e93c5136260cab
- Rama candidata integracion/v0.26.0-astra-claude. Para recuperar un original usar git worktree add --detach ../revision SHA con el identificador elegido. Mantener intactas las ramas históricas.

## Antes de cambiar el proyecto

Consultar AGENTS.md, CLAUDE.md, decisiones aprobadas, historial y matriz. Ejecutar git status, git fetch origin y git log -1 origin/develop. Verificar el último cierre validado y comprobar las ramas y propuestas abiertas. Anotar en la propuesta la zona, los identificadores y los ficheros reservados. Partir de esa base con git switch -c astra/mapa-cuadriculas origin/develop o claude/patrimonio-interiores. Usar fix/tema para correcciones. Una tarea y una propuesta por rama. Subirla, revisar el diff contra develop actualizado, resolver solapes por elemento, repetir pruebas y capturas y solo entonces integrar. Evitar cambios paralelos en el mismo generador, monumento o binario. Sin force, borrado de historia ni despliegue. Mantener la web y la aplicación de la Cofradía fuera del proyecto.

Astra se ocupa de cartografía, parcelas, urbanismo, paisaje, rasantes, rendimiento y maestro territorial. Claude se ocupa de patrimonio, iglesias, conventos, interiores, cubiertas e imágenes bajo encargo. Coordinar con Astra las correcciones urbanas puntuales. La operación escultórica sigue suspendida.

## Contrato de mapa

Coordenadas locales en metros, X/Z en planta e Y vertical. Aplicar geo/atlas.py con ETRS89 UTM 29N y su rotación. Mantener limite.geojson, H(z) de urban.js y la conversión glTF a Blender. No trasladar el origen ni aplanar pendientes. Atlas-0.26.0.html y atlas.geojson conservan 64 celdas, 752 registros y 37 intervenciones. Contar una sola vez por propietario, revisar cruces con vecinos y distinguir pendiente, intervenida, por perfeccionar y validada. Mantener atribuciones del juego y licencias adjuntas.

registro26.js excluye seis patios con representación propia, entre ellos Correos r2588568, Concepcionistas r2531121 y convento r3394133. Los templos 151228821 y 151229065 se separan de los lotes ordinarios. Valado 187975700 se resuelve en centro15.js. Antes de añadir patrimonio reservar el ID, excluir el bloque y cubierta anteriores, comprobar el lote en ambas escalas y registrar la misma excepción en la exportación. Conservar tejados.js, las tres aperturas independientes y la cámara isométrica. Primera persona desactivada.

## Compilación y control

Abrir Misericordia-0.26.0.html en un navegador WebGL2. Para compilar con Node y npm ejecutar desde la raíz

    npm ci
    npm run build
    npm test
    npm run test:viario
    python audit/check21.py
    python audit/check22.py
    python audit/pruebas25.py
    python audit/integracion26.py
    blender -b Misericordia-Viveiro-0260.blend --python-exit-code 1 -P audit/blender26.py

Usar Python con NumPy, Shapely 2, pyproj, Pillow y Playwright. Definir CHROME con la ruta del ejecutable Chromium compatible con WebGL2. Las comprobaciones históricas que esperan archivos de una versión concreta se ejecutan en su rama. Revisar visualmente cubiertas, accesos, edificios sustituidos y rasantes. Guardar capturas comparables. Al versionar actualizar la referencia HTML de la prueba de igualdad.

## Maestro

El ZIP contiene el BLEND íntegro. En una copia de Git limpia, desde la raíz

    cat blender-0260/parte-* > Misericordia-Viveiro-0260.blend
    sha256sum -c blender-0260/sha256.txt

Abrir el maestro en Blender 4.3.2. Conservar colecciones temáticas, las 64 colecciones espaciales y los enlaces compartidos. editar.js reutiliza patrimonio25 y los generadores territoriales. Para ensayar una reexportación usar python editar.py en copia de trabajo. Revisar Revision-0260.blend por separado antes de sustituir un maestro. colecciones26.json conserva la distribución de referencia. Coordinar un único editor del maestro. Versionar binarios grandes por partes ordenadas con suma de integridad, mantener el original recuperable y evitar fusionar archivos BLEND como texto.

## Pendientes únicos

Paso inferior parcialmente interpretado. Revisar posición del parque infantil, identidad de la figura blanca en pedestal, Virgen de Lourdes esquemática, fachadas este y norte, alturas, ventanas y claustro de las Concepcionistas, techos de galerías de San Francisco e imágenes provisionales. Persisten las limitaciones de LEEME-0210.md y LEEME-0220.md sobre traseras, alturas, accesos, pendientes, áticos, cubiertas, cierres, especies y luminarias. Fotografías catastrales de distintas fechas, algunas de 2014. Ajuste cartográfico aproximado con error RMS histórico de 13,47 m. Faltan inspección de campo, colisiones exhaustivas y perfilado en GPU física.
