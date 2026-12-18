# Viveiro · 0.27.0

Base unificada 2a32335b73707e07a1a549b4873fb10748bfabf7. Rama astra/operacion-viveiro-0270-d8-e8-a8. Abrir Misericordia-0.27.0.html en un navegador WebGL2. Para compilar usar npm ci, npm run build, npm test y npm run test:viario.

## Coordinación con Claude

Reservadas D8 y E8 entre C8 y F8, y A8 junto a B8. Ver registro0270.csv y calles0270.csv. 40 de 64 intervenidas, ninguna validación definitiva adicional. Las cinco huellas con representación previa de siete.js se conservan. Los 41 ID restantes se resuelven en este27.js antes de generar la vivienda ordinaria. auxiliares26 los omite al exportar. No reintroducir los genéricos. Se preserva la integración patrimonial 6813bcc de la base. El paso inferior y Noriega Varela de 65dbab3 siguen en la rama de Claude. Revisar los puntos de llamada en urban.js y editar.js al integrar.

## Modelo y pruebas

El ZIP contiene el maestro completo. En Git, reconstruirlo en orden binario y verificarlo desde la raíz

    cat blender-0270/parte-* > Misericordia-Viveiro-0270.blend
    sha256sum -c blender-0270/sha256.txt

Para regenerar sobre una copia del maestro original 0.26.0, ejecutar python editar27.py con Blender 4.3.2 y CHROME apuntando a Chromium. Este proceso conserva los objetos externos al cambio y actualiza las 41 fichas. Para la escena GLB completa usar editar.js. El exportador histórico blend.py corresponde al cierre anterior. Verificar con

    blender -b Misericordia-Viveiro-0270.blend --python-exit-code 1 -P audit/blender27.py
    python audit/check27.py
    python audit/atlas27.py
    python audit/pruebas25.py
    python audit/sector27.py
    python audit/bench27.py

Se utilizan Playwright, NumPy, Pillow, pyproj y Shapely 2.1. La regeneración cartográfica requiere además py_straight_skeleton. El JSON de juego ya está calculado. Los scripts de diagnóstico crean archivos temporales en la raíz y se ejecutan de uno en uno. Para comparar con 0.26.0 usar python audit/conservacion27.py RUTA_BASE y ejecutar audit/bench27.py con sector27.py y views27.py en ambas copias. Las capturas anteriores se guardan en audit/pre27 y las posteriores en audit/post27.

## Procedencia y límites

© colaboradores de OpenStreetMap, ODbL según FUENTES.md. Ortofoto PNOA-MA © Instituto Geográfico Nacional, CC BY 4.0, recorte y composición según orto27.py. Edición propia sobre Catastro INSPIRE Buildings 27067. Para recalcular descargar https://www.catastro.hacienda.gob.es/INSPIRE/Buildings/27/27067-VIVEIRO/A.ES.SDGC.BU.27067.zip en ../cat.zip y ejecutar este27.py en copia de trabajo. Fachadas-0270.html consulta en línea las referencias OVC. Las fotos de terceros no se incluyen en el paquete. De 44 imágenes legibles, 43 se fecharon en julio de 2014 y una carecía de fecha EXIF. 3659407PJ1335N sin foto recuperable y anexo 1298820145 sin correspondencia dominante.

El número de plantas combina volúmenes catastrales e interpretación visual. Alturas métricas, distribución de huecos, traseras, colores, locales, instalaciones de cubierta, pendientes, especies y cierres aproximados. En seis edificios con encuentros difíciles se usaron faldones por retranqueo interior. Se conservan las huellas preexistentes que cruzan el borde norte, sin añadir suelo fuera del mapa. El soporte viario anterior se conserva con marcas, vegetación y cierres locales. No se han certificado todos los accesos ni cada colisión. Revisar el estado actual de las obras, los patios privados, el mobiliario y el corte de A8 en la siguiente inspección.
