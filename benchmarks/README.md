# Protocolo F5 · sin mediciones

Para N = 30, 40 y 50 crear N eventos con entrada y salida externas, un proceso por evento y cinco depósitos. El proceso i escribe en i mod 5 y lee de (i+1) mod 5. Variantes con un depósito común y etiquetas largas ES. Congelar IDs, fuentes, tamaños, márgenes, versión y semilla 17. Comparar con una cuadrícula por ID usando iguales medidas y rutas ortogonales de referencia.

Repetir diez veces por tamaño y permutar el orden de entrada. Comparar coordenadas y rutas serializadas por ID. Exigir igualdad, conservación de aristas, cero intersecciones interiores entre cajas de nodos y etiquetas y cero segmentos que invadan cajas ajenas con margen propuesto de 4 px. Contar aparte tramos coincidentes y contactos ambiguos. Rechazar rutas ocultas o solapadas que impidan seguir una arista.

Minimizar cruces transversales por par de aristas excluyendo extremos compartidos. Desempatar por codos, longitud total y área. Registrar tiempo mediano y máximo, equipo y memoria. Control planar con cadena simple de cero cruces. Control no planar con tres procesos conectados a cada uno de tres depósitos, nueve aristas independientes sin puentes ni buses. K3,3 requiere cruces en el plano. Informar diferencia frente a referencia sin prometer óptimo universal. Evaluar legibilidad con personas además de geometría.

## ADR07 · F5 primera medición

Para aislar orden de enrutamiento, se sustituye la cuadrícula inicial por una columna en orden de ID con los mismos puertos y carriles que la variante agrupada por vecino de mayor grado. Comparar ambos órdenes y retener el de menos cruces. Es un control reproducible de coste espacial alto. La variante compacta bidimensional queda pendiente.

- GEO-01 / DFD-15. Dado un grafo sin lazos y con IDs únicos, al invertir las listas se obtiene igual geometría. Exigir cero cajas solapadas, invasiones de nodos ajenos, invasiones de etiquetas por líneas y tramos compartidos. Cajas de etiqueta de ancho fijo, texto abreviado en pantalla.
- GEO-02 / DFD-16. Dado K3,3, conservar nueve rutas y registrar cruces. Contar intersecciones interiores de segmentos perpendiculares y longitud Manhattan. Cada arista tiene un carril vertical y dos puertos exclusivos. Complejidad cuadrática para medir.
- GEO-03. Casos deterministas sin aleatoriedad, dos entidades comunes, cinco depósitos circulares y cuatro flujos por evento. Repetir diez veces. Se informa geometría, sin inferir legibilidad ni rendimiento de interacción.

## GEO-04 · Revisión de cruces y capas

La auditoría de F7 confirma intersecciones estrictas entre segmentos perpendiculares de aristas distintas. Excluye extremos, la misma ruta y colinealidad. Dos rutas pueden cruzarse varias veces. Informar además pares únicos, tramos colineales compartidos, colisiones, longitud, dimensiones y tiempos por equipo. Un contacto en T no es cruce interior. Probar explícitamente estos límites.

GEO-05. Para grafos bipartitos comparar orden ID, F7, capas por ID y capas agrupadas por vecinos. Mantener cada flujo y cada nodo una vez, sin modificar la IR. Puertos separados por lado, etiquetas junto al centro y carriles ordenados por dirección. Exigir cero invasiones y estabilidad al permutar. Evaluar K3,3, una estrella, componentes desconectados, paralelas y triángulo con retorno al trazado general. Ninguna heurística certifica planaridad. Las etiquetas se miden por caja reservada. Medir tiempos por separado de la salida determinista.

## ADR09 · Dos lados y puertos por vecino

La bipartición por componente coloca el conjunto más numeroso en el centro. Se ensayan dos órdenes centrales, por ID y por firma de vecinos. Los nodos exteriores se ordenan por media de las posiciones de sus vecinos. Se minimizan inversiones entre pares de nodos del mismo lado mediante enumeración de particiones hasta diez nodos exteriores y asignación voraz después. Los puertos se ordenan por destino. No se duplican nodos ni se fusionan flujos. Para ciclos impares queda F7. Se selecciona por cruces, longitud y área, descartando invasiones detectadas.

|Eventos|ID original|F7|Capas por ID|Por vecinos|Mediana / máx. ms del selector|
|---|---:|---:|---:|---:|---:|
|30|6610|3179|974|555|12.75 / 13.89|
|40|11662|5540|1832|1004|24.04 / 32.82|
|50|18993|8561|2980|1585|32.67 / 40.20|
|100|89795|33646|12462|6470|210.85 / 272.50|
|K3,3|27|18|3|3|0.24 / 0.95|

Node 24.24.0, Linux AMD EPYC 9V74, diez repeticiones por caso, sin incluir renderizado. Ejecutar node benchmarks/run.mjs --time para medir localmente. Sin esa opción se reproduce [la geometría medida](results.json). [Histórico](f7.json). En 50 eventos se pasa de 2824 × 15776 a 2672 × 6176 y de 2123000 a 638496 unidades de longitud. La base original arroja 18993 cruces entre 14693 pares. En la variante elegida los 1585 cruces afectan a 1585 pares. Cero invasiones, solapamientos de cajas y tramos compartidos en los casos elegidos. Se siguen observando corredores densos. La vista completa no alcanza lectura cómoda a escala de pantalla.

La inspección de capturas de Chromium mostró que F7 recortaba a la derecha los destinos y que el nuevo diseño también requiere desplazamiento. La localización de event17 permite distinguir sus cuatro conexiones. No hay evaluación humana formal. El coste de medir y almacenar pares es cuadrático. Falta evaluar distribución irregular de depósitos y cadenas largas con etiquetas internacionales.

## ADR11 · GEO-06 / GEO-07 · Vista experimental por evento


- GEO-06. Dado el corpus sin cambios, al conmutar exigir biyección de flujos, resolución de ambos extremos visuales, IR inmutable, geometría determinista y registro separado de copias adicionales y área. Validar también estrella, cadena por almacenes, compartición intensa y controles directos no planares. No interpretar el dibujo expandido como prueba de planaridad del grafo original.
- GEO-07. Comparar estrategias con tiempos de selección sin renderizado y geometría reproducible. Registrar ancho, alto, longitud, cruces, pares, cajas, invasiones y tramos compartidos. No mezclar contactos ni descontar conexiones.

### Evidencia GEO-06 y GEO-07

[63 mediciones](comparison.json) obtenidas con node benchmarks/compare.mjs --time en Linux, Node 24.24, AMD EPYC 9V74. Mediana de tres ejecuciones por fila sin dibujo en navegador. Sin --time se eliminan las mediciones temporales para facilitar la comparación. Se invierten listas y se exige igualdad dentro de cada estrategia. Se conserva el corpus de aristas, añadiendo sólo tipos y rótulos para la representación por evento.

Eventos | Flujos | Cruces F7 | Canónico | Celdas | Copias extra | Ancho × alto celdas | Longitud celdas | ms celdas
---|---|---|---|---|---|---|---|---
30|120|3179|555|0|113|4224 × 1472|23040|5.60
40|160|5540|1004|0|153|4224 × 1824|30720|2.55
50|200|8561|1585|0|193|5280 × 1824|38400|2.60
100|400|33646|6470|0|393|6336 × 3056|76800|10.51

En el caso de 50 eventos las 57 identidades se representan con 250 cajas. Se conserva una sola copia de cada proceso y flujo. El área pasa de 16 502 272 a 9 630 720 unidades cuadradas. Las métricas de cajas, invasiones y tramos compartidos dan cero en esas cuatro filas. Se miden rectángulos reservados, sin evaluar tipografía arbitraria.

Los controles geométricos adicionales son grafos de prueba, sin exigir la semántica completa de un programa DSL. En 50 eventos la estrella ya da cero cruces en canónico, la cadena por depósitos pasa de 31 a cero y el depósito compartido bidireccional mantiene cero. La cadena de procesos directos activa el trazado canónico y conserva 49 aristas y nueve cruces. Las conexiones directas entre eventos asincrónicos no son válidas en el perfil del compilador. En K3,3 la representación por celdas añade seis apariciones de depósitos y registra cero cruces frente a tres en canónico. Cambia el grafo visual al separar incidencias de un mismo nodo. No se trata de una incrustación plana de K3,3.

En Chromium con el panel ampliado, al recorrer celdas el texto SVG de 13 unidades mide 11.05, 11.05 y 13 píxeles CSS para anchos de 320, 768 y 1366. En la panorámica completa mide 0.68, 1.71 y 3.06. Reservar Fit para orientación. En pantallas estrechas hace falta desplazamiento horizontal. Se probó el retorno desde otra vista, la coincidencia de los 200 pares de extremos en SVG y la igualdad del JSON. Sin certificación académica ni ensayo con usuarios.

## GEO-08 · ADR12 · Detalle híbrido


[Mediciones híbridas](hybrid.json) con node benchmarks/hybrid.mjs --time, mediana de tres, Node 24.24 en Linux. El caso connected añade N−1 enlaces directos al corpus, skips añade retornos cada tres procesos desde el sexto índice aplicable. Los cuatro tamaños 30, 40, 50 y 100 en cadena conectada pasan respectivamente de 3495, 5984, 9133 y 34768 cruces canónicos a cero. En 50 con retornos quedan 76 frente a 9735. Para la cadena de 50, 193 apariciones adicionales y 249 flujos, 1652 × 12000 y 19.02 ms de mediana sin pintar. Una cadena directa pura ya compacta puede crecer en altura. Las áreas y tiempos no son garantía de legibilidad. El comando sin --time reproduce las 48 filas sin tiempos.

El [detalle de 50 pasos](../examples/detail50.dfd) es un archivo DSL balanceado que reproduce la incidencia conectada dentro de un único evento. Generador en benchmarks/detail.mjs. No cambia el perfil de comunicación de sucesos asincrónicos.
