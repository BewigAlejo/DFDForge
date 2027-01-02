# Insertar un DFD en un informe

La edición PDF es un archivo independiente. Abrí **DFDForge-PDF.html** en Chrome de escritorio. La aplicación y los documentos se procesan localmente. Usá documentos propios de confianza y conservá siempre la fuente .dfd y el PDF original.

1. Elegí el ejemplo Compras y el evento Registrar recepción. También podés abrir un .dfd y analizarlo. La opción **Insertar en PDF** requiere una vista A4 con nombres que haya pasado la validación. Si el botón está desactivado, comprobá errores, analizá los cambios o elegí un nivel imprimible.
2. Seleccioná **Insertar en PDF** y cargá tu documento. Elegí la página original por miniatura o número. La numeración comienza en 1.
3. Elegí insertar sobre la página o agregar una hoja A4 antes o después. Sobre una página existente el fondo blanco del diagrama puede cubrir contenido. **Ver original** permite comparar. Si falta espacio, agregá una hoja.
4. Ajustá X e Y en milímetros desde la esquina superior izquierda visible. El ancho conserva la proporción. El giro es horario alrededor del centro. Arrastrá el diagrama o pulsá para centrarlo. **Ajustar** restablece la escala y el giro.
5. **Mover** cambia el orden de la página original seleccionada. Las miniaturas mantienen sus números de origen. El indicador de salida muestra la posición final. **Deshacer** y **Rehacer** permiten revisar cambios durante la sesión.
6. Revisá los márgenes, los textos y el tamaño. El programa avisa si el texto queda por debajo de 9 pt o si podría cubrir texto. Si el DFD sale del área visible, bloquea la descarga hasta corregirlo. **Descargar copia** guarda un PDF nuevo con el diagrama vectorial. No elijas el archivo original como destino.

## Límites de esta edición

- Un diagrama por operación. Al cerrar la ventana se descarta la sesión de montaje. La fuente del DFD permanece en el editor.
- Hasta 105 MB y 60 páginas de entrada. Usá PDF simples con unidades estándar. No se admiten cifrado, firmas, formularios ni contenido activo. El control inicial detecta estructuras frecuentes y no sustituye una inspección de seguridad.
- La comprobación de solapamiento considera texto extraíble y puede dar falsos positivos. Para imágenes y gráficos revisá visualmente la copia. El fondo blanco cubre contenido sin borrarlo. No sirve para ocultar datos confidenciales.
- El DFD usa Helvetica estándar con caracteres occidentales. Texto no compatible puede impedir la exportación. El documento se vuelve a serializar. No se garantiza conservación de funciones avanzadas, etiquetas de accesibilidad, capas, vínculos internos tras reordenar o conformidad PDF/A.
- La previsualización depende de los recursos disponibles en el navegador. La carga de documentos complejos puede demorar o fallar. Probado en Chrome de escritorio con tamaños móviles emulados. Verificá la impresión antes de entregar.

## Taller de páginas

En **Páginas y contenido** se puede duplicar, quitar o girar la hoja elegida. Para trabajar solo con páginas elegí **Sin inserción**. Con A4 antes o después esa opción agrega una hoja vacía. Una copia de página conserva el contenido de la página de origen, sin incluir la inserción provisional. La miniatura identifica la página original. La vista grande muestra el resultado.

El contenido nuevo puede ser el DFD, una línea de texto occidental o una imagen PNG local. Se ajusta con los mismos controles de posición, tamaño y giro. Elegir otra inserción reemplaza la anterior. Para agregar más contenido exportá una copia y abrila como nuevo documento. El texto y las imágenes que ya estaban en el PDF no se pueden modificar. Cerrar el panel conserva el trabajo en memoria. **Liberar PDF** descarta la sesión y cancela los resultados pendientes.

[Ensayos y límites de memoria](../specs/013-taller/pdf.md)
