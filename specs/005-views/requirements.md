# F6 · Proyecciones de IR

- VIEW-01 / DFD-01–04. Dado el observatorio se proyectan dos filas de matriz, dos flujos externos de contexto, dos vistas de evento y cuatro flujos preliminares. Separar estímulo de apoyo y conservar IDs.
- VIEW-02 / DFD-05,06,08. Al agrupar explícitamente se oculta el depósito exclusivo de ese grupo. Al abrir la explosión se compara cada ocurrencia por contraparte, dirección y término. Salida faltante o repetida produce error situado y estado CLI 1 conservando vistas para inspección.
- VIEW-03 / DFD-07,10–14. Dadas declaraciones explícitas, listar diccionario y responsabilidades con origen y motivo. Sin module el resultado queda vacío. No deducir control, cohesión ni estructura de llamadas.

ADR08. Se permite un nivel de agrupación y uno de detalle por evento. El contexto se deriva de flujos externos, por lo que la comparación independiente contra un contexto escrito a mano queda pendiente. Alias de datos y balance por composición requieren revisión.

## DOM-02 · Balance explícito
