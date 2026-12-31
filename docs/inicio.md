# DFDForge · Inicio rápido

Abrí [workbench.html](../workbench.html) en Chrome de escritorio. Funciona sin conexión. Conservá el archivo .dfd como fuente editable. El editor no guarda cambios al cerrar.

## Registrar una recepción

1. En Compras, elegí el evento **Registrar recepción**. El encargado entrega un remito. El proceso lee el pedido y las existencias, actualiza ambos depósitos y emite una constancia. Seguí cada flecha por su nombre.
2. Desde **Vista**, compará Matriz de sucesos, Contexto, DFD preliminar, Figura 0 y Explosión de grupo. El Diccionario de flujos relaciona nombre, origen, destino y tipo. Revisá las definiciones en Diccionario de datos.
3. Editá el título entre comillas y pulsá **Analizar** (Ctrl+Enter). Si cambiás un nombre de flujo, mantenelo en ambos lados del límite de la explosión. En una composición explícita, revisá los componentes declarados. Los errores invalidan la impresión con nombres. La revisión lingüística es orientativa.
4. Usá **Fuente** (Ctrl+S) para descargar el .dfd y **Abrir** para recuperarlo. JSON sirve para inspección. SVG conserva el diagrama y Mermaid aproxima su estructura. El idioma de los controles no traduce el contenido del modelo.

## Preparar el informe

- Elegí Mantenimiento y su DFD preliminar. La diagonal identifica una copia visual del mismo símbolo. Los flujos entran y salen por puertos distintos.
- Pulsá **A4 / Nombres** y permití la ventana de vista previa. Seleccioná Imprimir / Guardar PDF, A4 con la orientación indicada en la vista previa, escala 100 %, sin márgenes adicionales ni encabezados del navegador. Revisá el resultado antes de entregar.
- **PDF de eventos** prepara un documento de varias hojas, una por evento. En Biblioteca son 30 hojas. Si falla una, corregí el modelo o elegí una vista individual. Esta opción no reemplaza el preliminar.
- Si una composición no cabe, el aviso indica la restricción y ofrece niveles relacionados. En Biblioteca, el aviso del preliminar permite imprimir los seis grupos en un documento aparte. La tabla conserva las ocurrencias. Los códigos son una alternativa experimental. La opción con JSON requiere conservar también la referencia externa.
- En pantallas pequeñas, ampliá el dibujo y desplazate por él. Las pruebas móviles usaron tamaños emulados. La impresión se comprobó en Chrome de escritorio.

## Convenciones

Usá infinitivo y objeto para procesos (Modificar pedido), rol en singular para terminadores (Comprador), sustantivo plural para depósitos (Pedidos) y frase nominal en minúscula para flujos (pedido vigente). Distinguí el suceso que dispara la respuesta de la transformación y de sus datos. La numeración sigue la jerarquía declarada. Una estructura de módulos requiere responsabilidades explícitas.

Consultá los [resultados y límites](../specs/010-business/evidence.md). Se necesita revisión humana del significado y del formato académico.
