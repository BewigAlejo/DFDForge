# DFDForge

*Design with precision.*

DFDForge permite modelar sistemas de información, generar diagramas de flujo de datos (DFD) y preparar documentación en PDF. Los proyectos y documentos se procesan en el dispositivo.

Inicio, Guía, Studio y PDF comparten la interfaz Forest Graphite en modo claro y oscuro. **La aplicación funciona localmente. La web todavía no se desplegó.**

## Contribuciones

Para informar un error o proponer una mejora, abrí una incidencia con un caso reproducible. Antes de enviar cambios, revisá la [guía de contribución](CONTRIBUTING.md) y las [reglas de notación](docs/research/notation.md). Usá ejemplos propios sin datos personales ni material académico de terceros.

![Portada Forest Graphite en modo oscuro con buscador, categorías y accesos a Studio y PDF](docs/assets/portada.png)

*Vista local de la portada en desarrollo.*

## Inicio rápido

Con Node.js 24.19 o compatible y npm, ejecutá desde la raíz del repositorio los siguientes comandos.

```sh
npm ci --ignore-scripts --omit=optional
npm run build:forest
```

Abrí `out/DFDForge-Forest.html` con doble clic. Elegí **Abrir Studio** para explorar un ejemplo o **Editar PDF** para trabajar sobre una copia de un documento. Una vez generado, el HTML funciona sin servidor ni conexión.

Encontrá las preguntas frecuentes al final de Inicio. En **Guía → Ejemplos → Usar DFDForge con IA** podés descargar la [guía para asistentes](docs/DFDForge-AI-Guide.md) y seguir los cinco pasos para convertir evidencia anonimizada en un borrador revisable. DFDForge no envía archivos a asistentes externos.

## Studio y PDF

El lienzo ocupa toda la ventana debajo de la barra superior. Podés acoplar el panel de código a izquierda o derecha, o minimizarlo. Editá el modelo en el código y seleccioná un símbolo o flujo para personalizar su aspecto. Guardá el proyecto en JSON para conservar posiciones y estilos.

![Studio en modo oscuro con código flotante y un diagrama de recepción de mercadería](docs/assets/studio.png)

**Exportar DFD** guarda el diagrama. **Insertar en PDF** lo lleva al editor para elegir la página y descargar una copia. La salida académica usa blanco y negro por defecto, independientemente del tema.

![Editor PDF con miniaturas y un DFD insertado en una página A4](docs/assets/editor-pdf.png)

## Ejemplos

### Mantenimiento

![Preliminar de mantenimiento con tres procesos y 14 flujos en el lienzo de Studio](docs/assets/studio-mantenimiento.png)

[Ver el preliminar en A4](docs/assets/mantenimiento.png)

*El [modelo de mantenimiento](examples/mantenimiento.dfd) conecta el registro de averías, el cierre de órdenes y la elaboración del informe de fallas.*

### Compras

![Recepción de mercadería con lectura de pedidos y actualización de existencias en el lienzo de Studio](docs/assets/studio-compras.png)

[Ver el preliminar en A4](docs/assets/compras-a4.png)

*El [preliminar de compras](examples/compras.dfd) reúne los 28 flujos y sus referencias en una hoja A4. La diagonal identifica las copias visuales.*

### Biblioteca

![Sector de membresías con cuatro procesos y 18 flujos entre socios, personal y almacenes](docs/assets/biblioteca-membresias.png)

*Esta hoja del [modelo de biblioteca](examples/biblioteca.dfd) muestra las altas, modificaciones, renovaciones y suspensiones. El cuaderno completo ocupa varias hojas.*

## Documentación y límites

La [guía técnica](docs/guia-tecnica.md) reúne instalación, lenguaje, pruebas y exportaciones. El [desarrollo guiado por especificaciones (SDD)](docs/adr/README.md) vincula requisitos, decisiones y pruebas. El [plan de interfaz](specs/015-interfaz/plan.md) detalla el progreso visual.

El trazado no garantiza cero cruces ni que todo modelo quepa en una hoja. Los diagramas de estructura requieren revisión humana. La [edición de objetos PDF](specs/011-pdf-editor/objetos.md) admite estructuras simples y no permite borrar datos de forma segura.

## Ideas y propuestas de desarrollo

El [índice de propuestas](docs/ideas/README.md) explica cómo documentar una idea y llevarla a revisión. La [colaboración simultánea y el historial de versiones](docs/ideas/colaboracion-y-versionado.md) están abiertos a discusión, sin implementación ni fecha comprometida.

## Licencia

[MIT](LICENSE) · Copyright 2026 Alejo Bewig. Las dependencias y fuentes conservan sus licencias y avisos originales.
