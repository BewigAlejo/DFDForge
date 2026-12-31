# Perfil 0.2 · F3 y F4

Cada declaración ocupa una línea. LF o CRLF, espacios y tabulaciones, comentarios desde # fuera de cadenas. ID ASCII [A-Za-z_][A-Za-z_0-9]* sensible a mayúsculas, palabras clave contextuales. Q es cadena JSON no vacía. Posiciones de línea y columna UTF-16 desde uno, fin exclusivo. Referencias adelantadas permitidas.

    file = { (statement | empty), newline }, [statement] ;
    statement = "system" Q | ("entity" | "store") ID Q
      | "term" ID "=" ("text" | "number" | ("record" | "choice" | "list" | "optional") ID {ID})
      | "event" ID ("on" ID | "at" Q) Q
      | "flow" ID ID "->" ID ":" ID
      | "group" ID Q Q ID {ID}
      | "step" ID ID Q
      | "link" ID ID ID "->" ID ":" ID
      | "module" ID ID Q Q ;

Una declaración system y al menos un evento. term list y optional toman una referencia, choice al menos dos, record una o más. Sin ciclos de tipos. Evento externo on referencia su flujo de entrada desde entidad. at describe un horario opaco y permite entradas de apoyo. Un proceso por evento. Cada flow une evento con entidad o depósito. Depósito con un solo sentido genera aviso. Revisar en cátedra señales, multiplicidad de estímulos, excepciones de depósitos y equivalencias del diccionario.

group declara etiqueta, motivo y eventos disjuntos. step referencia evento padre. link indica padre antes del origen y sólo conecta pasos de ese padre entre sí o con su entorno. module referencia un paso, responsabilidad y motivo humanos. Sin inferencia.

- CMP-01 / DSL-01–04. Dado observatory.dfd, al compilar se obtiene IR versionada sin coordenadas y referencias resueltas. Una comilla abierta en system seguida de espacio produce LEX en columna 8. Una línea flow x termina en error SYNTAX en columna 7.
- CMP-02 / DFD-01–04,07,09. Dado ID duplicado o término desconocido, al validar se indica posición, primera declaración si existe y no se emite IR. CLI JSON devuelve 0 válido, 1 inválido, 2 uso o lectura.
- CMP-03. Ante entrada superior a 256 Ki unidades UTF-16 se rechaza antes de tokenizar. El primer error sintáctico por línea bloquea la fase semántica.

### Extensiones aditivas

    statement += "split" ID ID ID ID {ID} ;

El segundo ID refiere a un flow padre y los restantes a link de detalle. Ver [DOM-02](../005-views/requirements.md) y las [decisiones estructuradas](../007-design/requirements.md). DOM-03 rechaza cadenas con escapes inválidos, sustitutos aislados o controles incompatibles con XML. El contenido se emite como texto en SVG. Se conserva Unicode válido.

### Business captions

A flow or link may append a quoted display name after its type ID. Example: `flow ingreso operador -> recibir : ficha "remito de entrega"`. The display name is a nominal phrase. The unquoted occurrence ID stays globally unique and the type ID resolves to the dictionary. Omitting the quoted label retains the older ID display. Matching checks compare direction, counterpart and type with multiplicity.
