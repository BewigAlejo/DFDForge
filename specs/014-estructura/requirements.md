# TL-06 · De explosión a estructura de programa

## Base y límites

Modelos de Diseño Estructurado, pp. 14–16, distingue análisis de transformación y transacción. La lámina de estructura muestra jerarquía de control con raíz, módulo predefinido, conexión, datos, alternativa y repetición. La posición no codifica cronología. La bibliografía remite a Yourdon, Análisis estructurado moderno. Criterios de Calidad, pp. 3–12, distingue interfaces de datos, estampado y control. El resumen de estudio sobre Page-Jones, pp. 2–12, aporta una referencia secundaria para acoplamiento y cohesión. No se verificó una convención específica atribuible a «Belón». La referencia de análisis firmada Belloni sobre Figura 0 no demuestra esa autoría. No asignar glifos, reglas o certificaciones sin evidencia.

## Contrato propuesto

Entrada: IR validada, evento con explosión equilibrada, pasos con ID, enlaces y términos, [decisiones explícitas](../007-design/requirements.md) y correspondencias revisadas por quien diseña. Salida: candidato con raíz, módulos con responsabilidad y procedencia, llamadas dirigidas, parámetros de entrada y retorno tipados por término, canal dato o control declarado, condiciones, repeticiones, referencias a pasos y diagnóstico por ID. Cada decisión incluye motivo y estado. Conservar IR y DD sin mutación. El mismo modelo debe producir la misma salida.

| Criterio | Propuesta y prueba |
|---|---|
| E1 | Rechazar frontera desbalanceada y referencias perdidas. Conservar los ID de los flujos de entrada y salida aunque tengan nombres iguales. |
| E2 | Para transformación identificar entrada, núcleo y salida con enlaces verificables. Ejemplo propio de abastecimiento: leer saldos, calcular faltantes y armar informe. Pedir confirmación del centro. |
| E3 | Para transacción proponer selector y caminos alternativos. Ejemplo de taller: clasificar solicitud y derivar a alta o cierre. Exigir dos destinos, condiciones distintas y revisión humana de exhaustividad. |
| E4 | La llamada nace de una decisión explícita. Un flujo de vuelta puede corresponder a un retorno de datos, nunca implica por sí solo una llamada inversa. Probar llamadas múltiples, módulos huérfanos, ciclos, única raíz y alcanzabilidad. |
| E5 | Diferenciar un dato de negocio de una bandera de control declarada. Marcar como preguntas de revisión registros con campos innecesarios, conocimiento de lógica ajena y responsabilidades dispares. No calificar cohesión funcional por contar conexiones. |
| E6 | Presentar candidato y trazas por módulo antes de exportar. Separar pendientes de errores. Validar símbolos, control, alternativas, repetición y orientación con evidencia primaria antes de habilitar salida académica. |

## Plan y estado

1. Reutilizar el analizador de transform, dispatch, branch, module y call. Ya admite decisiones declaradas y revisión de diseño. Ver examples/design.dfd.
2. Incorporar borrador revisable de interfaces y retornos. Conservar varias propuestas y su procedencia. No generar módulos de implementación directamente desde terminadores o depósitos.
3. Contrastar la notación específica, validar los seis criterios con positivos y negativos y revisar la salida vectorial.

Esta especificación no declara implementado el generador completo. El alcance termina antes de la web pública.
## Primer incremento E1–E4

Solo producir un árbol de revisión para una explosión con una responsabilidad por paso, llamadas declaradas, raíz única y cobertura de todos los pasos. Comprobar ciclos, padres múltiples, llamadas externas y diagnósticos antes de mostrarlo. Trazar cada arista con ID y término, sin presumir retorno ni canal de control. Mostrar transformaciones y despachos declarados como evidencia separada. Probar un informe de abastecimiento original, desconexión, ciclo, falta de módulo y pérdida de balance. Es una vista de trabajo, sin simbología académica atribuida.

### Resultado

examples/informe.dfd declara tres módulos, dos llamadas y transformación. tests/structure-draft.test.mjs verifica el término de entrada de la llamada, el centro y la inmutabilidad. Rechaza ciclos, desconexión, responsabilidades incompletas y pérdida de balance. tests/niveles.py abre el ejemplo desde el taller y verifica los tres módulos. Pendientes E5, E6 y semántica completa de retorno y control.
