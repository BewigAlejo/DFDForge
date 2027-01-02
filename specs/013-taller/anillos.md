# TL-03d · Anillos concéntricos

Corrección de distribución para preliminar y proyecciones de varios procesos con almacenes y terminadores. No cambiar el caso de evento único o contexto. Los centros de los símbolos se sitúan sobre circunferencias de centro común. El radio de almacenes debe ser menor al de procesos y este menor al de terminadores. El contorno de cada almacén queda dentro del círculo de procesos. Los círculos son guías geométricas y no añaden trazos semánticos.

1. Probar primero una aparición por identidad, agrupar incidencias vecinas y limitar las copias a soluciones de menor coste encontradas. Mantener diagonal, puertos distintos y flujos dirigidos.
2. Rechazar cruces, paso por otros símbolos, colisiones de texto y recortes. Medir en mm. Conservar 9 pt y margen A4 de 10 mm. Identificar por separado cualquier distribución alternativa por capacidad.
3. Verificar geometría y PDF reales en Mantenimiento y Compras, contrastar Biblioteca, eventos y contexto. Preservar colores y el motor de exportación compartido.
## TL-03e · Preferencias y edición manual

Separar colores configurables para terminador a proceso, respuesta al terminador, lectura desde almacén y escritura hacia almacén. Preajustes negro y original. Conservar ramas. Verificar recarga, SVG y PDF.

Permitir arrastrar símbolos de vistas con nombres por aparición y por vista, redibujar flechas y etiquetas, sin editar la fuente. Conservar historial deshacer y rehacer, restablecer geometría automática y recuperar posiciones tras abrir proyecto. Distinguir zoom de arrastre con umbral y coordenadas SVG. Advertir y bloquear la exportación si se incumple A4, sin ocultar los flujos en la previsualización.

## Resultados y alcance

El motor explora órdenes de proceso por afinidad y sectores de incidencia, empieza sin copias y ordena las alternativas por cantidad de símbolos. La búsqueda es acotada y no prueba optimalidad. Se rechazan conflictos de geometría antes de elegir rótulos. El taller usa el mismo trazado para SVG y copia PDF cuando cabe. Los arcos se validan por envolventes antes de sustituir un segmento. Para un modelo grande se admite SVG ampliado, con bloqueo de A4 y selección explícita de la alternativa de impresión. Las vistas que no encuentran solución muestran la alternativa por bandas o el diagnóstico de capacidad.

| Preliminar | Radios en mm, interior a exterior | Flujos | Copias | Resultado |
|---|---|---:|---:|---|
| Mantenimiento | 21 / 60 / 110 | 14 | 0 | A4 apaisado, 9,21 pt |
| Compras | 75 / 186 / 336 | 28 | 4 | SVG 831 × 570 mm, fuera de A4. La impresión alternativa usa bandas |
| Biblioteca | sin solución A4 | 151 | sin evaluar | Se mantiene el diagnóstico |

tests/concentric.py comprueba radios y recorridos de ambos SVG, cantidad de flujos, recoloración, arrastre, historial, recuperación por archivo de proyecto tras recargar y PDF vectorial. tests/pdf_matrix.py usa la opción de impresión alternativa para verificar las 63 hojas imprimibles. Las posiciones son locales por vista e identidad de aparición. Al cambiar la geometría, el arrastre recalcula enlaces rectos y curvas compatibles. La edición y la paleta se limitan a dibujos con nombres. El modo de arrastre se activa expresamente y no permite sacar símbolos de la hoja.
