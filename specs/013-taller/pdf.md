# TL-04 · Edición local

La referencia normativa es ISO 32000-2 (https://pdfa.org/resource/iso-32000-2/). PDF.js presenta la página y transforma coordenadas visibles. pdf-lib (https://pdf-lib.js.org/) permite escribir operadores, insertar imágenes, incrustar fuentes y reorganizar páginas. Se conservan licencias y avisos del compilador local.

- P1. Trabajar sobre una copia en memoria, con historial de secuencia, giro y colocación. Comparar texto y píxeles de páginas intactas. Duplicar con contenido independiente.
- P2. Una inserción activa, sustituible por texto o imagen. Se debe poder retirar. No es redacción segura. Rechazar cifrado, firmas y formularios detectados.
- P3. Miniaturas bajo demanda, cancelar descartando resultados tardíos, medir Chrome sin red a 60 y 100 MB decimales. No garantizar fluidez a partir del peso.
- P4. No ofrecer edición directa de contenido previo sin reconstruir con seguridad el estado gráfico. Los operadores de texto dependen de matrices, espaciado y fuentes con subconjuntos. Una imagen puede reutilizarse como XObject con máscara y recorte, incluso dentro de otro formulario gráfico. Una página escaneada requiere OCR para reconocer texto. Una capa agregada puede tapar información recuperable. Los documentos firmados pierden validez con una reescritura.

Fuera de alcance verificado quedan anotaciones complejas, enlaces internos y preservación de marcadores al alterar la secuencia.
## Evidencia en Chrome local

tests/taller.py --large usa PyMuPDF, Playwright y psutil. Placas RGB sin comprimir distintas por página más encabezados vectoriales. Un ensayo consecutivo con Chrome sin red. Tiempo hasta habilitar la copia, memoria residente agregada de subprocesos muestreada cada 100 ms (puede contar memoria compartida más de una vez), intervalo máximo entre pulsos de 25 ms.

| Bytes | Páginas | Segundos | RSS inicial y máximo observado (MB) | Intervalo (ms) |
|---:|---:|---:|---:|---:|
|60490932|12|0,42|759 → 1198|219|
|100817976|20|0,38|1369 → 1903|109|

Se comprobó texto del DFD en primera hoja y píxeles de la última. La segunda carga parte de memoria ya reservada. No garantiza fluidez en otros documentos. Límite de entrada 105 MB, 60 páginas, PNG de 8 MB y 12 megapíxeles. PDF.js usa su trabajador y miniaturas diferidas. pdf-lib aún serializa en el hilo principal. Liberar cancela la sesión y descarta resultados tardíos sin interrumpir una operación síncrona. Reemplazar el PNG reinicia el historial. Al cerrar se conserva la sesión en memoria hasta liberarla o recargar.

P1 y P2 se probaron con duplicación, rotación, eliminación, deshacer, texto e imagen aislados. P4 permanece bloqueado para el contenido preexistente.
