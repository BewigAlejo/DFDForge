# Catálogo de dominio y aceptación · candidato

F = condición formal comprobable dentro del perfil académico estudiado. P = convención propuesta para este proyecto. H = juicio humano, sólo se comprueba la presencia de evidencia. Los códigos de respuesta son propuestas. Las páginas son físicas y los identificadores se resuelven en el registro privado. Lectura selectiva.

ID | Concepto | Base | Tipo | Dado | Cuando | Entonces | Caso
---|---|---|---|---|---|---|---
DFD-01 | Matriz | Perfil local | F | una solicitud externa y un cierre diario | se clasifican | solo la solicitud necesita estímulo externo | daily
DFD-02 | Contexto | Perfil local | F | un sistema con dos intercambios externos | se proyecta su frontera | aparece un proceso y cada intercambio apunta a un evento | boundary
DFD-03 | DFD por evento | Perfil local | F | una fila de matriz | se abre su vista | aparece un proceso con estímulo, apoyos y respuestas aplicables | capture
DFD-04 | Preliminar | Perfil local | F | dos eventos asincrónicos | se unen sus vistas | comparten un depósito por ID y conservan dos procesos | join
DFD-05 | Abstracción | Perfil local | H | dos procesos con una responsabilidad común propuesta | se solicita agrupar | se pide motivo y se conserva el mapa de miembros | group
DFD-06 | Explosión | Perfil local | P | un proceso padre | se detalla en dos hijos | cada hijo conserva padre y origen, sin ciclos | expand
DFD-07 | Diccionario | Perfil local | F | una composición con campo opcional | se resuelven sus referencias | cada término identifica una definición | terms
DFD-08 | Balance | Perfil local | P | una interfaz padre y otra hija | se comparan | coinciden dirección, contraparte, dato y multiplicidad | compare
DFD-09 | Depósitos | Perfil local | P | un depósito escrito y leído en eventos diferentes | se revisa el modelo completo | no hay aviso por acceso parcial en una sola vista | store
DFD-10 | Transformación | hipótesis F8 | H | captura, normalización y salida | se propone un centro transformador | se conserva la selección razonada del analista | center
DFD-11 | Transacción | hipótesis F8 | H | una solicitud con dos operaciones posibles | se sugieren ramas | el analista confirma criterio y destinos | dispatch
DFD-12 | Estructura | Perfil local | H | un DFD detallado | se propone un módulo | se registran responsabilidad, origen y frontera de automatización | module
DFD-13 | Cohesión | Perfil local | H | un módulo con dos tareas | se evalúa su propósito | queda registrada una justificación cualitativa | purpose
DFD-14 | Acoplamiento | Perfil local | H | dos módulos que comparten estado | se examina su interfaz | se identifica el dato compartido y se pide valorar dependencia | shared
DFD-15 | Geometría | objetivo F5 | P | una vista con 30, 40 o 50 eventos | se repite el layout | las rutas y cajas coinciden y pasan los límites geométricos | routes
DFD-16 | No planaridad | objetivo F5 | P | un K3,3 simple | se cuentan cruces | se informa al menos uno y se mantiene la conectividad | nonplanar

[Casos pareados](../../tests/scenarios.json) · [Modelo](design.md) · [Pendientes](tasks.md)
