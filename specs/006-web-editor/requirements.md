# F2 · Protocolo inicial

[Maqueta de escritorio](../../docs/ux/editor.html).

Plano | Decisión a contrastar
---|---
Estrategia | Entrevistar a estudiantes y docentes sobre cómo localizan una salida perdida.
Alcance | Editar, comparar vistas, navegar al origen y explicar errores. Posponer colaboración.
Estructura | Contexto → preliminar → evento → detalle. Acceso transversal a matriz, abstracto y diccionario.
Esqueleto | Fuente a la izquierda, vista al centro e inspector a la derecha. En ancho reducido apilar con enlaces de salto.
Superficie | Texto inglés con traducciones ES, tipografía monoespaciada en fuente, icono y mensaje además de color.

ID | Dado | Cuando | Entonces
---|---|---|---
UX-01 | una salida ausente | se selecciona el diagnóstico | mostrar origen, destino y diferencia, enfocar la línea sin perder el borrador
UX-02 | una vista de detalle | se vuelve al padre | restaurar selección, zoom y posición
UX-03 | un modelo amplio | se usa sólo teclado | recorrer flujos en tabla equivalente y regresar al lienzo
UX-04 | una revisión pendiente | llega un resultado anterior | descartarlo y mantener la versión visible identificada

Estados previstos: editor vacío con ejemplo, editado y con error localizado. Vista calculando con estado anunciado, válida, desactualizada con número de revisión o fallida con reintento. Inspector sin incidencias, con avisos o con errores. Controles en reposo, hover, foco, pulsado, deshabilitado con motivo y éxito anunciado. Traducciones iniciales: Source / Fuente, Preview / Vista previa, Issues / Incidencias, Back / Volver. Mantener IDs al cambiar idioma.

Objetivo WCAG 2.2 AA pendiente de auditoría. Probar teclado sin trampas, foco visible sin obstrucción, contraste de texto normal ≥ 4.5:1, controles ≥ 3:1, zoom 200 %, reflujo de paneles a 320 px, lector de pantalla y alternativa a arrastrar. Los mensajes no deben mover el foco automáticamente.

## Estudio planificado

Entrevistar primero a tres estudiantes y dos docentes voluntarios con consentimiento. Usar datos ficticios y notas anónimas. Alternar orden de dos variantes (inspector lateral o inferior). Pedir identificar el evento temporal, localizar la salida ausente, explicar la diferencia y volver al contexto. Registrar éxito sin ayuda, tiempo, desvíos y explicación literal autorizada. Hipótesis de revisión: al menos 4/5 localizan y explican la omisión en 90 s sin ayuda y nadie queda atrapado por teclado. Repetir con prototipo navegable para UX-02 a UX-04 y con usuarios de tecnologías de apoyo. Si falla, cambiar jerarquía o foco y repetir. Sin participantes ni resultados hasta ahora.

## F7 · Incremento local

- WEB-01. Al abrir el editor se carga el ejemplo y el explorador cambia la vista sin alterar el texto. Descargar fuente, resultado JSON y SVG de la vista seleccionada.
- WEB-02. Al borrar el enlace de salida, mostrar código y posición. El botón enfoca la línea correspondiente. Al corregir, retirar el aviso. Texto del usuario siempre escapado.
- WEB-03. En pantallas de 320, 768 y 1366 px evitar desplazamiento horizontal del documento. Incluir tabla equivalente y selector EN/ES. Limitar vista gráfica a 500 aristas y 300 nodos. Revisión síncrona manual para evitar resultados obsoletos. Sin persistencia automática.

WEB-04. En preliminary de 50 eventos, al ajustar, buscar un ID o atenuar los demás flujos, conservar las 200 rutas, mostrar el alcance y exportar SVG completo sin atenuación. Admitir desplazamiento arrastrando o con teclado y zoom alrededor del centro visible.

WEB-05. Alternar entre vista canónica y por evento en preliminary. Mostrar leyenda y alcance, buscar todas las apariciones de un mismo ID, recorrer eventos sin retirar el resto y abrir detalle con retorno. Al exportar, conservar todas las rutas en SVG y el mismo JSON. Probar con 50 eventos en tres anchos, medir tamaño del texto ajustado y en navegación. La panorámica sirve para orientarse, sin suponer lectura de texto reducido.

WEB-06. Abrir UTF-8 local con límite de 256 Ki unidades UTF-16 y 1 MiB de archivo. Confirmar sustitución de cambios. Preservar texto anterior si falla lectura. Descargar fuente reimportable, distinguir cambios desde apertura o solicitud de descarga. Deshacer y rehacer ediciones locales. Nuevo proyecto guiado, atajos y diagnóstico bilingüe con posición. Tratar entradas como datos y no insertar HTML. Probar importación, exportación, cancelación, Unicode y límites en tres anchos.
