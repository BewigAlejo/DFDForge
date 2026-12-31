# Registro de decisiones · revisión 0.1

|ADR|Estado y problema|Elección y coste|Reabrir si|
|---|---|---|---|
|01|Aplicada. Independencia del antecedente|Raíz local y ejemplos nuevos. Se pierde compatibilidad implícita|se solicita interoperabilidad con formato documentado|
|02|Propuesta. Múltiples vistas|IR sin coordenadas y layout separado. Requiere mapeo de IDs. Mermaid opcional como exportador|una vista pierde información|
|03|Propuesta. Agrupaciones ambiguas|Solicitar justificación y conservar versiones. Más pasos manuales|una operación tiene resultado único demostrable|
|04|Pendiente. Identidad y distribución|Evaluar MIT por simplicidad o Apache-2.0 si interesa revisar términos de patentes. Mantener sin licencia hasta revisar derechos, dependencias y nombre|antes de aceptar contribuciones o publicar|
|05|Propuesta. Comparación de interfaces|Comparar multiconjuntos por identidad. Requiere mapeos explícitos al descomponer datos|se acuerda equivalencia de expresiones DD|

## ADR06 · Revisión local 0.2

El nuevo mandato permite experimentar localmente con reglas reversibles. Se sustituye la pausa previa a F4 por comprobación de casos, sin declarar consenso docente. Se eligen módulos ES sin dependencias para compartir código entre Node 22+ y navegador. Frente a bloques anidados se eligen líneas independientes para recuperar errores sin perder declaraciones posteriores. Un único espacio de nombres simplifica la resolución. Revisar si se necesitan importaciones.

## ADR13 · Balance y archivos

La composición inmediata de record requiere correspondencia split explícita. Esta propuesta preserva multiplicidad y nombres de tipo sin resolver equivalencias arbitrarias. Los avisos checks no bloquean la IR porque la ausencia aparente de entradas puede depender de estado local. Se conservan las reglas anteriores cuando no hay split.

El editor descarga una copia local y vuelve a importar fuente, sin recuperar estado desde JSON. El historial acotado evita persistir material de clase en el navegador. Los mensajes distinguen una solicitud de descarga de una escritura verificada. Pruebas en Chromium incluyen UTF-8, contenido con etiquetas de script, archivo mal formado, cancelación y límites. No se certifica accesibilidad ni seguridad de entradas arbitrarias.

[Proposed local-first web architecture](web-local-first.md) follows PDF assembly and functional branch colours.
