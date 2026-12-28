# Cimientos · riesgos abiertos · 28/12/2026

- Sin certificación de 60/120 FPS, entrada en menos de dos segundos, VRAM, estabilidad de larga duración o compatibilidad física macOS/Windows. Hay picos de tiempo en desplazamiento. Dos cierres de pestaña en pruebas concurrentes de Chromium por software, causa sin aislar. Revisar [mediciones](docs-0391/RESULTADOS.md).
- Las manzanas aún se construyen en el hilo principal. La cota real se verifica en el barrido del paso cada 25 cm. El test no modela todos los obstáculos dinámicos ni el balanceo de un trono.
- La cifra de mallas en cámara es una estimación por frustum. Las celdas se asignan por el centro de sectores activos. JS heap y consultas GPU dependen del navegador. La ruta fija poses, no el estado de cada ciudadano.
- Los 25 IDs del atlas sin huella en city.json necesitan cruce con los módulos específicos antes de exportar una escena completa. El formato de intercambio es experimental.
- El respaldo histórico con fotografías está referenciado en un repositorio público. Mantener sin redistribuir y revisar permisos con Edgar. El ejecutable de esta rama se genera desde fuentes. No utilizar el HTML 0.39.0 de la raíz para validar Cimientos.

---

# Limitaciones de la 0.39.0-alpha.1

Ver «Errores y límites conocidos» en `docs-0390/CONTINUIDAD.md`.

---

# Limitaciones de Viveiro Fluido

Ver `docs-fluido/KNOWN_BUGS.md`.

---

# Incidencias gráficas de 0.38.1-alpha.1

Detalle en `docs-grafico/LIMITACIONES.md`.

1. Alto no llega a 60 imágenes por segundo a resolución fija en la capilla ni en panorámica en un Mac M3. La resolución adaptable lo compensa.
2. Santa María, San Francisco y Concepcionistas no tienen foco nocturno: falta una referencia verificada.
3. Varias calles del casco quedan oscuras de noche porque el modelo no tiene farolas en ellas.
4. Sin probar en móviles ni en tarjetas gráficas de PC.
5. Los modelos de personas y vehículos desentonan a pie de calle.

---

# Incidencias de la candidata 0.37.0-alpha.1

No fusionar aún. Consultar CURRENT_STATE.md y audit/evidencia37. Se conservan MOVILIDAD-03612.md y las notas previas.

1. **Capilla y rendimiento.** Los bloqueos de precarga y primera apertura son prioritarios. Separar carga binaria, preparación del GLB, subida de geometría, compilación y presentación. Medir sin competencia entre procesos y en GPU de escritorio. Los cambios de mapa de tonos y de detalle también pueden repercutir en el coste. No reducir los modelos maestros.
2. **Red a pie.** Cero peticiones fallidas en las 48 horas ensayadas no significa conectividad global. Los destinos iniciales no alcanzables se sustituyen por paseos del mismo componente. Revisar la continuidad de los sectores y la capacidad del portal. Pendientes las trayectorias privadas, las puertas del vehículo y la distancia lateral real entre peatón y coche.
3. **Muelle.** Verificar los 156 puntos de borde y los 13 sin etiqueta. Revisar en planta los cruces propuestos, las marcas, pendientes y anchos, especialmente el pequeño espacio entre dos plazas. El muestreo es de centros, no de cuerpos ni sillas de ruedas. El número de entradas y salidas cambió con respecto a la base. Los retornos más cortos pueden ocupar el turno común de maniobra y desplazar las entradas. Revisar los turnos antes de aceptar. No equiparar salidas con ciclos completos.
4. **L1 y dársenas.** La línea circular es simulada. Parada exterior, tres viajeros específicos. No hay integración de una dársena interior ni embarque general. La mejora del radio mínimo no valida el gálibo, las prioridades o los giros de un autobús de tamaño estándar. Repetir el ensayo urbano con los últimos ajustes del microbús.
5. **Patrimonio.** No se ha aprobado una nueva entrega procesional en este trabajo. Falta revisión de Claude y contraste del trono, corona y manto. La vista del altar durante el corte muestra la cubierta y el hastial delante de la cámara. Revisar la transición completa y el recorte de la fachada. El barrido visual no acredita visibilidad perfecta.
6. **Gestión.** Votación de la Junta dirigida por el jugador, sin debate autónomo completo. La Asamblea evalúa el presupuesto, sin elecciones. Los departamentos asignan responsables, sin plantillas completas. Relación institucional básica. No hay cadena completa de proveedores, productos a medida, inventario histórico completo, coordinación de tramos ni asignación exclusiva de existencias por paso. Los actos usan turnos simulados. Falta comprobar cuántos asistentes vinculados cruzan físicamente cada portal y distinguir su asistencia de la prevista. No se simulan todos los pasos físicos de los vecinos al saltar una semana. El reloj contabiliza los compromisos de gestión.
7. **Interfaz.** Algunos textos nuevos siguen solo en castellano. Faltan traducción gallega completa, tutorial ampliado, historial navegable por mes natural, visor general de piezas, opciones independientes de filtrado y antialiasing, pruebas de teclado y de dispositivos táctiles reales. Las vistas de 24 horas, siete y treinta días son intervalos desde el momento actual. El minimapa anterior se conserva. No se certifica el objetivo de FPS.
8. **Guardado.** Probar copias reales anteriores que estuvieran a mitad de una maniobra. Verificar límites de almacenamiento en carreras largas. La importación de JSON solo se ofrece en un perfil sin partida activa ni bloqueo. Usar un perfil limpio si hay otra carrera. La migración no reconstruye historiales inexistentes.
