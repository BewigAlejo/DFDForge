# TL-03f · Densidad y capacidad física

D1. Comparar ambos sentidos de A4 a 10 mm de margen, Arial a 9 pt o más, con el mismo modelo. Registrar presión de texto, área, aristas y diámetros de proceso. Las cotas del motor son condicionales a su tipografía, recuadros y puertos. Separar una cota demostrable de una búsqueda agotada.

D2. Conservar como primera elección el trazado concéntrico con nombres. Probar una alternativa explícita con referencias inequívocas y nombres completos en la misma hoja. Sin eliminar flujos, sin suprimir duplicados visuales del conteo. Aplicar una búsqueda de orden, separación angular, puertos y posición de rótulos antes de admitir una solución. Comprobar el multiconjunto de extremos, figura y texto resultante en SVG y PDF. La edición manual no debe aprobar una hoja con colisiones.

D3. Casos de regresión. Compras (28 flujos, antes SVG ampliado con cuatro copias o A4 por bandas), Mantenimiento (A4 14 flujos) y Biblioteca de 30, 40 y 50 eventos (151, 199 y 251 flujos preliminares). Mantener diagnóstico con números y selección de evento si los anillos no caben.
D4. Para vista preliminar que supera la hoja, probar SVG vectorial grande con coordenadas concéntricas reales, orden de afinidad y puertos por incidencia. Compartir símbolos entre procesos contiguos cuando reduzca copias sin colisiones. Medir contra una aparición por incidencia proceso–identidad. Probar el multiconjunto dirigido, trayectos, identificadores y rótulos de las 151/199/251 flechas. Bloquear inserción como hoja A4. Conservar alternativa de inspección por evento y diagnóstico si el trazado falla.

## Resultado de D1–D4

Chrome local sin conexión, `node benchmarks/library.mjs`, `npm run build:pdf` y `python tests/density.py`. Compras pasa de bandas o lienzo ampliado a anillos con índice en la misma hoja, 28 flujos y 4 copias. Impresión e inserción vectoriales verificadas, mínimo 9,21 pt y 10 mm (tolerancia de redondeo de página), sin palabras superpuestas. El índice es opcional.

|Eventos de Biblioteca|Flujos preliminares|Copias separadas → agrupadas|Suma de diámetros (mm)|Área mínima (mm²) preliminar / figura 0|
|--|--|--|--|--|
|30|151|89 → 51|717|36481 / 25188|
|40|199|115 → 66|958|48283 / 31275|
|50|251|145 → 84|1212|61365 / 40188|

Los tres preliminares exceden los 527/590 mm disponibles de circunferencia horizontal/vertical del motor con nombres. Las figuras 0 tampoco obtuvieron candidato aceptable, sin prueba de imposibilidad. El SVG ampliado ordena sectores por afinidad y reúne incidencias vecinas. Solo ofrece candidatos que pasan los controles geométricos del motor. Aún requiere muchas copias y espacio, sin garantía de optimalidad. No habilita imprimir ni insertar como A4.

## D5 y D6. Plan de impresión por sectores

Medir con Arial a 9 pt las referencias y todos los nombres. Evaluar el área y la capacidad de columnas de ambas orientaciones con un círculo reservado de 150 mm y filas de 4,85 mm. Es una restricción de la plantilla. Separar la vista integral del cuaderno multipágina. Agrupar eventos por rama declarada y probar sectores en anillos con índice local. Reducir el sector si falla. Exigir correspondencia exacta entre flujos originales e índice, sin cortar conexiones entre procesos. Imprimir una hoja de evento únicamente cuando el sector no admita dos eventos. Verificar el PDF vectorial en Chrome para las tres escalas.

D5 y D6. La plantilla probada admite 78 filas horizontales u 84 verticales frente a 194, 259 y 325 referencias de nodos y flujos. No se demuestra imposibilidad fuera de esa plantilla. En tests/sectors.py, Chrome produjo 13, 17 y 21 sectores con 6, 7 y 9 páginas de índice respectivamente. Los archivos conservan 151, 199 y 251 identificadores de flujo, texto mínimo de 9,21 pt y margen de palabras de 10,96 mm. Las hojas con varios eventos se trazan en anillos con referencias locales. Se usan posiciones automáticas para cada sector, independientes de los ajustes del lienzo integral.
