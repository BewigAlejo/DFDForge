# DFDForge — Design System v1.0

**Estado:** dirección visual aprobada. Implementación y verificación pendientes.
**Metodología:** Specification-Driven Development (SDD).
**Producto:** herramienta de ingeniería para análisis, diseño estructurado y documentación de sistemas.

## 1. Identidad de marca

- Nombre: DFDForge.
- Eslogan oficial: `Design with precision.`
- Logo: DFD Nodes (terminador rectangular, proceso circular, almacén de dos líneas y conexiones dirigidas). Conservar la geometría del prototipo aprobado; reutilizar un SVG vectorial como fuente única, con `currentColor`, variantes monocromáticas y favicon. No reemplazar por iconografía genérica de IA.
- Paleta única: Forest Graphite. Eliminar selectores de paletas del producto final.
- Personalidad: sobria, técnica, industrial, sofisticada y precisa. Inspiración funcional: Mermaid Live Editor e iLovePDF; no copiar sus marcas.
- Tipografía de interfaz: IBM Plex Sans (400, 500, 600). Código: JetBrains Mono (400, 500). Fuentes locales cuando sea viable, con fallback sans-serif/monospace y sus licencias correspondientes.
- Evitar degradados, neón, brillos, sombras intensas, exceso de redondeo, emojis decorativos y estética de chatbot. Aproximadamente 90 % superficies neutras y 10 % acento.

## 2. Design tokens

La paleta oscura base está aprobada. Los tokens complementarios y la paleta clara siguientes son propuestas técnicas derivadas para implementar y validar, no una nueva identidad. No modificar la paleta base sin aprobación.

| Token | Oscuro | Claro |
|---|---|---|
| background | #141615 | #F5F6F4 |
| surface | #1D201E | #FFFFFF |
| border-subtle | #2C322E | #D5DAD6 |
| brand | #607D6B | #607D6B |
| text-primary | #D9DEDA | #202622 |
| text-secondary | #A5B0A8 | #526158 |
| accent-readable | #8DA696 | #496451 |
| action-background | #496451 | #496451 |
| action-foreground | #FFFFFF | #FFFFFF |
| focus-ring | #8DA696 | #496451 |
| control-border | #65756B | #78877D |
| danger | #E39A96 | #A12D2D |
| warning | #D4B47C | #79551B |
| success | #9BB5A3 | #356348 |

Usar tokens semánticos CSS y exportación JSON; prohibir colores arbitrarios en componentes. No usar el color de marca como texto o fondo de botón sin comprobar contraste. Verificar WCAG 2.2 AA: 4.5:1 texto normal, 3:1 texto grande y elementos no textuales relevantes. No depender exclusivamente del color para transmitir estados.

Modo oscuro inicial; botón único sol/luna en navbar, etiqueta accesible que describa la acción, persistencia local de la preferencia, sin recargar ni perder el estado de trabajo. Ambos modos deben cubrir todos los componentes. El tema de la interfaz no altera los colores de exportación de los diagramas.

## 3. Tipografía, espaciado y movimiento

- Escala propuesta: 12 px metadatos, 14 px controles, 16 px cuerpo, 20–24 px títulos de sección, 32–40 px título principal adaptable. Interlineado 1.4–1.6; evitar negritas excesivas.
- Grilla base de 4 px: 4, 8, 12, 16, 24, 32, 48 px.
- Radio estándar de controles: 8 px; tarjetas: 8–12 px. Bordes de 1 px. Sombras mínimas solo cuando expresen jerarquía.
- Iconos Lucide o SVG específicos de dominio; trazo y tamaño consistentes (18–20 px en botones, 24–32 px en tarjetas).
- Transiciones funcionales de 150 ms (hasta 200 ms si necesario), sin animaciones permanentes salvo indicadores de actividad. Hover discreto, active con escala 0.98, sin desplazar elementos vecinos. Respetar `prefers-reduced-motion`.

## 4. Cuatro leyes UX/UI obligatorias

| Ley | Aplicación | Verificación |
|---|---|---|
| Jakob | Patrones familiares de editores, iconos convencionales, atajos conocidos, navegación estable. | Usuarios identifican acciones sin instrucciones adicionales. |
| Fitts | Objetivos interactivos de 44 px como estándar, 48 px para acciones principales; controles frecuentes cerca del área de trabajo. | Acceso por mouse, teclado y táctil; sin objetivos demasiado próximos. |
| Hick | Dos destinos principales en Home; una acción primaria por contexto de trabajo; categorías, buscador y opciones avanzadas desplegables. | Tareas frecuentes sin recorrer menús innecesarios. |
| Miller | Agrupar herramientas por función, usar etiquetas visibles, ayuda contextual y reconocimiento antes que memorización. | No exigir recordar comandos ni imponer un límite rígido de siete elementos. |

## 5. Arquitectura visual y navegación

### Home

Navbar compartida con logo, navegación, documentación, acceso al repositorio y toggle de tema. Hero centrado con eslogan, descripción breve y dos CTA de igual relevancia: **Abrir Studio** y **Editar PDF**. Ambos deben conducir a su espacio real de trabajo.

Buscador dinámico de herramientas: filtrar al escribir por título, descripción, categoría y alias; ignorar mayúsculas y tildes; combinar con filtros Todas, Modelado, Diseño y Documentos; permitir limpiar búsqueda; mostrar estado vacío útil. No exigir pulsar Enter. Tarjetas responsivas con icono, título, descripción y área clicable completa; navegación por teclado.

| Herramienta | Icono diferenciado | Categoría |
|---|---|---|
| Diagrama de contexto | Sistema central con entidades externas | Modelado |
| DFD de eventos | Flujo dirigido de un evento | Modelado |
| DFD preliminar | Red integrada de procesos | Modelado |
| DFD abstracto | Capas o grupos de procesos | Modelado |
| DFD explosión | Descomposición ramificada | Modelado |
| Diagrama de estructura | Jerarquía de módulos | Diseño |
| Diccionario de datos | Libro o tabla de datos | Modelado |
| Editor PDF | Documento con lápiz | Documentos |
| Unir PDF | Documentos superpuestos | Documentos |
| Dividir PDF | Documento dividido | Documentos |
| Organizar PDF | Páginas reordenables | Documentos |

Mostrar únicamente herramientas implementadas como operativas; identificar las pendientes sin simular resultados. No repetir el logo de marca como icono de todas las tarjetas.

### Studio

- Barra superior: proyecto, deshacer/rehacer, configuración y exportación.
- Panel izquierdo redimensionable y colapsable: editor DSL con numeración, resaltado, autocompletado y diagnósticos; explorador de diagramas y configuración.
- Canvas central prioritario: zoom, pan, ajustar a pantalla, selección, arrastre de nodos, grilla opcional, navegación entre diagramas y vista A4.
- Panel de propiedades contextual, colapsable, cuando sea necesario; estado de compilación y errores visibles sin bloquear el canvas.
- Mantener modelo semántico unificado, balanceo y transformaciones existentes. Separar cambios de presentación de cambios semánticos.
- DFD preliminar: tres círculos concéntricos, terminadores exteriores, procesos intermedios, almacenes interiores. Duplicación de terminadores/almacenes solo cuando sea necesaria, con marca de duplicado según notación académica. Minimizar cruces y evitar superposiciones. No prometer cero cruces en grafos no planares.
- Permitir colores independientes para respuestas, consultas a almacenes, escrituras y entradas desde terminadores; opción todo negro. No confundir estos colores con la identidad visual.
- Exportación académica por defecto en negro sobre blanco, A4, vectorial cuando sea posible; advertir si densidad o legibilidad no cumplen criterios. No alterar semántica para encajar.

### PDF

- Misma lógica espacial y componentes que Studio.
- Izquierda: miniaturas, selección y orden de páginas.
- Centro: documento A4 con zoom y navegación; fondo de trabajo neutro.
- Derecha: herramientas contextuales de texto, imágenes, diagramas y propiedades.
- Barra superior: abrir/importar, deshacer/rehacer, guardar/exportar.
- Prever inserción de DFD vectoriales, reordenamiento, rotación, eliminación, unión y división de páginas; preservar documento original hasta guardar una copia o confirmar cambios.
- Implementar solo capacidades respaldadas por el motor PDF real. No confundir mockups con edición funcional ni ampliar el alcance sin especificación SDD.

## 6. Componentes reutilizables

### Button

Una implementación central; variantes primary, secondary/outline, ghost, destructive e icon-only. Altura 44 px estándar, 48 px CTA, padding horizontal 16 px, separación icono/texto 8 px, radio 8 px, texto 14 px semibold. Estados default, hover, pressed, focus-visible, disabled y loading. Focus visible de 2 px con separación adecuada; loading mantiene dimensiones y evita envíos duplicados; icon-only requiere nombre accesible. Usar elementos nativos y semántica de enlace cuando corresponda. No crear botones independientes por pantalla.

### Resto de componentes

- Navbar: estructura y posición consistentes.
- Sidebar: colapsable, redimensionable y con estado persistente cuando corresponda.
- ToolCard: icono propio, título, descripción, foco visible, una acción inequívoca.
- Input/Search: etiqueta accesible, placeholder auxiliar, validación específica, botón limpiar cuando corresponda.
- Select/Dropdown: selección visible, agrupación, navegación por teclado y cierre con Escape.
- Tooltip: texto breve, atajo si existe; accesible por foco; nunca única fuente de información esencial.
- Modal: título, acción principal, cancelar, Escape, gestión y restauración de foco; confirmación para operaciones destructivas.
- Toast: confirmación breve no intrusiva; errores persistentes cuando requieren acción; regiones accesibles.
- Canvas: controles compartidos, zoom, pan, selección, estados vacíos y errores; alternativas accesibles a arrastre cuando sea viable.
- CodeEditor: numeración, resaltado, diagnóstico con ubicación y mensaje útil.
- Table: encabezados semánticos, ordenamiento si aplica, estados vacío/carga/error.
- Skeleton: preservar dimensiones y evitar saltos de layout.
- Tabs, badges, toggles, paneles, toolbar y diálogos: mismos tokens y reglas; estados semánticos con texto/icono además del color.

## 7. Responsive y accesibilidad

Home adaptable a una, dos o más columnas según espacio. Studio y PDF priorizan escritorio, pero deben permitir uso razonable en pantallas pequeñas con paneles plegables y controles accesibles; no comprimir el canvas hasta hacerlo inutilizable. Evitar scroll horizontal de página, salvo áreas de trabajo que lo requieran. Probar teclado completo, foco, zoom del navegador, contraste en ambos temas, movimiento reducido y mensajes de error. Usar HTML semántico, nombres accesibles y regiones de estado. No declarar conformidad WCAG sin evidencia.

## 8. Integración SDD y criterios de aceptación

Registrar esta especificación como fuente de verdad de identidad visual; enlazarla desde AGENTS.md y la documentación existente. Adaptar rutas a la estructura real del repositorio. Registrar ADR si corresponde. No sustituir arquitectura funcional ni reescribir módulos sin necesidad.

| ID | Criterio verificable |
|---|---|
| UI-001 | Forest Graphite es la única paleta de producto; logo y eslogan consistentes. |
| UI-002 | Toggle claro/oscuro funciona en Home, Studio y PDF y persiste tras recarga. |
| UI-003 | Home ofrece dos CTA principales con destinos correctos. |
| UI-004 | Búsqueda dinámica sin tildes y filtros combinables; estado vacío y limpiar funcionan. |
| UI-005 | Cada herramienta tiene icono semántico distinto y navegación por teclado. |
| UI-006 | Botones y componentes compartidos usan tokens y estados centralizados. |
| UI-007 | Contraste, foco, movimiento reducido y tamaños de interacción se verifican en ambos temas. |
| UI-008 | Studio conserva compilación, edición gráfica, exportación y reglas de DFD sin regresiones. |
| UI-009 | PDF conserva sus capacidades reales y no presenta operaciones simuladas como funcionales. |
| UI-010 | Capturas de Home, Studio y PDF en ambos temas, escritorio y móvil; revisión de consistencia. |
| UI-011 | Build, lint y pruebas existentes pasan; pruebas nuevas cubren cambios y preferencias. |
| UI-012 | Exportaciones académicas mantienen su configuración independiente del tema visual. |

## 9. Instrucciones para Codex

1. Auditar repositorio, rama, AGENTS.md, especificaciones, componentes y prototipo Design Lab v0.3 si está disponible. No asumir rutas ni capacidades.
2. Crear plan trazable a UI-001–UI-012; registrar desviaciones antes de implementar. Conservar decisiones aprobadas y funcionalidades existentes.
3. Incorporar este documento al SDD, centralizar tokens, fuentes, logo y componentes. Migrar Home, Studio y PDF de forma incremental.
4. Ejecutar pruebas, build, lint y comprobaciones visuales en navegador; medir contraste y probar teclado y responsive. Corregir regresiones. No inventar evidencia.
5. Actualizar README y documentación visual con capturas reales; registrar limitaciones, criterios pendientes y resultados. Mantener licencia MIT y atribuciones existentes; commits y PR bajo la identidad autorizada del usuario, sin falsificar autoría ni credenciales.
6. Entregar resumen de archivos modificados, pruebas, capturas y estado de cada criterio. No introducir nuevas paletas, logos o eslóganes sin aprobación. Si falta una decisión funcional, resolverla mediante el SDD, no reabrir la identidad visual.

## 10. Cierre

Identidad aprobada: Forest Graphite, DFD Nodes, Design with precision., IBM Plex Sans y JetBrains Mono, claro/oscuro. Las reglas funcionales de dominio permanecen subordinadas a sus especificaciones académicas. Los valores complementarios de contraste, escala y responsive son decisiones de implementación propuestas que deben validarse; la aprobación de identidad no equivale a certificación de accesibilidad ni a implementación terminada.
