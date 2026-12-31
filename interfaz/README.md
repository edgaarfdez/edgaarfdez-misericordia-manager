# Misericordia Manager · Interfaz de nueva generación

Candidata para revisión visual de Edgar. Base de GitHub `f9cc0c46021378641efd1c1e3d68526aaff7f06f` (0.46). La rama es `astra2/interfaz-nueva-generacion`. Se han conservado las claves de guardado, los precios, el inventario, las reglas de compra y los controles del mundo.

## Abrir el juego

Usar la copia autónoma entregada con la revisión. Para reconstruirla desde un checkout completo de la rama con las dependencias del proyecto, ejecutar `npm ci` y `node build.mjs Interfaz.html --publico`. El HTML histórico de la raíz del repositorio sigue perteneciendo a la base. El código de la interfaz se incorpora al compilar. El ZIP de entrega contiene los cambios de interfaz y los recursos originales, sin duplicar la ciudad.

Para conservar una partida, descargar primero su copia JSON en **Partidas guardadas** de la versión original. El navegador puede aislar el almacenamiento por ruta. Si se abre sin carrera activa, usar **Partidas guardadas** y recuperar esa copia. Si ya hay partida, usar **Continuar**. **Nueva partida** solicita confirmación cuando ya existe una carrera.

## Recorridos

- Desde el menú principal se puede gestionar la cofradía o entrar en Vida libre. Configuración ofrece saltos a los grupos de opciones ya disponibles y conserva la escala, el idioma y la reducción de movimiento.
- Desde Gestión, abrir Mercado para comprar al contado o Encargos para reservar y recibir en la sacristía. La caja libre excluye compromisos y las plazas libres descuentan bienes en camino. Patrimonio muestra los bienes recibidos y su estado. Taller y fondos mantiene el lote indivisible de ocho túnicas.
- A pie, usar B para Mi vida, I para el inventario, J para la agenda y M para destinos. En un comercio abierto, pulsar E en la puerta y otra vez ante el mostrador. Q permite salir. V alterna la vista. La pausa corresponde al reloj existente.
- Las fichas admiten búsqueda sin tildes, categoría, orden, filtro de disponibilidad y confirmación cancelable. Tab y las flechas recorren grupos de controles. Escape cierra la confirmación sin cobrar.
- El dominio admite una unidad o un lote fijo por operación. No ofrece reventa, selector de cantidades arbitrarias ni compra de coronas o mantos. El taller conserva sus operaciones de reparación.

## Recursos y aprobación

Las 15 fichas de `interfaz/productos.json` mantienen una clave de dominio y un identificador de catálogo estable. Los artículos de cofradía se enlazan mediante el nombre que ya persiste en inventario y los de comercio mediante la clave de la bolsa. No se modifican los identificadores de instancia. Las provisiones van a la despensa. Entrada y Taller inician actividades.

Las ilustraciones, colores y materiales son propuestas visuales, pendientes de aprobación. Las medidas y modelos específicos sin verificar son nulos. El campo original señala la celda del atlas del ZIP, de izquierda a derecha y de arriba abajo. La celda 16 sirve de imagen auxiliar de inventario. La portada es arte conceptual. El escudo existente se conserva. Los útiles genéricos de mano para comer y beber se siguen usando. No se añaden modelos equipables ni se atribuye autenticidad patrimonial a la ilustración.

El HTML incluye los WebP como texto inerte. Solo se crean imágenes para la vista solicitada. El HUD se reutiliza en los cambios de área y se vuelve a dibujar cuando corresponde renovar los datos. No hay un bucle adicional de interfaz.

## Integración

La rama publicada de Astra 1 `astra1/hiperrendimiento-3012` y las de Claude `claude/punto-cero-mapa`, `claude/viveiro-real` y `claude/salto-generacional` no tenían commits exclusivos frente a la base al comprobarlas. No se localizaron nuevas ramas específicas de Santa María ni del nuevo arranque. Queda pendiente comparar esos cambios cuando estén disponibles, antes de cualquier fusión.

Revisar los puntos compartidos en `build.mjs` (inserción de interfaz), `template.html` (título), `start.js` (presentación del HUD y paneles), `centro37.js` (encargos y diálogos) y `mundo393/libre.js` (inventario y mostrador). El archivo de prueba `mundo393/recorrido.test.mjs` incorpora un diálogo en su DOM de prueba y comprueba que no se cobra al seleccionar. No se deben sustituir archivos completos de otra rama. Regenerar el HTML desde la base integrada. No fusionado con main.
