# F3 · Puerta de revisión del lenguaje

Borrador de trabajo. No existe sintaxis adoptada. El JSON de ejemplo es una representación auxiliar.

ID | Dado | Cuando | Entonces
---|---|---|---
DSL-01 | una etiqueta con acentos y un ID estable | se cambia idioma | el ID y los enlaces se conservan
DSL-02 | un término con opción y repetición | se propone una gramática | cada caso válido tiene una única interpretación documentada
DSL-03 | dos declaraciones incompatibles | se revisa el diagnóstico esperado | identifica ambas posiciones y el ID
DSL-04 | el observatorio completo | se transcribe en papel | se pueden reconstruir eventos, flujos, términos y niveles sin geometría

Próxima entrega: comparar dos notaciones compactas con nombres largos, fijar espacios de nombres, comentarios, escapes, Unicode, separadores, precedencia, versión y recuperación de errores. Redactar EBNF de proyecto, evento, nodo, flujo, diccionario y vista. Asociar a cada producción un ejemplo válido, uno truncado y uno ambiguo o inválido. Separar errores sintácticos de referencias no resueltas. Revisar redondeo de posiciones con tildes y saltos de línea.

Antes de F4 registrar aprobación explícita de gramática, perfil de reglas y severidades, correspondencia de casos y alcance de la primera IR. Mantener lexer y parser pendientes.
