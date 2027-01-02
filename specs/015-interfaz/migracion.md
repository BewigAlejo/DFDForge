# UI-002 a UI-012 · Espacios de trabajo

Base local 9e174e3. Conservar la portada y la identidad UI-001. La salida de referencia para esta revisión es out/DFDForge-Forest.html. Los ensamblados anteriores se mantienen para compatibilidad. Sin servicios externos ni despliegue.

## Plan de aceptación

1. UI-006, UI-008. Reorganizar nodos existentes del editor sin duplicar manejadores. Separar proyecto, código y lienzo. Mostrar una acción principal contextual, vista y exportación. Agrupar ejemplos, revisión, posición, formatos y operaciones avanzadas. Mantener diagnóstico y acceso a cada control con teclado. Probar cambios sin guardar, compilación, zoom, arrastre, revisión de niveles y estructura.
2. UI-012. Convertir exclusivamente copias de salida a negro sobre blanco por defecto, con color explícito configurable por proyecto. Verificar SVG, PNG, impresión vectorial e inserción sobre PDF en ambos temas. No alterar coordenadas ni semántica. Un archivo con borrador o divergencia pendiente debe conservar los bloqueos.
3. UI-002, UI-003, UI-009. Unificar navegación, guía y diálogo de PDF con las mismas variables y foco. Miniaturas, hoja y herramientas de edición por contexto. Probar navegación desde portada y desde el diagrama, reemplazo real, historial, páginas y exportación de copia en un documento grande.
4. UI-004, UI-005, UI-007, UI-010, UI-011. Regresión de búsqueda y teclado. Medición de dimensiones, contraste, desplazamiento y preferencia de movimiento. Capturas reales de los tres espacios en dos temas y dos tamaños. Sin declaración de conformidad automática.

## Decisión

El adaptador del ensamblado Forest reorganiza los mismos elementos, conserva el estado, el trabajador y el modelo. No introducir una segunda biblioteca de componentes ni reescribir el motor. Mantener las preferencias visuales locales separadas del proyecto. No incorporar contenido editorial pendiente de aprobación.

## UI-013 y UI-014 · Ayuda autorizada

Añadir diez preguntas al final de Inicio con elementos nativos de divulgación, soporte de teclado y enlaces a contribuciones e ideas. La segunda respuesta permite descargar una guía Markdown desde los datos integrados incluso sin red. Los servicios externos de IA son opcionales y ajenos a la aplicación. Incluir anonimización, consentimiento y validación humana. Probar la coincidencia byte a byte del archivo descargado y compilar ambos ejemplos contra la gramática real. Bloquear ejemplos inválidos en la prueba.

UI-014. Una única descarga en Guía, Ejemplos, Usar DFDForge con IA. La segunda pregunta abre ese mismo apartado. Los cinco pasos cubren preparación, consentimiento, generación con preguntas, análisis y revisión de balance. La instrucción se puede seleccionar y copiar.

## Evidencia local de la revisión

Ejecutar `npm run build:forest`, definir CHROMIUM con la ruta de Chrome y ejecutar los scripts con Python, Playwright y PyMuPDF. Para las dos últimas filas definir además DFDFORGE_FOREST=1. El archivo de entrada se abre directamente sin servidor.

| Alcance | Prueba | Observación |
|---|---|---|
| UI-001 a UI-005, UI-007, UI-010 | tests/forest.py | Fuentes locales, reducción de movimiento, búsqueda de nueve herramientas, navegación con teclado, Inicio a 320, 390 y 1440 px, sin solicitudes HTTP. |
| UI-006, UI-008, UI-012 | tests/studio_interactions.py | Mantenimiento, 14 flujos en tres anillos. Arrastre, deshacer y rehacer, recarga del proyecto, color en SVG y PDF, cambio de nombre y rechazo de propuesta. |
| UI-009 a UI-014 | tests/workspaces.py | Escritorio y móvil emulado, ambos temas. Foco del separador, SVG y PNG monocromos, impresión, inserción vectorial y conservación del texto. Diez preguntas y una descarga de 10.320 bytes idénticos al Markdown. Ambos ejemplos compilaron por CLI. |
| UI-008, UI-012 | tests/structure_browser.py | Confirmación de diseño, impresión A4, recuperación del proyecto y exportación de cinco módulos con repetición y reutilización. |
| UI-009 | tests/objects_large.py | 60.489.397 y 100.815.407 bytes. Sustitución de texto e imagen, notas e historial. En páginas restantes coinciden texto, dimensiones, rotación y píxeles. |

Contraste de luminancia calculado sobre los tokens de texto principal, secundario y foco contra superficie. En oscuro se obtuvieron 12,06, 7,34 y 6,28 a 1. En claro, 15,42, 6,54 y 6,51 a 1. La acción principal da 6,51 a 1 en ambos temas.

El alcance cubre Chrome local. Quedan sin comprobar los lectores de pantalla, dispositivos físicos, otros navegadores e impresión en papel. La edición de PDF sigue limitada a estructuras compatibles. El ensamblado conserva los diagnósticos de densidad A4. Sin despliegue ni integración remota.
