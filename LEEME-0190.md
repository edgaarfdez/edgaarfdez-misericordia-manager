# F8 y G8 · 0.19.0
Base 00406ccc443747d4bd889bb4a526fea61b98b3be. Se mantienen los módulos de juego, la rasante H y las asignaciones del atlas. FUENTES.md remite a los 110 acuerdos, sin DISENO.md completo en esta rama.

19 huellas en F8 y 6 en G8, incluidas tres auxiliares de la base. Los cuerpos de 196864349, 196864347 y 321487275 se separan por cambios de plantas de Catastro, con línea ajustada al contorno. Cada huella conserva un identificador y una malla en Blender. Las superficies se recortan desde viario18, sin apilar pavimentos. En G8 se interpretan once grupos de copas. Sin nuevos comercios identificados, alumbrado ni mobiliario sin respaldo. No se verificaron peldaños, muros, medianeras ni cotas reales de todas las parcelas. Las fachadas, cubiertas, tonos, puertas y alturas son interpretaciones. En la Porta do Valado se mantiene la altura del juego y se representa el arco con bóveda. No se reproducen inscripciones. El campo de plantas del registro indica el modelo, incluido ese ajuste.

## Referencias consultadas el 17 de diciembre de 2026
- © colaboradores de OpenStreetMap, ODbL. Plantas, ejes y zonas de la base. Registro en calles0190.csv y registro0190.csv.
- DGC INSPIRE Buildings 27067 EPSG 25829 según FUENTES.md. OVC según fotos19.py, 18 referencias legibles sobre 23 para 20 huellas. Las imágenes no se redistribuyen.
- IGN PNOA-MA CC BY 4.0, https://www.ign.es/wms-inspire/pnoa-ma OI.OrthoimageCoverage EPSG 25829, 613390,4835080,613550,4835320, 1280 × 1920. Contraste de cubiertas y vegetación.
- https://viveiro.gal/wp-content/uploads/GUIA-GENERICA-CASTELLANO.pdf página 12, Porta do Valado.

## Reproducción
npm ci, npm run build, npm test y npm run test:viario. No hacen falta descargas cartográficas para compilar. Para recalcular, usar ../cat.zip de FUENTES.md y ejecutar fotos19.py, fg19.py y pavimento19.py con las dependencias de 0.18.0. Configurar CHROME con el ejecutable Chromium. Ejecutar python editar.py para regenerar el modelo o python recomponer0190.py para reunir sus partes en GitHub. Blender 4.3.2. Ejecutar python empaquetar0190.py desde la rama para obtener el ZIP.
Las vistas de audit/sector19.py son cámaras de control, incluidas las perspectivas a altura de peatón. Usar DEST=audit/pre19 sobre la base y audit/post19 en la actual. Ejecutar atlas19.py y audit/lamina19.py después de revisar las imágenes.
