# DE-2 · Primer corte editable

## Fundamentos revisados

- Page-Jones, extracto en español, pp. 68–70 y 76 del archivo. Se distinguen módulos por la dirección de información y clústeres por encapsulación de una abstracción compartida.
- Apunte UNICEN, cap. IV, pp. 68–72, 74–76 y 89. Jerarquía de invocación, cuplas de datos, control y modificación, selección y repetición, identificación del centro de transformación y cohesión informacional.
- Diseño e Integración, Diseño General, p. 1, y Fase de Diseño e Integración I, p. 1. Las decisiones sobre datos, procesos y unidades de diseño preceden al detalle. Criterios de Diseño, Cohesión y adicionales, p. 1. Revisar qué une las funciones de un módulo. Ejercicios de diseño modular, pp. 8 y 10. Justificar el agrupamiento.
- La representación de módulos contiguos con banda común y cuplas junto a las invocaciones se contrastó con dos vistas privadas de tarea. No se atribuye una notación denominada Belón. El material de análisis y el de diseño consultados identifican a Belloni. Yourdon, Análisis estructurado moderno, cap. 22, pp. 454 y 464–465, consultado visualmente en el escaneo. Distingue el modelo de programa y el de tareas, presenta una coordinación ejecutiva y recomienda revisar cohesión y acoplamiento.

## Decisiones y pruebas previstas

1. DE-21. Partir de una explosión equilibrada. Conservar la jerarquía declarada completa. Si falta, ofrecer candidatos editables por paso sin deducir invocaciones de flechas. Una transformación o despacho explícito permite proponer coordinación, sujeta a confirmación. Detectar conflicto entre propuestas y llamadas parciales, raíces múltiples y ciclos.
2. DE-22. Trazar las cuplas hacia el receptor según el recorrido por el árbol de llamadas. Una declaración call es dato explícito del emisor al receptor. Los enlaces adicionales se proponen por ID. Permitir cambiar tipo y dirección, revisar si un parámetro viaja innecesariamente y exigir motivo para las decisiones de diseño. Separar fronteras externas.
3. DE-23. Dibujar módulos, invocaciones, cuplas con círculo hueco o lleno, modificación bidireccional y clústeres declarados entre hermanos. Evitar presentar proximidad visual como prueba de cohesión. La secuencia temporal no se infiere.
4. DE-24. Editar y guardar decisiones por explosión, invalidar ante cambio de fuente, bloquear salida con errores o diferencias pendientes. Exportar SVG y evidencia. Verificar con el informe de reposición y una explosión sin jerarquía completa en Chrome sin conexión.

## Evidencia DE-21 a DE-24

tests/first-cut.test.mjs cubre selección, ausencia de inferencias sin decisión, ciclos, fronteras, retorno, modificación, control y unión explícita de interfaces. tests/structure_browser.py abre el HTML autónomo en Chrome sin conexión, verifica tres módulos y tres cuplas en el informe, SVG, impresión vectorial horizontal en una hoja, segundo caso de selección y recuperación por archivo de proyecto.

Se admite un árbol con un invocador por módulo, hasta 60 pasos por explosión. Los clústeres son manuales entre hermanos. La edición de llamadas explícitas requiere cambiar la fuente. No se deducen iteraciones, reutilización entre tareas, control ni equivalencia de cuplas por similitud textual. La detección de interfaces superfluas y la cohesión siguen requiriendo evaluación humana. La calificación revisado registra una decisión local del proyecto.

## DE-25 a DE-27. Segundo corte

1. Comprobar una transformación de cinco responsabilidades en tres niveles. Mantener los enlaces internos, la frontera y el camino de cada dato.
2. Admitir una condición de repetición declarada por invocación y una referencia a implementación reutilizada. Son notas de diseño del editor, sin imponer simbología ni secuencia de ejecución. Conservar el árbol de invocaciones. Avisar ante dependencia de control y bloquear interfaces incompatibles si dos hojas comparten implementación.
3. Incluir las notas en SVG, impresión y proyecto. Probar modificación y control simultáneos, recuperación y evidencia JSON.

DE-25 a DE-27. El caso reposición conserva cuatro enlaces internos y cuatro de frontera. Se verificaron tres niveles, incompatibilidad de contratos, cuplas de control y modificación en first-cut.test.mjs. En Chrome se verificaron la edición de notas, cinco módulos y exportaciones SVG y JSON. La reutilización se expresa como identificación de implementación en distintas hojas. Las invocaciones permanecen independientes.
