# F8 · Diseño asistido 0.3

Extensión aditiva de la [gramática](../002-dsl/grammar.md). Se conserva el espacio de IDs y cada declaración tiene procedencia de línea. Las decisiones son propuestas del analista.

    statement += "transform" ID event input center output Q
      | "dispatch" ID event selector Q Q
      | "branch" ID dispatch destination Q
      | "call" ID caller callee term Q ;

event, input, center, output, selector, dispatch, destination, caller, callee y term son referencias ID. Q expresa motivo en transform y call. En dispatch las cadenas son criterio y motivo. En branch es la condición de la rama.

- DES-01 / DFD-10. Dada una transformación explícita en un detalle equilibrado, al resolver tres pasos distintos del mismo evento exigir enlaces dirigidos de entrada a centro y de centro a salida. Marcar el hueco en el paso afectado. Sin declaración no sugerir centro.
- DES-02 / DFD-11. Dado un selector, exigir dos o más ramas con condiciones distintas y enlace directo a cada destino del mismo evento. Revisar manualmente exclusividad y exhaustividad.
- DES-03 / DFD-12–14. Dada llamada explícita entre módulos distintos, resolver término y motivo, listar destinos distintos por emisor, exponer módulos sin llamadas. Sin llamadas declaradas no inferirlas de flujos. Revisar cohesión y acoplamiento mediante preguntas, sin calificación automática.
- DES-04. Si una frontera no balancea, conservar diagnósticos y borrador, indicar blocked en el informe de diseño y devolver código CLI 1. Sin errores sólo indicar review. Las referencias inválidas impiden construir IR.

ADR10. Este perfil admite patrones directos como evidencia local. Una propuesta indirecta necesita revisión y futura extensión. Las llamadas pertenecen a otra capa y no se deducen de las flechas. El término se verifica contra el diccionario, sin interpretar tipos de implementación ni afirmar correspondencia automática con un flujo.

## Incremento DES-05 · Evidencia auditable

Conservar, por decisión explícita, ID y línea, pasos con líneas, eventos, enlaces directos con línea y términos, y dependencias de módulos y llamadas. Un despacho lista sus ramas. Una llamada identifica ambos módulos y la definición del término. Mantener las líneas del archivo como evidencia de procedencia, sin asignarles significado funcional. Si falta un enlace de transformación, no suplirlo con otro. Unir diagnóstico a la evidencia mediante línea o evento padre. Si se borra una declaración, no generar su decisión. Permitir consulta en CLI, JSON y tabla evidence.

### DOM-01 · Recorrido de calidad del agua

Un aviso externo registra una lectura y genera confirmación. Un cierre temporal usa el historial y un dato auxiliar del laboratorio. Este dato externo no dispara el cierre. El detalle transforma lecturas y parámetros en un informe. Al alterar un término o duplicar una salida deben mostrarse las diferencias de frontera. Al retirar una lectura global del depósito debe existir aviso de acceso parcial. Señales, depósitos externos y equivalencia por composición quedan sujetos a revisión.
