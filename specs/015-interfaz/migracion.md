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

## UI-015 · Edición continua y navegación

Conservar el motor y la paleta. Panel de código de ancho regulable, ejemplos plegables, lienzo con cuadrícula, navegación separada del movimiento de símbolos y ajuste a pantalla. En móvil alternar Código y Diagrama. Analizar tras una pausa sin aprobar propuestas automáticamente. Probar la persistencia de posiciones, los bloqueos, el teclado y el retorno desde pantalla completa. En PDF priorizar la hoja, con navegación y edición replegables. Verificar en Chrome sin conexión los dos temas, la FAQ completa y la descarga.

### Resultado UI-015

- `tests/forest_live.py` comprueba proporción inicial, desplazamiento con teclado, ajuste, pantalla completa, error y recuperación tras la pausa de análisis, ampliación de la superficie PDF y presencia de diez preguntas en Inicio.
- `tests/studio_interactions.py` verifica el arrastre en Mantenimiento, recuperación de la posición y color tras recargar y agregar una línea en blanco, rechazo de una propuesta y persistencia del aviso. Los cambios de topología pueden requerir volver a posicionar los símbolos.
- `tests/workspaces.py` recorre ambos temas, la navegación móvil, salida e inserción vectorial y descarga de la guía. Sin desborde horizontal observado en Studio a 320, 390, 1024 y 1280 px. En móvil se usa un botón que alterna entre los dos paneles.
- Se repitieron las pruebas de archivos PDF de 60,5 y 100,8 MB y estructura en Forest. Las 77 pruebas del motor pasaron. Comprobación local en Chrome, sin dispositivos físicos ni pruebas entre navegadores.

El movimiento modifica la presentación. La fuente sigue definiendo la lógica. No se incorporaron recursos gráficos de terceros ni se modificó el sistema de diseño aprobado.

## UI-016 · Mundo independiente de la hoja

La posición del modelo vive en coordenadas de dibujo con signo. La cámara aplica traslación y escala sin modificar exportaciones, balance ni historial. La cuadrícula acompaña el mundo. La hoja queda limitada a las salidas. Probar desplazamientos repetidos en los dos ejes, zoom anclado, ajuste de extremos, movimiento de dos símbolos a escalas distintas, guardado y recuperación, diagnósticos A4 y equivalencia de exportación.

Decisión. Adoptar el modelo de cámara x, y y zoom de React Flow (<https://reactflow.dev/learn/concepts/the-viewport>) con traslación libre. Su integración exigiría adaptar nodos y aristas al entorno React y mantener dos representaciones. Usar la matriz de pantalla del SVG nativo y conservar los símbolos, el enrutador y el HTML autónomo.

## UI-017 · Panel e inspector

Plegar y acoplar el editor con puntero y teclado. Seleccionar símbolos y flujos por identidad en la vista, personalizar estilos locales y restablecerlos. Guardar en proyecto, separar la impresión monocroma y comprobar tamaño y desbordes. Mantener identidad de interfaz y semántica.

### Evidencia UI-016 y UI-017

- `tests/world.py` recorre 3840 px horizontales y 2280 verticales en ambos sentidos. Compara SVG byte a byte y estado de revisión antes y después de mover la cámara. Verifica anclaje de rueda, desplazamiento del proceso a coordenadas negativas, segundo movimiento con otra escala, ajuste completo, seis flujos presentes y restauración del proyecto con las dos posiciones. La salida a PDF se bloquea fuera de la hoja.
- `tests/world_touch.py` reproduce pellizco y desplazamiento táctil en Chrome móvil emulado, en los dos temas. `tests/forest_live.py` comprueba flechas, ajuste, pantalla completa y análisis en vivo.
- `tests/inspector.py` selecciona cuatro tipos, verifica atributos de color y fuente en el SVG, monocromo, acoplamiento, restauración y reinicio de estilo. Las copias de un mismo símbolo comparten presentación dentro de la vista. El formato queda fuera del modelo semántico.
- Regresión local de 77 pruebas del motor, estructura, inserción PDF, archivos de 60,5 y 100,8 MB, navegación, revisión y descarga de guía. Sin dependencias nuevas.

La cámara opera en los SVG del lienzo. El arrastre y los estilos requieren vistas con símbolos identificados y geometría editable. La representación canónica de respaldo sin esa geometría mantiene navegación. Las fuentes disponibles y sus sustituciones en PDF dependen del lector. Se advierte sobre texto superpuesto, sin garantía de composición para estilos arbitrarios. Los sectores impresos se generan por separado. La posición del panel se conserva localmente. La cámara es transitoria.

## UI-018 · Superficie completa

El mundo se extiende desde la barra superior al borde inferior y de izquierda a derecha. Código, controles e inspector flotan. Al plegar o acoplar solo cambia el encuadre útil. Verificar límites exactos, gestos y selector con y sin código, contraste en ambos temas y salida independiente.

Resultado local. En tests/surface.py a 1440 × 960, la barra mide 60 px. En ambos temas y estados del editor se midió x=0, y=60, ancho 1440 y alto 900 sin desplazamiento de página. Pan, zoom, ajuste y selección de vista se verificaron en cada estado. En móvil emulado a 390 × 844 se midieron 390 × 734 debajo de la navegación de 110 px. Las pruebas world, inspector, forest_live, studio_interactions, workspaces, forest y world_touch pasaron. La comprobación de deshacer movimientos vuelve a abrir Dibujo después de Formatos porque los menús son excluyentes. El contraste de pantalla se aplica por CSS y no forma parte de la copia de salida.
