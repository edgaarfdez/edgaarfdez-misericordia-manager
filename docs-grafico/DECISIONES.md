# Decisiones técnicas

| Decisión | Por qué | Alternativa descartada |
|---|---|---|
| Mantener three.js y WebGL 2 | Cubre lo necesario y conserva todo el juego | Cambiar de motor: habría que rehacer escena, interfaz y simulación |
| Un solo material para el territorio | Los edificios comparten programa y textura. Las llamadas de dibujo casi no suben | Un material por superficie: cientos de cambios de estado |
| Texturas generadas al arrancar | Sin descargas, sin licencias y el HTML sigue siendo un archivo único | Fotografías: el repositorio es público y su licencia no está acreditada |
| Sin KTX2 | No hay imágenes que comprimir | Compresión de texturas generadas: tarda más que generarlas |
| Normalizar la media de cada textura | El color documentado de la fachada no se mueve | Multiplicar sin corregir: oscurece y tiñe |
| Sol astronómico | Orienta de verdad cada calle y hace creíble la hora | Seguir con dos luces fijas |
| Oclusión del cielo precalculada | Las calles estrechas se oscurecen bien por poco coste | Iluminación global en tiempo real: inviable aquí |
| Lámparas en celdas de 8 m | Cada píxel mira como mucho cuatro. El coste no depende del número total | Luces de three.js: coste por cada luz |
| Iluminar solo lo que se ve en fotos nocturnas | Regla de no inventar patrimonio | Iluminar todos los monumentos |
| Isométrica por defecto | Es una decisión aprobada | Cambiar la cámara de partida |
| Resolución adaptable activada | El brief exige que siga siendo jugable | Rebajar Alto para todos los equipos |
| Quitar el recorte fijo al mover la cámara en Auto y Bajo | Con la cadena HDR provocaba tirones. La adaptable cumple la misma función | Mantener los dos |
| Mover las copas a instancias | Se dibujan 790 copas en unas pocas llamadas y se mueven con el viento | Conservar los poliedros |

## Lo que obliga a otros equipos

- Una geometría nueva del territorio debe pasar por `vestir()`. `batch()` ya lo hace solo.
- Una farola nueva alumbra si su linterna usa uno de los colores de luminaria de `fachadas35.js`.
- Tras editar `world.js`: `node audit/grafico38/contrato.mjs`.
- Tras mover edificios o terreno: `npm run mapas`.
- Los materiales estándar que se añadan a la escena reciben la luz común sin hacer nada.
