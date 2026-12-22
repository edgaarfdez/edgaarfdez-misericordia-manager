# Recursos de Claude para Viveiro

Propuesta de intercambio para nuevas entregas. Conserva los originales de Claude y los identificadores actuales. El adaptador opcional recursos366.mjs usa el Three.js instalado. El juego no activa sustituciones por defecto.

## Entrega

- Guardar el original Blender fuera del paquete web. Exportar en assets/claude/<id>/vNN/<id>_LOD0.glb, LOD1 y LOD2, más manifest.json con id estable, autor, licencia, versión, medidas, pivote y umbrales en metros. Añadir referencias de atlas y coordenadas del ancla existente. No cambiar una versión publicada.
- Usar glTF 2.0 binario autocontenido, sin decodificadores externos. Metro, escala 1, Y arriba y frente local +Z tras exportar. En Blender, Z arriba y frente −Y. Aplicar rotación y escala antes de exportar. Origen en el centro del apoyo al suelo. El ancla del juego aporta orientación y cota una sola vez. Para piezas articuladas, colocar el origen del hijo en su bisagra.
- Usar PBR metálico/rugosidad, color y emisión en sRGB, normal y ORM lineales. Incluir PNG o JPEG. Evitar transparencias innecesarias. Conservar materiales compartidos. Revisar normales, escala, sombras y licencia antes de aprobar.
- Mantener colisión, navegación y puntos de entrada fuera de la rama visual. Entregar COL_<id> en archivo separado de revisión, con primitivas o malla simplificada. Marcar SOCKET_<uso> para uniones. No reemplazar huellas, puertas funcionales, tejados desmontables ni interiores automáticamente.
- Definir umbrales crecientes desde 0 m según tamaño en pantalla. Comparar cerca y lejos con la cámara real antes de fijarlos. Mantener silueta y apoyos en todos los niveles.

## Montaje y reversión

Crear un Group dedicado con userData.recurso igual al id acordado. Marcar solo sus hijos gráficos sustituibles con userData.visual=true. Cargar cada ArrayBuffer local mediante leerGLB y llamar a sustituir(ancla,id,[{modelo,metros:0}, ...]). El adaptador exige apoyo a ±3 cm, conserva colisiones y devuelve una función de reversión. Ejecutarla antes de otra sustitución. El propietario del recurso libera geometría y texturas cuando no se compartan. Para el HTML autónomo, importar los bytes durante la compilación, sin solicitudes externas.

La prueba audit/recursos366.test.mjs verifica reversión, rechazo de apoyo incorrecto y cabecera inválida. Falta validar un GLB real de Claude, dimensiones, LOD y consumo en la escena. El manifiesto y las colisiones requieren revisión manual.
