# Limitaciones y mejoras pendientes

## Necesita una referencia o una decisión de Edgar

1. **Luz nocturna de Santa María, San Francisco y Concepcionistas.** No se encontró una foto de noche verificable. Se han dejado sin foco. Con una foto de cada una se pueden añadir.
2. **Farolas del casco histórico.** Solo alumbran las que ya estaban en el modelo. Hay calles y plazas que quedan oscuras de noche porque no tienen farolas dibujadas, como la travesía frente a la Porta de Carlos V. Falta su posición real. La rama `claude/assets/infraestructura-viaria` propone 24 farolas nuevas con su grado de certeza. Si Astra las integra con un color de luminaria de `fachadas35.js`, alumbrarán sin más cambios.
3. **Adoquín y ladrillo.** Los dos materiales están hechos y sin usar. Ningún dato señala qué calles son de adoquín ni qué fachadas son de ladrillo visto.
4. **Color de cubiertas y fachadas.** Viene del modelo y de las fichas. Los 221 inmuebles sin foto siguen siendo provisionales.

## Rendimiento

5. Alto no llega a 60 imágenes por segundo a resolución fija en la capilla ni en panorámica en un M3. La resolución adaptable lo compensa con menos nitidez.
6. La resolución adaptable solo mide mientras la cámara se mueve o cambia el tiempo. Con la vista quieta el juego dibuja a demanda y no hay ritmo que medir.
7. Ultra a 4K no es jugable en un portátil.
8. Sin probar en teléfonos, tabletas ni tarjetas de PC.

## Imagen

9. Fuera del terreno disponible (955 × 875 m) solo hay bruma. No hay montes ni la otra parte de la ría.
10. El reflejo en suelo mojado solo contiene lo que sale en pantalla. En el borde se desvanece.
11. Sin iluminación global: el rebote de color entre fachadas es una aproximación.
12. Personas y vehículos conservan sus modelos. Reciben la luz nueva, pero su nivel de detalle desentona a pie de calle.
13. Los relieves de la Porta de Carlos V y de otras fachadas son los del modelo. El material no añade talla.
14. No hay briznas de hierba ni nieve.

## Entrega

15. `astra/0380-viveiro-autonomo` está integrada en esta rama. No se ha hecho lo contrario: la fusión en Astra, develop o main queda pendiente de autorización.
