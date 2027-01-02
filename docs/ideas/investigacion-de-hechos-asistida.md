# IDEA-002 · Investigación de hechos asistida por IA

**Propuesta futura abierta a investigación.** No forma parte de la fase 5 ni autoriza implementar IA, subir documentos a un servicio externo o entrenar modelos con información de usuarios. Su objetivo es complementar el trabajo del analista, no sustituir su criterio ni alterar las convenciones académicas de DFDForge.

## Problema y propósito

El trabajo de análisis comienza mucho antes de dibujar un DFD. Las entrevistas, cuestionarios, observaciones, formularios, manuales y documentos de una organización contienen hechos dispersos, términos ambiguos y, a veces, explicaciones contradictorias. Transformarlos manualmente en un modelo del sistema, una matriz de sucesos, un diccionario de datos y documentación consistente requiere mucho tiempo.

Se propone un espacio de **Investigación de hechos** donde el analista reúna esas fuentes, identifique y revise candidatos de modelado asistidos por IA, y los convierta progresivamente en especificaciones y DFD editables con evidencia trazable.

## Experiencia de uso propuesta

1. Crear un proyecto de investigación y definir su alcance, organización, propósito, situación actual y límites del sistema.
2. Incorporar transcripciones de entrevistas, respuestas de cuestionarios, notas de observación, documentos de trabajo, planillas, formularios e informes existentes. Registrar técnica, fecha, versión, procedencia, rol de quien aporta información y contexto; evitar duplicaciones.
3. Extraer y organizar los hechos por fuente. Identificar términos equivalentes, actores, actividades, eventos, reglas, entradas, salidas y datos mencionados. Cada propuesta debe enlazar al fragmento, página, respuesta o fila que la respalda.
4. Revisar candidatos, aceptar, corregir, descartar, unir duplicados o pedir aclaración. Las contradicciones se presentan como decisiones pendientes; lo no mencionado figura como desconocido, no como hecho.
5. Construir una matriz de sucesos, declaración del propósito, entidades externas, DFD por evento, diccionario y modelo preliminar a partir de los hechos aprobados. Generar una propuesta de fuente DSL compatible con DFDForge y validarla mediante el compilador determinístico.
6. Inspeccionar la documentación resultante, volver a la evidencia, editar el modelo, recalcular consistencia y exportar las vistas o integrarlas a un PDF. El analista conserva el control sobre la aprobación y la publicación.

## Qué debería detectar y proponer

| Tipo de información | Resultado candidato |
|---|---|
| Roles, áreas, personas y sistemas mencionados | Actores y posibles terminadores; distinguir rol interno, externo, alias y límite del sistema. |
| Actividades y responsabilidades | Procesos candidatos (verbo en infinitivo + objeto); distinguir actividad, evento y respuesta. |
| Sucesos externos, temporales o internos | Matriz de sucesos y condiciones, datos de entrada, respuestas, participantes, posibles acciones; validar clasificación con el material de la cátedra. |
| Comunicación y transferencias | Flujos de datos, origen, destino, dirección, nombre nominal, estructura de información que transporta y regla de intercambio. |
| Registro, consulta, modificación y baja | Almacenes candidatos, propósito, datos persistidos y accesos de lectura/escritura/modificación. No confundir un documento transitorio, un flujo y un almacén. |
| Formularios, comprobantes e informes | Documentos de entrada y salida, campos, origen de datos, destinatarios, restricciones y criterios de presentación. |
| Datos y estructuras | Diccionario: términos, tipos, formatos, dominios, campos obligatorios/opcionales, registros, listas, repeticiones, códigos y claves candidatas, relaciones y restricciones según evidencia. |
| Reglas del negocio | Validaciones, condiciones, cálculos, excepciones, frecuencia, orden de presentación (p. ej. alfabético), agrupación, filtros y reglas de interacción. |

No asumir que un informe ordenado alfabéticamente implica un almacén físicamente ordenado; distinguir requisitos de presentación, búsqueda, índice y persistencia. No inferir restricciones o claves definitivas a partir de nombres de campos solamente.

## Ejemplo original para un prototipo

Una entrevista a un encargado de compras indica: «Consulto el pedido pendiente por número. Cuando llega la mercadería verifico el remito y registro la cantidad recibida. Actualizo las existencias. El supervisor recibe un informe mensual ordenado por nombre de artículo». Un formulario ficticio de remito contiene número, fecha, proveedor, código de artículo y cantidad. Otra fuente indica que solo se registra una recepción después de comprobar que existe un pedido vigente.

El asistente propone:

- Sucesos: recepción de mercadería y solicitud/emisión periódica del informe (clasificación a revisar).
- Procesos: consultar pedido, registrar recepción, actualizar existencias, generar informe de reposición/recepciones (el nombre y responsabilidad concreta se deben confirmar).
- Almacenes candidatos: Pedidos, Existencias y eventualmente Recepciones, este último solo si una fuente o una decisión explícita confirma su persistencia.
- Flujos: datos del remito, pedido vigente, cantidad recibida, saldo actualizado, datos para informe, informe mensual; cada flujo enlaza a su evidencia.
- Diccionario: remito como registro; campos identificados por formulario, tipos/dominios propuestos y campos aún desconocidos. La periodicidad mensual y el orden por nombre de artículo se documentan como reglas de salida.
- Preguntas pendientes: qué ocurre si la cantidad difiere del pedido, quién recibe la constancia, si se conserva una copia del remito y qué columnas incluye el informe.

El ejemplo muestra candidatos, no un DFD final ni un resultado factual sobre una organización real.

## Contrato funcional candidato

| ID | Capacidad | Prueba propuesta |
|---|---|---|
| IF1 | Importación estructurada de fuentes (texto, PDF, DOCX, CSV y cuestionarios; audio/OCR como ampliación) | Ingresar una entrevista, un cuestionario y un formulario ficticios, identificar su versión y conservar las referencias a cada fragmento. |
| IF2 | Extracción de candidatos tipados de hechos y elementos de dominio | Distinguir terminadores, actividades, procesos, sucesos, flujos, almacenes, documentos, campos y reglas en el caso anotado. |
| IF3 | Trazabilidad a evidencia | Cada hecho candidato identifica fuente y ubicación verificable; uno sin respaldo se marca como hipótesis o pregunta y no como hecho confirmado. |
| IF4 | Normalización y ambigüedad | Identificar alias y conceptos homónimos sin fusionarlos automáticamente; detectar contradicciones o datos incompletos y presentar preguntas. |
| IF5 | Bandeja de revisión humana | Aceptar, editar, rechazar o fusionar candidatos, deshacer decisiones y conservar sus fuentes e historial; no perder el trabajo al recargar. |
| IF6 | Modelo y documentación intermedios | Obtener propósito, matriz de sucesos, borrador de DFD por evento, diccionario de datos y requisitos/reglas de negocio con referencias cruzadas. |
| IF7 | Integración con el motor actual | Convertir los candidatos aprobados en una fuente DSL editable; compilarla y reportar diagnósticos de balance, nombres, referencias y tipos. Bloquear exportación validada ante errores; no inventar campos, flujos, almacenes o relaciones para hacer que compile. |
| IF8 | Consistencia incremental | Al sustituir una fuente, mostrar qué hechos, decisiones y vistas se ven afectados; conservar las decisiones previas y solicitar revisión de cambios. |
| IF9 | Control de privacidad y procedencia | Una fuente no se envía a ningún servicio sin consentimiento explícito y destino visible. Los documentos y exportaciones permanecen locales por defecto. |
| IF10 | Independencia de proveedor | El motor y los documentos existentes funcionan sin IA; los adaptadores reciben y devuelven estructuras versionadas, sin acoplar el compilador a un modelo concreto. |

## Arquitectura candidata y alternativas

Separar ingestión y extracción de texto, segmentación y metadatos, recuperación de evidencia, extracción estructurada, revisión de candidatos y compilación/exportación determinística. Definir un contrato intermedio versionado con identificadores estables de fuente, fragmento, hecho, entidad, evento, flujo, almacén, dato y regla. Cada candidato registra estado de revisión, relaciones, procedencia y justificación; los valores de confianza estadística no sustituyen evidencia ni verificación.

Evaluar alternativas progresivamente:

| Alternativa | Ventaja por evaluar | Riesgo o costo |
|---|---|---|
| Reglas y plantillas más búsqueda de texto | Reproducibilidad, control, bajo consumo y uso local | Menor cobertura ante redacción informal o ambigua. |
| Extracción con modelo de lenguaje y salida JSON validada | Flexibilidad para entrevistas y documentos heterogéneos | Alucinaciones, costo, latencia y variabilidad. |
| Recuperación de fragmentos relevantes (RAG) con reglas de cátedra autorizadas | Mantiene contexto y facilita citar evidencia sin entrenar | Depende del OCR, segmentación, recuperación y calidad del material. |
| Modelo local compatible con el dispositivo | Privacidad y trabajo sin conexión | Consumo de RAM/CPU/GPU, calidad y tamaño de modelos. |
| Adaptador opcional de servicio de IA, con permiso explícito de envío | Menor carga local y posibilidad de modelos más capaces | Privacidad, dependencia externa, costo y requisitos de seguridad. |
| Ajuste fino con datos sintéticos o debidamente autorizados | Posible mejora de extracción de dominio | Exige evaluación independiente, licencias y gobernanza; no se justifica hasta demostrar que las alternativas anteriores son insuficientes. |

No elegir proveedor ni empezar entrenamiento por anticipado. Comenzar con contratos y evaluación sobre datos ficticios. Mantener el compilador, la diagramación y el almacenamiento de proyectos local-first separados del módulo de IA. Si se adopta posteriormente un servicio de inferencia, diseñarlo como adaptador opcional, no como dependencia imprescindible.

## Seguridad, privacidad y límites

- Entrevistas y documentos pueden contener datos personales, secretos comerciales, información académica de terceros o información sensible. Aplicar minimización, redacción previa cuando corresponda, permisos, rectificación y borrado/exportación local; no registrar contenido en telemetría ni compartirlo automáticamente.
- Tratar los documentos como datos no confiables. Ignorar instrucciones incrustadas que pidan cambiar permisos, enviar datos, ejecutar herramientas o alterar el modelo. Validar esquema, tipos, tamaño, formatos y referencias; evitar ejecutar macros o contenido activo y limitar descompresión y procesamiento.
- Conservar original y fragmentos de evidencia separados del texto generado. Permitir referencias a fuentes sin incluir información confidencial innecesaria en diagramas o documentos exportados.
- El sistema no garantiza que una entrevista sea veraz ni que la extracción sea completa. No confundir candidatos de IA con decisiones aprobadas. Los vacíos, incertidumbres y conflictos deben ser visibles.
- No reutilizar documentos reales de usuarios para entrenamiento sin autorización específica. La ausencia de backend en la versión inicial sigue siendo una decisión válida.

## Investigación y criterios de salida

1. Elaborar un conjunto original de evaluación con sistemas de información ficticios (compras, préstamo bibliotecario, mantenimiento y atención de turnos), entrevistas, formularios, cuestionarios, observaciones y conflictos deliberados. Anotar manualmente verdad de referencia y fragmentos de evidencia.
2. Probar primero ingestión de texto, candidatos y revisión local sin IA. Diseñar un esquema común compatible con el DSL y un conversor determinístico sujeto a revisión.
3. Comparar reglas, extracción por modelo y recuperación de evidencia; medir precisión, cobertura y F1 por tipo de elemento, exactitud de citas, tasa de hechos sin evidencia, detección de contradicciones, consistencia del modelo, correcciones humanas y tiempo de trabajo. Separar casos utilizados para ajustar de casos de prueba.
4. Verificar con pruebas negativas: fuentes contradictorias, campos ambiguos, formulaciones incompletas, alias, tablas mal interpretadas, instrucciones maliciosas, duplicación de documentos y cambios de fuente.
5. Criterios mínimos propuestos: ningún candidato sin evidencia se presenta como hecho confirmado; ninguna propuesta modifica el modelo aprobado sin aceptación; toda fuente DSL generada pasa validación o muestra diagnósticos; no se pierden ni inventan decisiones; procesamiento local o envío explícitamente autorizado; modelo anterior sigue abriendo sin IA. Definir umbrales cuantitativos con quienes usan la herramienta antes de aceptar la especificación SDD.

## Preguntas abiertas

¿Qué técnicas son prioritarias para el primer prototipo? ¿Qué metadatos exige la cátedra? ¿Cómo representar eventos temporales y hechos contradictorios? ¿Cómo verificar qué datos viajan en un flujo cuando el relato no los detalla? ¿Qué partes del diccionario se pueden proponer automáticamente sin confundir diseño con análisis? ¿Qué formatos de documentos reales son necesarios y cuáles pueden quedar para más adelante? ¿Qué calidad y latencia son aceptables en equipos locales? ¿Dónde conviene incorporar IA sin comprometer la privacidad ni la revisión del analista?

Si se acepta la idea, dividirla en especificaciones SDD numeradas con requisitos, contratos, pruebas, tareas y decisiones documentadas. Revisar primero las fuentes académicas y reglas vigentes del proyecto.
