# Guía técnica de DFDForge

[Volver a la presentación](../README.md)

## Inicio rápido

Descargá el repositorio y abrí [workbench.html](../workbench.html) en Chrome de escritorio. El editor básico no requiere instalación.

1. En Compras, elegí **Registrar recepción** y seguí los datos del remito, el pedido y las existencias.
2. Editá la fuente, usá **Analizar** (Ctrl+Enter) y revisá la matriz de sucesos, los diccionarios y las vistas.
3. Guardá el archivo editable .dfd con Ctrl+S antes de cerrar. Usá **Abrir** para recuperarlo.
4. Elegí **A4 / Nombres** para imprimir una vista o **PDF de eventos** para obtener una hoja por evento. Usá la orientación indicada, escala del 100 % y sin márgenes adicionales.

La [guía de inicio](../docs/inicio.md) explica la navegación y las convenciones de nombres.

## Ejemplos

### Compras · Recepción de mercadería

El encargado entrega el remito. El proceso consulta el pedido y las existencias, actualiza ambos almacenes y devuelve una constancia de recepción.

![DFD del evento P2.4 con seis flujos entre el encargado, Registrar recepción y los almacenes Pedidos y Existencias](../docs/images/compras-recepcion.png)

### Mantenimiento · De la avería al informe de fallas

El solicitante informa una avería y el técnico registra la reparación. Para generar el informe, el sistema consulta las órdenes y el historial de intervenciones. La diagonal identifica una segunda representación del mismo almacén de órdenes.

![DFD preliminar con tres procesos y catorce flujos para registrar averías, cerrar órdenes y generar informes de fallas](../docs/images/mantenimiento-preliminar.png)

### Resultados de las pruebas

| Sistema | Eventos | Flujos del preliminar | Vistas A4 verificadas |
| --- | ---: | ---: | ---: |
| [Mantenimiento](../examples/mantenimiento.dfd) | 3 | 14 | 9 de 9 |
| [Compras](../examples/compras.dfd) | 6 | 28 | 14 de 14 |
| [Biblioteca](../examples/biblioteca.dfd) | 30 | 151 | 40 de 42 |

Los ejemplos son originales y usan operaciones de negocio sin registros personales. Las 63 vistas aprobadas conservaron los flujos y superaron las pruebas de impresión. El preliminar y la Figura 0 de Biblioteca exceden el espacio disponible en los trazados ensayados. La aplicación muestra el diagnóstico y permite imprimir los seis grupos por separado. Ese documento no sustituye al preliminar.

## Motor y editor PDF

El motor interpreta un lenguaje de descripción de modelos, construye las vistas de contexto, evento, preliminar, Figura 0 y explosiones, y comprueba las entradas y salidas. Las sugerencias lingüísticas requieren revisión humana. Los diagramas de estructura usan responsabilidades declaradas. Se puede exportar JSON, SVG y una representación aproximada en Mermaid.

La edición PDF permite colocar un DFD validado en una página específica, moverlo, ajustar tamaño y giro, agregar una hoja A4, reordenar páginas, deshacer cambios y descargar una copia. Los documentos se procesan localmente. Se admite un diagrama por operación y archivos simples de hasta 105 MB y 60 páginas. No se admiten formularios, firmas ni cifrado. Revisá la [guía del editor PDF](../docs/pdf.md).

## Instalación para desarrollo y pruebas

Usá Node.js 24.19 o compatible, npm y Python 3.10 o posterior en un entorno virtual. Ejecutá desde la raíz del repositorio.

```sh
npm ci --ignore-scripts --omit=optional
npm run build:pdf
node apps/cli.mjs examples/compras.dfd
node apps/cli.mjs examples/compras.dfd --mermaid event/recibir
node --test tests/*.test.mjs
python -m pip install "jsonschema>=4.18,<5" playwright "PyMuPDF>=1.24,<2"
python -m playwright install chromium
python tests/check.py
python tests/browser.py
python tests/ring_preview.py
python tests/business_browser.py
node benchmarks/library.mjs
python tests/library_scale.py
python tests/pdf_editor.py
python tests/pdf_matrix.py
git diff --check
```

Abrí `out/DFDForge-PDF.html` para usar la edición PDF. Para reconstruir solo el editor básico ejecutá `node apps/build.mjs`. La variable CHROMIUM permite elegir un navegador instalado. La prueba de escala genera modelos editables de 40 y 50 eventos en `out/business`. Sus contextos caben en A4 vertical. Sus preliminares y Figuras 0 siguen pendientes.

## Desarrollo guiado por especificaciones (SDD)

Cada cambio parte de requisitos, criterios medibles y casos negativos. Las decisiones, tareas y pruebas mantienen la trazabilidad entre el modelo y el resultado.

- [Arquitectura](../docs/architecture.md), [decisiones](../docs/adr/README.md) y [gramática](../specs/002-dsl/grammar.md).
- [Criterios de impresión A4](../specs/009-a4/requirements.md) y [evidencia por vista](../specs/010-business/evidence.md).
- [Requisitos del editor PDF](../specs/011-pdf-editor/requirements.md) y [pruebas de inserción](../specs/011-pdf-editor/evidence.md).

## Límites y próximos pasos

La búsqueda de trazados es acotada. No garantiza cero cruces en grafos arbitrarios ni certificación académica. Quedan pendientes los diagramas generales densos, más pruebas con documentos complejos e impresión física. El taller permite probar [colores por rama funcional](../specs/012-functional-branches/requirements.md). Se propone una [arquitectura web con procesamiento local](../docs/adr/web-local-first.md).

## Licencia

Copyright 2026 Alejo Bewig. El código propio de DFDForge se distribuye bajo la [licencia MIT](../LICENSE). Las dependencias conservan sus condiciones y avisos originales, entre ellas PDF.js (Apache-2.0) y pdf-lib (MIT). Las herramientas de verificación se instalan por separado.

## Taller local en desarrollo

Con las dependencias instaladas, ejecutá `npm run build:pdf` y abrí `out/DFDForge-PDF.html` con doble clic. El archivo incluye los recursos para trabajar sin red. Elegí **Aprender → Abrir odontología** para explorar una reserva de turno. En **Crear DFD**, **Exportar DFD** guarda el SVG e **Insertar en PDF** lleva la vista A4 apta a **Editar PDF**. Guardá también la fuente editable.

[Alcance y comprobaciones del taller](../specs/013-taller/requirements.md)

### Revisión por nivel

Usá **Crear un evento paso a paso** para iniciar un modelo o abrí un ejemplo. En **Ramas y revisión por nivel** elegí un color por propósito o activá el relleno monocromo. Editá la fuente y pulsá **Analizar**. El dibujo muestra el resultado propuesto. Compará cada nivel antes de aceptar. Un rechazo deja una divergencia y bloquea la exportación de diagramas. **Guardar proyecto** conserva la fuente, los colores y las decisiones en un archivo local. **Abrir proyecto** recupera el trabajo. La fuente .dfd sola no guarda las decisiones.

Consultá los [criterios de revisión](../specs/013-taller/niveles.md) y la [especificación de estructura](../specs/014-estructura/requirements.md). Para probar las rutas nuevas en Chrome ejecutá `python tests/taller.py` y `python tests/niveles.py`. El ensayo opcional `python tests/taller.py --large` requiere psutil y espacio para generar archivos de prueba.

### Distribución y edición del dibujo

En el taller, abrí **Colores de flujos y posición de símbolos**. Elegí colores para las cuatro direcciones de intercambio o usá **Todo negro**. El color de rama se conserva aparte. Activá **Mover símbolos** para arrastrar en la vista con nombres. Corregí los conflictos antes de exportar. **Automático** restablece la distribución de esa vista. Guardá el proyecto para conservar las posiciones.

El preliminar de Mantenimiento cabe en A4 con tres anillos concéntricos. Compras usa un SVG ampliado. Para obtener una hoja impresa de Compras, activá **Usar alternativa A4 si los anillos no caben**. Esa opción admite bandas. Consultá la [evidencia geométrica](../specs/013-taller/anillos.md).

### Diagrama de estructura desde una explosión

En el taller, abrí **Ramas y revisión por nivel → Estructura de programa**. Probá **Abrir ejemplo de informe** para ver un árbol con llamadas declaradas o **Probar selección de devoluciones** para generar un primer corte. Revisá invocadores, cuplas y clústeres antes de confirmar con un motivo. El primer corte diferencia las propuestas de las decisiones de la fuente. Podés exportar SVG, imprimir en PDF y guardar la revisión en el proyecto. Consultá los [criterios y límites del generador](../specs/014-estructura/primer-corte.md).

## Impresión y navegación de modelos densos

En el preliminar de Compras, activar **Anillos A4 con referencias en la hoja**. La tabla lateral identifica los 28 flujos sin quitar sus nombres del PDF. En Biblioteca, **Explorar anillos en SVG ampliado** permite elegir un proceso y recorrer el modelo a escala. Los casos de 30, 40 y 50 eventos siguen fuera de A4. Consultar las [mediciones](../specs/013-taller/densidad.md).

## Cambiar texto e imágenes de una página

Abrí **Editar PDF**, cargá un archivo local y elegí la página. En **Editar contenido existente** seleccioná la aparición por número. Escribí un texto que respete el ancho original o elegí un PNG para el mismo marco. Pulsá **Reemplazar** o **Quitar**, compará la copia con el original y descargala. Podés restaurar un objeto o deshacer cambios.

Solo se habilitan páginas con bloques simples compatibles de Helvetica, Times o Courier estándar con codificación WinAnsi e imágenes directas sin máscaras. En los escaneos, obtener texto requiere OCR externo. Los objetos retirados pueden seguir presentes en los datos del PDF. No usar para ocultar información confidencial. Consultá [alcance y pruebas](../specs/011-pdf-editor/objetos.md).

### Reposición en tres niveles

Abrí `examples/reposicion.dfd` y elegí la explosión de Generar informe de faltantes. En estructura, revisá las cinco responsabilidades y las interfaces. En cada invocación podés registrar cuándo repetirla y en las hojas podés indicar una implementación común. La comprobación compara términos, tipos y sentidos. La equivalencia de responsabilidades requiere revisión humana.

### Cuaderno A4 de Biblioteca

Al abrir el preliminar de Biblioteca, elegí **Cuaderno A4 por sectores**. El índice identifica el sector, el número de flecha cuando hay referencias, la rama, el flujo y sus extremos. Los sectores usan disposición automática y la paleta elegida. Este documento multipágina complementa el SVG completo. Si hay enlaces directos entre procesos, se bloquea la partición para evitar cortar relaciones.

En una página existente usá **Fijar en esta página** antes de añadir el siguiente elemento. Se pueden fijar hasta doce inserciones por sesión. Cada una conserva sus coordenadas y la página a la que pertenece. Revisá posibles superposiciones en la copia. Probá los reemplazos grandes con `python tests/objects_large.py`.

## Identidad visual

El [sistema de diseño v1.0](../specs/015-interfaz/DFDForge-Design-System-v1.0.md) fija la identidad Forest Graphite. El [plan y la auditoría](../specs/015-interfaz/plan.md) separan las decisiones aprobadas del estado de implementación.

### Probar la aplicación local

Con las dependencias instaladas mediante `npm ci --ignore-scripts --omit=optional`, ejecutá `npm run build:forest` y abrí `out/DFDForge-Forest.html` con doble clic. El archivo conserva el compilador y el editor PDF. El logo permite volver al inicio. El buscador contempla categorías, alias y acentos. Probá «jerarquía» o «rotar». El tema se comparte entre Inicio, Guía, Studio y PDF. En Studio abrí Proyecto para cargar ejemplos o guardar el trabajo. Código alterna el editor. Ajustá el ancho con el separador o sus flechas de teclado. En Dibujo podés personalizar el diagrama. En Formatos podés activar el color de salida para ese proyecto. Por defecto se exporta en blanco y negro. Exportar DFD genera el SVG y la opción de insertar transfiere el diagrama al editor PDF.

En pantallas pequeñas usá Páginas, Hoja y Edición para cambiar de panel en PDF. Trabajá sobre una copia y verificá las páginas antes de compartirlas. La [guía para IA](DFDForge-AI-Guide.md) se descarga desde Guía → Ejemplos → Usar DFDForge con IA. Revisá el modelo con los responsables del sistema antes de exportarlo.

Las fuentes latinas IBM Plex Sans y JetBrains Mono se incluyen localmente mediante Fontsource 6.0.3, con sus avisos SIL OFL 1.1 integrados en el archivo generado. El enlace a GitHub requiere conexión solo si se decide abrirlo. Para validar la portada en Chrome local ejecutá `python tests/forest.py`. El archivo estable sigue disponible como `out/DFDForge-PDF.html`.

### Studio en vivo

En escritorio, el panel izquierdo ocupa inicialmente el 29 % del espacio de trabajo. Usá el separador o sus flechas para ajustarlo. Los ejemplos están debajo del código. En móvil, alterná Código y Diagrama y buscá los ejemplos en Proyecto. **En vivo** analiza los cambios tras una pausa de 750 ms. Para un modelo pesado, desactivá esa opción y usá Analizar. Revisá las diferencias entre niveles antes de aceptar cambios.

Acercá el dibujo con + y arrastrá el lienzo para recorrerlo. Con foco en el lienzo podés usar las flechas, +, − e Inicio. **Ajustar** centra la vista y **Pantalla** la amplía en navegadores compatibles. Activá **Mover símbolos** para modificar posiciones en un diagrama compatible. Dibujo permite deshacer movimientos o restablecer la disposición automática. Editá las relaciones en el código. La cuadrícula es una ayuda de pantalla y no se imprime.

En PDF, los botones Páginas y Edición permiten plegar cada lateral en escritorio. Seleccioná el porcentaje para recuperar el zoom del 100 %. El zoom de pantalla no cambia las dimensiones de la copia.

### Lienzo y estilos

Arrastrá el fondo para explorar el espacio en cualquier dirección. La rueda amplía alrededor del puntero y dos dedos permiten acercar o alejar. Con el foco en el lienzo, mantené Espacio al arrastrar para navegar incluso sobre un símbolo. **Ajustar** recupera todo el contenido. La cuadrícula y la cámara no se imprimen.

En una vista editable, activá **Mover símbolos** para cambiar la distribución. Podés salir de los límites del papel. Si la posición no es imprimible, guardá el proyecto antes de volver a **Dibujo → Automático** o recolocá los elementos hasta resolver los avisos.

Seleccioná un elemento o su rótulo para abrir el inspector. Con el foco en el lienzo, Enter recorre elementos y Escape cierra el inspector. Las entidades y procesos admiten relleno. Los almacenes conservan sus dos líneas abiertas. El estilo se comparte entre las copias del mismo identificador en esa vista. Para obtener el SVG en color activá la opción en Formatos. Revisá la tipografía antes de imprimir.

En escritorio arrastrá el encabezado Código hacia el lado deseado o usá las flechas sobre ese encabezado. También podés acoplar desde Proyecto. El botón Código libera el ancho del lienzo y permite recuperar el editor. Guardá el proyecto JSON para recuperar posiciones y estilos, ya que el archivo .dfd contiene el modelo.

En Studio el lienzo se extiende por debajo de los paneles. Código oculta o restaura el editor sin cambiar las dimensiones del mundo. Ajustar centra el dibujo en la zona despejada. Datos y salida reúne la información de impresión y la tabla de flujos. Al abrir un menú se cierran los demás.
