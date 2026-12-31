# Modelo lógico · revisión 0.1

## Recorrido del observatorio

El sistema registra observaciones y prepara un resumen diario. [Datos](../../examples/observatory.json). Las ternas representan origen, destino y término. En esta muestra el ID de evento identifica también su único proceso. Las expresiones de términos son abreviaturas didácticas.

Evento | Tipo | Iniciador | Estímulo | Apoyo | Respuesta | Persistencia
---|---|---|---|---|---|---
submit | externo | observer | incoming | — | interna | save → archive
close | temporal | reloj lógico 20 UTC | — | read ← archive | report → curator | lectura

Contexto: observer → Sky log (sighting), Sky log → curator (digest). El reloj es una condición. En el preliminar, Record sighting escribe en Sightings y Prepare digest lee de él. Una lectura en el cierre no inicia el evento. La cobertura global del depósito se comprueba recién al unir ambas filas.

Abstracción candidata: agrupar los dos procesos como Manage observations por compartir el ciclo de una observación. El depósito queda interno a ese grupo. Alternativa: mantener separados registro y comunicación para mostrar sus diferentes responsables. El analista decide.

Explosión de close: Collect sightings lee archive y pasa un lote interno a Compose digest, que entrega report. Interfaz esperada {(in,archive,sighting) × 1, (out,curator,digest) × 1}. El lote interno se excluye. Si se duplica report sobra una salida aunque los nombres coincidan. Si se omite, falta una. Para comparar contexto se excluyen depósitos internos al sistema.

## Contratos propuestos

- Project(version, purpose, nodes, flows, events, terms, views, decisions). IDs únicos estables por espacio, etiquetas editables. Node(id, kind, label) con kind external, process o store. Flow(id, source, target, term, role) dirigido y con al menos un extremo proceso en este perfil.
- Event(id, kind, trigger?, schedule?, mainProcess, flowIds). Un evento externo requiere estímulo entrante de entidad. Uno temporal requiere condición y admite entradas de apoyo. Pendiente el tratamiento de señales de control.
- Term(id, expression) admite átomo, referencia, secuencia, opción, alternativa y repetición con mínimo y máximo coherentes. Separar clave de cardinalidad. Revisar recursión y equivalencias antes de normalizar.
- View(id, kind, parentProcess?, members, originMap). Los aliases visuales refieren al mismo nodo. La pertenencia jerárquica es acíclica. Los flujos de datos pueden formar ciclos. Para balance comparar las aristas que cortan la frontera, invertir perspectiva al entrar, conservar cada ocurrencia y exponer faltantes y excedentes. Si cambia la composición exigir mapeo revisado.
- Diagnostic(code, severity, subject, relatedIds, span?, messageKey, args). Orden estable por ubicación y código. Error para referencia rota, aviso para depósito de uso parcial, revisión para juicio pendiente. Mantener disponible el borrador inválido.
- Decision(id, sources, alternatives, choice, rationale, revision). Module(id, responsibility, sources), Call(caller, callee, data, control). Una llamada expresa control de programa. Un flujo del DFD sólo transporta datos.

## Taller posterior de diseño

En la explosión del cierre, explorar lectura → consolidación → presentación. Confirmar si consolidar es el centro y qué hace una persona antes de proponer módulos. En una variante sintética distinta, una petición de catálogo permite consultar o retirar una ficha. Preguntar quién decide la operación y cómo tratar un valor desconocido antes de proponer un despachador. No asumir ambas ramas en el observatorio.

Para cada módulo anotar propósito, tareas que podrían separarse, datos, indicadores de control y estado compartido. Contrastar pasar un registro completo con pasar sólo el identificador necesario. Contar destinos distintos como fan-out descriptivo. Ningún conteo determina cohesión o acoplamiento por sí solo.
