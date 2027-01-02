# 0.50 · Interfaz de simulación de vida en `main` · 2 de enero de 2027

Versión vigente. Empezar por `docs-interfaz50/INFORME.md`; Astra, por `docs-interfaz50/PARA-ASTRA.md`. Restauración: `backup/main-antes-interfaz-050` (08ea3cd). Lo que sigue es el estado anterior.

---

# 0.46 · Consolidación en `main` · 31 de diciembre de 2026

Versión vigente. Empezar por `docs-consolidacion-046/INFORME.md`; Astra, por `docs-consolidacion-046/PARA-ASTRA.md`. Restauración: `backup/main-antes-consolidacion-046` (6707a0f). Lo que sigue es el estado anterior.

---

# Operación Cimientos · 0.39.1-experimental.1 · 28/12/2026

Rama `astra/0391-cimientos`. Fusión recuperable 8214dcd sobre 4aaccff y fba06a6. Implementación 14217ab. Compilar con Node 24 como indica el [informe](docs-0391/INFORME.md). La compilación 0.39.0 de la raíz se conserva. Ver [resultados](docs-0391/RESULTADOS.md) y [contrato entre motores](docs-0391/INTERCAMBIO.md). Sin cambios territoriales ni de motor. El atlas vigente sigue siendo Atlas-0390.geojson. Sin fusión con main ni aprobación para producción. La decisión corresponde a Edgar.

---

# Fluidez Total 0.39.0-alpha.1 · 25 de diciembre de 2026

Rama `claude/039-fluidez-total`, sobre `claude/optimizacion` (29cafb3). Alfa **sin fusionar y sin medir con gráfica real**. Empezar por `docs-0390/INFORME.md`; para continuar, `docs-0390/CONTINUIDAD.md`. Lo que sigue es el estado anterior.

---

# Consolidación 0.38.3-alpha.1 · 25 de diciembre de 2026

Rama `claude/consolidacion-0383`. Es la versión más completa del juego. Alfa, sin aprobar como referencia. Empezar por `INTEGRACION-0383.md`. Lo que sigue es el estado anterior.

---

# Juego integrado · 25 de diciembre de 2026

Rama `claude/juego-integrado`: parte de `integracion/maestra-astra-claude` (8927320, versión 0.38.2-alpha.1, con la rasante peatonal del puente) y añade `claude/assets/viveiro-humano` (18fb2cc). Reúne así Viveiro Fluido, Viveiro Real fase II, Misericordia Real y Viveiro Humano. Es la versión más completa del juego. `Misericordia.html` está recompilado. `main`, la rama de recuperación y las ramas de Astra no se han tocado.

Comprobado tras la unión, sin tarjeta gráfica: `npm test` 162/162, urbanas 10/10, regresión gráfica sin fallos, 83/83 tramos a pie sin atascos, 16/16 comprobaciones del cuerpo del protagonista, presupuesto de rendimiento cumplido y prueba guiada sin errores.

Sin comprobar: rendimiento de esta unión en un equipo real (las cifras del Mac M3 son de `claude/viveiro-fluido`). Los diez gestos de la Cofradía son provisionales y no son accesibles en el juego. La fase 4 de la capilla no está incluida: espera el visto bueno de Edgar.

---

# Operación Viveiro Real, fase II · 25 de diciembre de 2026

Rama `claude/assets/viveiro-real-fase2`, sobre `claude/assets/misericordia-real` (1f5e2c2). **Sin fusionar.** Empezar por `docs-viveiro-fase2/INFORME.md`; Astra, por `docs-viveiro-fase2/ART_HANDOFF.md`. Lo que sigue es el estado anterior.

---

# Operación Viveiro Fluido · 24 de diciembre de 2026

Rama `claude/viveiro-fluido`: gráficos integrados, Misericordia Real y la optimización del motor. **Sin fusionar.** Empezar por `docs-fluido/CURRENT_STATE.md`; Astra, por `docs-fluido/HANDOFF.md`.

Lo que sigue es el estado anterior.

---

# Operación Misericordia Real · 24 de diciembre de 2026

Rama `claude/assets/misericordia-real`, sobre `claude/assets/viveiro-real` (8ad1e59). Reconstruye la orilla de la Misericordia y añade la vista a pie en tercera persona. **Sin fusionar; Edgar debe autorizarlo.** Empezar por `docs-misericordia-real/INFORME.md`; Astra, por `docs-misericordia-real/ART_HANDOFF.md`.

La versión del juego no cambia de número. Lo que sigue es el estado anterior.

---

# Operación Viveiro Real · 24 de diciembre de 2026

Rama `claude/assets/viveiro-real`, sobre `claude/assets/viveiro-arquitectura`. Rehace aceras de la villa, explanada de Noriega Varela, Praza Maior, Concello, estación de autobuses y supermercado. Sin fusionar. Empezar por `docs-viveiro-real/INFORME.md`; Astra, por `docs-viveiro-real/ART_HANDOFF.md`.

La versión del juego no cambia de número. Lo que sigue es el estado anterior.

---

# Misericordia Manager 0.38.1-alpha.1 · 24 de diciembre de 2026

Rama `claude/revolucion-grafica-0380`. Parte de `astra/0380-viveiro-autonomo` (9675472) y suma la geometría urbana y el motor gráfico de Claude. No está fusionada con main, develop ni con las ramas de Astra. Empezar por `docs-grafico/ART_HANDOFF.md`.

Jugar: abrir `Misericordia.html`. Compilar: `npm ci` y `npm run build`. Pruebas: `npm test`, `npm run test:urbano` y `npm run test:grafico`.

Lo que sigue es el estado de la versión de Astra, sin cambios.

---

# Misericordia Manager 0.37.0-alpha.1 · 23 de diciembre de 2026

Rama de desarrollo `astra/0370-cofradia-cobra-vida`. Base recuperable `astra/movilidad-03612` en 8bff7d58ed9700a3b122482c0bd1f429119bf728. La rama develop apuntaba a 4bd31ec20785fd01b7006091fa19d9e0605b9d00. No fusionar en producción. La compilación previa del paquete 03612 coincide con el SHA-256 documentado (173a70867b37b9747c1e1a10d431b36842f828fbe33be96f4bf87fd9d78b467e).

## Recuperar y jugar

Abrir el HTML en un navegador de escritorio con WebGL 2 y aceleración gráfica. La compilación funciona sin servidor. Los navegadores pueden aislar el almacenamiento por ruta de archivo. Antes de cambiar de HTML exportar el JSON desde Partidas guardadas y conservarlo fuera del navegador. Usar la importación de Partidas guardadas en el nuevo HTML y verificar el año, el saldo y la semana. No sustituir el único original de la partida. El navegador mantiene la clave mm.v02.career, copia de seguridad y control de escrituras simultáneas. Si el perfil se borra también se pierde su almacenamiento local.

Para reconstruir, descomprimir las fuentes en una carpeta nueva. Con Node 24, ejecutar `npm ci`, `npm run build` y abrir Misericordia.html. El archivo package-lock.json fija las versiones. La instalación requiere el registro npm o una caché poblada. En GitHub seleccionar la rama de desarrollo. Para volver al origen crear otra rama desde el hash de base. El bundle de restauracion del ZIP es anterior, de 0.36.11. No usarlo como si fuera el desarrollo actual.

## Flujos de juego

- Entrar en Cofradía desde la barra inferior o la ficha de la capilla. El registro admite altas, bajas, turnos, asignación de responsabilidades, búsqueda y ordenación. Los 600 perfiles iniciales son ficticios. El listado enlaza con adultos del mundo de rol cofrade al crear la escena. El resto del censo se calcula sin un agente físico por ficha.
- En Actividades elegir tipo, fecha futura y hora. El espacio no admite dos actos en 90 minutos. Los participantes disponibles se asignan por turno, experiencia y ánimo. Una convocatoria de culto puede atraer a residentes vinculados si tienen una ruta segura y el acceso está abierto. La evaluación numérica usa el equipo disponible, no un recuento en puerta. Puede haber menos asistentes visibles.
- En Encargos reservar flores, cirios, faroles o túnicas. La caja libre descuenta lo comprometido. La recepción carga un único asiento y añade una unidad a la sacristía. Se mantiene la compra inmediata previa. El límite conjunto es de 24 artículos. Si se agota el espacio no se acepta otro pedido. Ver Informe económico y Patrimonio.
- Junta conserva el orden del día, el voto del jugador, la previsión de tesorería y la firma transaccional. En Asamblea presentar el presupuesto anual. El voto simulado responde a liquidez, participación y estado de ánimo. El resultado afecta a la satisfacción. No representa los estatutos reales. Procesiones reserva un turno de portadores por trono y muestra ensayos y recursos. No crea una procesión completa.
- No hay límite semanal de acciones. El cierre económico sigue siendo manual al acabar la semana. Los compromisos vencen en minutos del calendario del juego y se procesan también durante el salto. Importes y proveedores son de simulación. Consultar Notificaciones para ver los efectos.

## Arquitectura y migración

El esquema previo y su edición se conservan. Se versiona la extensión hermandad.v=1. Al leer una partida sin ella se reconstruye el censo desde members y collections, sin crear cobros retrospectivos. El historial individual anterior no existe. Las nuevas operaciones pasan por play, verify y commit. Los cambios de tamaño por campaña y cierre se concilian con el censo. Los bienes originales siguen en inventory. Los pedidos pendientes se validan frente a la capacidad y al saldo. La fecha es UTC para no desplazar actos entre días por horario de verano.

En el muelle se usa la presencia de linea como indicio de recorridos 03612. Para maniobras anteriores se reconstruyen las longitudes de 03611 y se transforma la posición proporcionalmente por fase. Se conserva el identificador de plaza. La marcha a pie se adapta por fracción de longitud. El atributo formato37 impide transformar dos veces. Las copias atípicas sin linea o rutas personalizadas requieren revisión. La línea circular adapta el segundo tramo al nuevo arco y guarda v37. No se certifica una coincidencia espacial exacta en el cambio de versión.

## Integración de Claude

Se consultaron las ramas y documentos del repositorio, DESARROLLO-COMUN.md, MATRIZ-0260.md y la recopilación de decisiones del proyecto. No se identificó una entrega nueva aprobada de altimetría del otro margen. Se mantienen los modelos integrados de la capilla y sus originales. No se han alterado las mallas ni la topografía del puente o la Misericordia. La señalización se limita al muelle. Las 64 celdas permanecen en Atlas-0370.geojson, con los datos iniciales de vivienda. La intervención es transversal, sin edificios reconstruidos ni nuevo maestro Blender.

| Rama de Claude | Revisión | Resultado |
|---|---|---|
| assets-trono-ecce-homo | 390afdf | README pendiente del visto bueno |
| assets/trono-clemencia | f35196c | Entrega técnica sin aprobación acreditada |
| assets/corona-clemencia | 219a6ef | Pendiente de aprobación |
| assets/san-juan-magdalena | b1958b6 | Pendiente de aprobación |
| assets/tunicas-cofradia | 15ee68e | Integración definitiva condicionada a aprobación |
| clemencia-reconstruccion-facial | 1cfcbb0 | Pendiente de revisión visual |
| ecce-homo-reconstruccion-facial | 6dff05d | Pendiente de revisión visual |

No se sustituyeron las imágenes por versiones sin validar. Verificar el conjunto de corona y manto del Ecce-Homo antes de promoverlo a la escena. No se ha certificado el ajuste al trono ni la aprobación de esas vestimentas.

## Control reproducible

Ejecutar `npm test` y por separado `node audit/pasos37.mjs`, `node audit/cobertura37.mjs`, `node audit/bus3612.mjs`, `node audit/contrato3612.mjs` y `node audit/ensayo37.mjs`. Este último escribe el atlas y un JSON con dos días urbanos. El ensayo puede tardar varios minutos. Con Python, Playwright y CHROMIUM apuntando al binario, ejecutar `python audit/interfaz37.py Misericordia.html` y `python audit/perfil3612.py Misericordia.html nueva`. El perfil usa renderizado por software y no estima el rendimiento en GPU.

Para contrastar los formatos de ambas entregas antiguas, pasar sus directorios de fuentes al ensayo `node audit/migracion37.mjs ../base-03611 ../base-03612`. Se usaron el bundle recuperado y el ZIP anterior. El ensayo construye las rutas con cada motor original en suelo plano, fija 15 vehículos en cada fase y comprueba la misma fracción de recorrido tras dos lecturas. No requiere abrir ninguna partida personal. Para el perfil aislado usar `python audit/apertura37.py ../Antes.html Misericordia.html`. La galería se reconstruye con `python audit/vistas37.py Misericordia.html ../Antes.html` y `python audit/galeria37.py Comparativa-0370.html` tras los perfiles y el recorrido de interfaz.
