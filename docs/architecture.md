# Límites futuros

Las rutas siguientes están reservadas conceptualmente. Crear cada carpeta con su primer contrato probado.

|Ruta|Responsabilidad y dependencia|
|---|---|
|packages/compiler|Texto → tokens → AST con posiciones → resolución y diagnósticos|
|packages/semantic-model|IR de entidades, referencias, vistas y procedencia, sin DOM ni píxeles|
|packages/transformations|IR + elecciones → IR derivada + correspondencias y diferencias|
|packages/layout-engine|Grafo de vista + medidas + configuración → cajas, puertos, rutas y métricas|
|packages/renderer|Geometría + etiquetas → vista y alternativa textual|
|apps/web y apps/cli|Coordinar los mismos contratos y serializar resultados|
|docs/language-reference, skills y .github|Referencia tras aprobar sintaxis, procedimientos repetibles y automatización tras revisar permisos|

El compilador y las transformaciones dependen del contrato semántico. La geometría nunca escribe en él. Cancelar resultados de revisiones antiguas. Tratar etiquetas como texto y limitar profundidad, tamaño y tiempo antes de aceptar entradas externas.
