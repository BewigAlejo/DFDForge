# TL-05 · Niveles

La guía de Modelo del Comportamiento, p. 24, propone agrupar respuestas relacionadas y ocultar depósitos internos al ascender. Figura 0 usa 7 ± 2 como orientación. La correspondencia de cada raíz con los propósitos necesita revisión humana. Los colores y la revisión de diferencias son decisiones de producto.

- N1. Navegar por raíz, evento y detalle. Heredar color configurable desde el ID raíz y conservar número en monocromo. Nunca asignar rama exclusiva a depósitos o roles.
- N2. Comparar por vista e ID estable los extremos proyectados, rótulo y término. La fuente editada representa una propuesta. Mantener una base aceptada independiente por vista. Mostrar diferencias antes de aceptar y conservar rechazos, incluso al volver a analizar.
- N3. Poder deshacer decisiones, guardar y recuperar un proyecto local, exportar el registro. Bloquear exportaciones de diagramas con revisión abierta. Pruebas con homónimos, lectura, escritura, alta, baja, cambio de dirección, agrupación y retorno a la base.
- N4. No forzar correspondencias entre identificadores distintos por coincidencia de texto. Los detalles con identidad propia siguen sujetos al control de frontera del compilador.
- N5. Proponer corrección de rótulo de enlace en una explosión solo si hay una frontera previa inequívoca por evento, sentido, contraparte, término y nombre anterior. Excluir split, múltiples coincidencias, cambios concurrentes y edición sin analizar. Exigir acción explícita y permitir deshacer en la fuente.

## Evidencia

tests/revision.test.mjs verifica herencia y exclusión de almacenes, cambio externo con cinco vistas, revisión por ID, operaciones independientes sobre instantáneas, ocultación y decisión obsoleta. tests/niveles.py prueba en Chrome el renombrado del aviso de avería. Al aplicar el cambio al detalle se resuelven dos errores de frontera y aparecen seis niveles propuestos. Se comprueba rechazo persistente en proyecto, reapertura, aceptación y deshacer.

El árbol permite saltar a la vista del padre de cada paso. El color de rama se aplica en la salida A4 con nombres. Monocromo afecta al relleno de rama. La edición parte de la fuente común y la revisión es por vista completa. No hay un editor independiente por nodo ni reconciliación automática de enlaces ambiguos. El archivo de proyecto conserva base, propuestas recalculables y registro. La pila de deshacer es de sesión.
