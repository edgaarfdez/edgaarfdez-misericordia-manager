# Limitaciones y errores conocidos

1. **Medidas sin cotas reales.** Para fijarlas bastaría medir una túnica: largo, ancho del bajo, separación de los vivos, alto del cartón y tamaño de los escudos.
2. **Terciopelo.** El real tiene más brillo en los pliegues y más arrugas menudas que el del modelo. En el antifaz del portador faltan los pliegues verticales marcados que se ven en las fotos.
3. **Capirote.** La altura es única; en las fotos varía de un cofrade a otro.
4. **Capuz negro.** Comparte la forma del capuz del portador; las fotos no permiten confirmar si el corte es idéntico.
5. **Hombro de la túnica.** Con los brazos caídos queda un pliegue corto en la costura de la sisa, visible en primer plano.
6. **Atravesamientos.** El control automático mide pantalón y calzado contra túnica, y falda contra capa, en 4 de los 9 clips y 1 de cada 4 fotogramas, sobre LOD1. Los otros clips, las manos y el hachón solo se han revisado a la vista.
7. **LOD2.** No lleva muñecas de piel: la malla reducida asomaba por la manga.
8. **Rendimiento.** Llamadas de dibujo y triángulos están medidos en three.js 0.180; **los FPS no**, porque el equipo de trabajo no tiene GPU.
9. **No integrado.** Falta probarlo con la luz, las sombras y el esqueleto de NPC del juego.
10. **Respaldo de color.** Solo LOD0 lleva el color en el material. En LOD1 y LOD2, si una textura no carga, la prenda sale blanca.
