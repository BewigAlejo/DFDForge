# Fase 5 · Plan y auditoría de interfaz

La [identidad oficial](DFDForge-Design-System-v1.0.md) prevalece sobre el laboratorio v0.3. SHA-256 del documento original 3daea8536fcebbcaf8512d2ec49773519cce8ed6b3bd8030d10d11dc6d6963aa. El laboratorio local de 22.172 bytes sirve para verificar geometría y jerarquía. Incluye otra paleta inicial, importación remota de fuentes, pseudocódigo y acciones simuladas. Ninguno de esos cuatro elementos debe trasladarse a producción.

## Decisión de arquitectura

Conservar el compilador ESM, SVG, el trabajador de PDF, PDF.js, pdf-lib y el ensamblado autónomo. Probar la portada en un archivo adicional que abra las vistas reales en el mismo documento. Mantener el archivo estable para las pruebas anteriores. Posponer React, Vite y TypeScript hasta medir si simplifican los adaptadores sin afectar apertura local, CSP ni tiempos de carga. Mantener el almacenamiento de preferencias separado de los archivos de proyecto. Evaluar IndexedDB para proyectos grandes solo con consentimiento y política de eliminación. No desplegar.

## Tareas y prueba de aceptación

|ID|Trabajo y evidencia exigida|Contraejemplo que bloquea|
|---|---|---|
|UI-001|Reusar la geometría SVG de marca, tokens JSON y CSS generados y eslogan exacto|Otra paleta seleccionable|
|UI-002|Alternar, recargar y conservar el proyecto en los tres espacios|Pérdida del DSL o preferencias|
|UI-003|Abrir Studio y el diálogo PDF real desde inicio|Página ficticia|
|UI-004|Combinar categoría y alias con mayúsculas y tildes, vaciar y limpiar|Resultados que exigen Enter|
|UI-005|Inspeccionar iconos y recorrer tarjetas con teclado|Herramientas simuladas o clic sin teclado|
|UI-006|Centralizar variantes de control, estados y tamaños|Estilos duplicados en cada pantalla|
|UI-007|Medir contraste, foco, 44/48 px y movimiento reducido en ambos temas|Estado solo por color|
|UI-008|Repetir las pruebas de edición, geometría e impresión con Studio integrado|Cambios de significado o pérdida de flujos|
|UI-009|Abrir PDF real, modificar y comparar copia y original|Ofrecer unión o división sin motor|
|UI-010|Revisar 12 capturas, tres espacios por dos temas y dos tamaños|Recorte o falso estado operativo|
|UI-011|Compilar, verificar sintaxis, pruebas del motor, preferencias y CI|Atribuir lint sin comando configurado|
|UI-012|Comparar SVG y PDF en ambos temas, negro sobre blanco inicial y color por proyecto opcional|Tema que cambia la impresión|

## Orden de integración y revisión

1. Portada, navegación y preferencias con los controles operativos disponibles. Fallback local hasta verificar licencias de los archivos de fuentes. La primera entrega de portada no equivale a migrar los dos editores.
2. Componentes compartidos, fuentes locales, Studio y exportación académica independiente. Mantener el lienzo legible al plegar paneles.
3. Herramientas PDF, miniaturas y propiedades. Repetir comparación de contenido y geometría. Auditar accesibilidad con teclado y zoom además de pruebas automáticas.

Todos los criterios empiezan pendientes. Documentar evidencia parcial antes de solicitar revisión. La colaboración compartida queda en el índice de propuestas, fuera de esta fase.
