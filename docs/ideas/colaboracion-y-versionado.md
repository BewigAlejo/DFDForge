# IDEA-001 · Colaboración simultánea y versionado

**Propuesta futura abierta.** Fuera de la fase 5. No hay decisión de adoptar infraestructura, cuentas o una tecnología de sincronización.

## Problema y propósito

Al intercambiar archivos por separado, dos personas pueden editar la misma revisión sin saberlo. Una corrección de un flujo puede perderse al incorporar un cambio de disposición. El objetivo es trabajar sobre un proyecto compartido, explicar el origen de cada cambio y recuperar versiones anteriores sin perder la edición local sin conexión.

## Experiencias a investigar

1. Una persona modifica el nombre de un flujo de compras mientras otra mueve un almacén. Ambas ven la presencia de la otra. Al sincronizar se conservan nombre y posición. El compilador enumera las vistas afectadas y cada divergencia pendiente.
2. Dos personas desconectadas cambian en sentidos opuestos la dirección del mismo flujo. Al reconectar, el sistema presenta la versión común y las dos propuestas. Se conserva el trabajo local hasta que se decide cuál aplicar. Un conflicto sin resolver impide calificar el modelo como balanceado.
3. Una revisora compara una versión marcada con la actual. La restauración autorizada crea una nueva revisión con referencia al origen. Las dos anteriores siguen disponibles. Quien solo tiene permiso de lectura puede comparar y no puede restaurar.

## Contrato funcional candidato

|ID|Capacidad|Prueba propuesta|
|---|---|---|
|C1|Presencia, cursores, selección y vista por participante, opcionales y temporales|Una desconexión elimina la presencia al vencer el plazo sin añadir versiones|
|C2|Identificador único por operación, autor autorizado, revisión base y confirmación de recepción|Duplicar, retrasar y reordenar mensajes conserva una sola aplicación y converge|
|C3|Cola local recuperable y estado visible de sincronización|Cerrar sin red y recuperar los cambios pendientes sin sobrescribir el servidor|
|C4|Comparación por entidad y flujo, incluidos renombres, bajas y referencias rotas|Un borrado concurrente con una edición requiere una decisión explícita|
|C5|Versiones nombradas, historial paginado, comparación y restauración como revisión nueva|Restaurar mantiene accesible el estado previo y registra quién decidió|
|C6|Deshacer por autor sobre el estado actual|Una reversión no elimina el trabajo ajeno y pide revisión si hay dependencia|
|C7|Acceso por proyecto y revocación|Un usuario revocado no incorpora cambios en cola y conserva opción de exportar su trabajo permitido|

## Diseño candidato y alternativas

El adaptador de colaboración podría envolver los contratos de proyecto y enviar al motor instantáneas reproducibles. Separar la fuente DSL, las decisiones de diseño y la presentación por vista. Usar identificadores persistentes independientes del texto mostrado. Determinar una autoridad única entre fuente y modelo derivado para evitar escrituras circulares. Durante una edición sintácticamente incompleta, distinguir borrador y última versión válida. No sincronizar posiciones privadas ni preferencias globales por defecto.

|Alternativa|Ventaja por comprobar|Riesgo y experimento|
|---|---|---|
|Versiones optimistas con revisión base|Prototipo pequeño y conflictos explícitos|Medir intervenciones manuales en cambios concurrentes|
|OT con orden central|Transformación de ediciones de texto concurrentes|Evaluar reconexiones largas y la interacción con operaciones semánticas|
|CRDT de texto o entidades|Convergencia descentralizada y edición desconectada|Medir crecimiento del historial, compactación y conflictos de significado|

Comparar un coordinador de sesiones con persistencia de operaciones e instantáneas frente a intercambio entre pares con un relé opcional. Evaluar disponibilidad, copias de seguridad, recuperación, costes, autorización y borrado. Los cursores usarían un canal efímero. El historial duradero necesita límites y políticas de retención. Ningún algoritmo de convergencia garantiza balance académico.

## Privacidad y seguridad

Mantener los proyectos locales por defecto. Compartir requiere acción explícita, destino y participantes visibles. Definir permisos de lectura, edición, restauración y administración con control de autorización por operación en el servicio. Evaluar cifrado de transporte y almacenamiento, caducidad de invitaciones, revocación, límites de payload y validación de esquemas. Evitar texto del proyecto en telemetría, registros de errores y presencia persistida. Definir exportación, eliminación y tratamiento de respaldos antes de admitir datos reales. No incluir PDF, imágenes ni datos operativos en el primer experimento. No prometer recuperación de copias ya descargadas por terceros.

## Investigación y criterios de salida

1. Registrar formato actual, probar importación/exportación de una versión antigua y añadir solo extensiones opcionales versionadas en una rama experimental autorizada.
2. Simular dos editores y un lector en memoria con compras y biblioteca ficticias. Reproducir C1–C7 sin red externa. Comparar un mínimo de 100 secuencias deterministas de pérdida temporal, mensajes duplicados y reconexión.
3. Si hay autorización posterior, comparar prototipos aislados con 2 y 5 participantes. Medir latencia percibida, tiempo de convergencia, bytes por cambio, crecimiento del historial y tiempo de restauración. Definir umbrales antes de elegir tecnología.
4. Exigir cero operaciones confirmadas perdidas, igualdad del modelo canónico tras resolver conflictos, referencias y balance comprobables, restauración sin destrucción y apertura local sin cuenta. Documentar fallos y revisar privacidad antes de proponer SDD.

## Preguntas abiertas

¿Se comparte el texto en vivo o se publican operaciones de dominio tras compilar? ¿Qué decisiones de revisión pertenecen a cada persona y cuáles al proyecto? ¿Cómo se resuelve un cambio de gramática durante una desconexión? ¿Quién administra el historial y durante cuánto tiempo? ¿Qué parte del proyecto se puede exportar al perder acceso? ¿Se necesita alojamiento propio o bastaría intercambiar revisiones de archivo?
