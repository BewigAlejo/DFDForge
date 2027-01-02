# Edición de contenido existente

## Contrato y plan

- E1. Analizar en el trabajador local la secuencia completa de cada página solicitada. Admitir únicamente objetos independientes con estado gráfico aislado, sin operaciones desconocidas. Limitar tamaño al descomprimir. Bloquear formas, máscaras, recortes, anotaciones y fuentes ambiguas.
- E2. Sustituir el operando de texto simple con Helvetica estándar y codificación occidental, respetando el ancho anterior. Quitar una invocación de imagen o cambiar su recurso por un PNG propio, manteniendo la transformación. Preservar el resto de apariciones aunque compartan recurso.
- E3. Conservar el original. Vincular cada operación a la página lógica y ocurrencia, con deshacer, rehacer, vista de la copia y descarga. Advertir que pueden quedar datos recuperables y que el texto de un escaneo requiere OCR.
- E4. Verificar en Chrome local texto extraíble y píxeles, rotación, recursos compartidos, copia de página, negativos y carga de 60/100 MB. Documentar resultados y límites.

## Fundamento

Consultar las correcciones de ISO 32000-2 en PDF Association para gráficos <https://pdf-issues.pdfa.org/32000-2-2020/clause08.html> y texto <https://pdf-issues.pdfa.org/32000-2-2020/clause09.html>. El proyecto pdf-lib <https://github.com/Hopding/pdf-lib#limitations> carece de una API general para editar texto existente. Se limita el alcance a una gramática propia comprobable sobre objetos de bajo nivel. Revisar de nuevo al actualizar la biblioteca.

## Matriz de evidencia

- E1. El trabajador reconoce bloques completos q/Q, texto BT/ET con Tm identidad más traslación, Tf y un Tj o TJ de un elemento, o cm de escala positiva y traslación con Do de imagen. Solo flujos de instrucciones sin filtro o FlateDecode, hasta 512 KiB de instrucciones por página. Se rechazan fuentes incrustadas, tipografías distintas de Helvetica Type1 WinAnsi, máscaras y páginas con instrucciones fuera del subconjunto. Inspeccionar un PDF aquí no certifica su seguridad.
- E2 y E3. `python tests/objects.py` verifica el texto extraído, el cambio de una de dos apariciones de una imagen, eliminación, píxeles de control, deshacer y rehacer, copia rotada 90°, bloqueo de Courier y de exceso de ancho, y bytes originales intactos. El cambio sustituye las instrucciones y crea recursos locales. No limpia objetos huérfanos. Cada PNG de reemplazo admite hasta 5 MB y 12 megapíxeles, con 24 selecciones válidas por sesión.
- E4. `python tests/taller.py --large` en Chrome local sin red, inserción de DFD y verificación de última página. 60,49 y 100,82 MB tardaron 0,50 y 0,53 s hasta habilitar la copia. RSS agregada de procesos descendientes antes y pico muestreado de 785 a 1304 MB y 1243 a 1570 MB. Intervalo máximo del temporizador de 25 ms de 97 y 99 ms. Son dos documentos de prueba, sin garantía para estructuras arbitrarias ni medición de edición de objetos a esos tamaños.

## E5 a E7. Segundo incremento

- E5. Habilitar las 12 variantes latinas estándar de Helvetica, Courier y Times, con medición en la propia fuente y WinAnsi. Aceptar matrices de imagen con giros ortogonales positivos y rechazar sesgo y reflexión.
- E6. Fijar inserciones sucesivas sobre páginas existentes por identidad de página, con duplicación, deshacer y rehacer. Limitar la memoria de la sesión y conservar la revisión de cada vista.
- E7. Reemplazar texto e imagen en documentos de 60 y 100 MB. Validar contenido extraído y representación en páginas intactas, recursos compartidos y giro.

E5–E7. El segundo incremento amplía el alcance de E1. Pruebas de Helvetica, Courier y Times Bold con WinAnsi, rechazo de Symbol y reemplazo de imagen girada 90°. Se conservaron el texto extraíble, la rotación, las dimensiones y los píxeles de las 30 páginas intactas entre ambos documentos. En tests/objects_large.py, desde la selección del archivo hasta la vista del segundo reemplazo transcurrieron 1,42 s para 60.489.397 bytes y 1,59 s para 100.815.407 bytes en la PC de prueba. Después se fijaron dos textos en cada copia y se comprobó el historial. Los tiempos dependen del equipo y del contenido. Las inserciones fijadas se pueden deshacer por historial, sin selección individual posterior. El recuento de doce incluye inserciones deshechas.
