# Taller de Cianotipia y Patrones Matemáticos (ESO)
## Guía Pedagógica y Catálogo de Patrones

Este documento recoge la fundamentación matemática, visual y técnica para la **primera sesión** del taller interdepartamental de Matemáticas, Plástica y Ciencias en Educación Secundaria Obligatoria (ESO).

---

## 1. Fundamentos del Taller

### 1.1. Conexión Arte, Matemáticas y Fotografía Histórica
En 1843, la botánica británica **Anna Atkins** publicó *Photographs of British Algae: Cyanotype Impressions*, considerado el primer libro de la historia ilustrado con fotografías. Atkins utilizó el proceso de cianotipia (inventado apenas un año antes por John Herschel) para registrar minuciosamente la arquitectura de algas y helechos.

Casi dos siglos después, conectamos ese origen con las **matemáticas contemporáneas**: la geometría fractal, la dinámica de sistemas, la geometría polar y la algorítmica elemental demuestran cómo la naturaleza y la belleza visual emergen de reglas formales sencillas.

### 1.2. Requisitos Técnicos del Negativo para Cianotipia
La cianotipia es un proceso fotográfico por contacto sensible a la luz ultravioleta (UV):
* **Zonas transparentes del acetato**: Dejan pasar la luz UV $\rightarrow$ el sensibilizador químico reacciona y se transforma en **Azul de Prusia intenso**.
* **Zonas negras de tinta/tóner**: Bloquean la luz UV $\rightarrow$ el químico no reacciona y se disuelve en el lavado con agua, dejando el **blanco del papel**.
* **Grosor de trazo mínimo**: Se recomienda un grosor de línea de al menos **0.5 mm** a escala real para garantizar que la dispersión de la luz no borre los detalles.
* **Margen A4**: El diseño debe dejar un margen perimetral de al menos 1.5 - 2 cm para sujetar el negativo con pinzas/cristal sin cubrir la imagen.

---

## 2. Las 6 Categorías Matemáticas

---

### Categoría 1: Fractales Geométricos Clásicos
*Conceptos clave de ESO: Recursión, autosemejanza, progresiones geométricas, proporciones y potencias.*

#### **Patrón Base: El Copo de Nieve de Koch**
Ideado en 1904 por el matemático sueco Helge von Koch, es uno de los primeros fractales descritos formalmente antes de que existieran los ordenadores.

##### ¿Cómo se construye paso a paso?
1. **Iteración 0**: Comenzamos con un triángulo equilátero.
2. **Iteración 1**: En cada uno de los 3 lados:
   - Se divide el segmento en tres partes iguales.
   - En el tercio central se levanta un nuevo triángulo equilátero más pequeño hacia afuera.
   - Se elimina la base del nuevo triangulito. Ahora tenemos una estrella de 6 puntas (12 lados).
3. **Iteración 2 a 4**: Se repite exactamente la misma regla en cada uno de los segmentos resultantes.

##### La paradoja matemática para explicar en clase:
* **Perímetro**: En cada paso, cada segmento se convierte en 4 segmentos de longitud $1/3$, por lo que la longitud total se multiplica por $4/3$. ¡En infinitos pasos, el perímetro es **infinito**!
* **Área**: Aunque el perímetro crece sin límite, el copo nunca se sale de una circunferencia circunscrita. ¡Tiene un perímetro infinito que encierra un **área finita**!

##### Opciones visuales para cianotipia:
* **Silueta sólida (Negativo lleno)**: El copo relleno de negro deja una joya/cristal de hielo blanca pura recortada sobre un océano azul Prusia.
* **Lineal / Filigrana**: Dibujando solo el contorno (con grosor calibrado), dejando pasar la luz por el interior para crear encajes geométricos.
* **Copo invertido (Anticopo de Koch)**: Los triángulos crecen hacia el interior en lugar de hacia el exterior.

#### **Patrones Complementarios de la Categoría 1:**
* **Triángulo de Sierpinski**: Subdivisión recurrente de triángulos equiláteros eliminando el triángulo central invertido. Conexión didáctica directa con las potencias de 3 y el Triángulo de Pascal (números impares).
* **Curva del Dragón (Heighway Dragon)**: Curva autosemejante que embaldosa el plano. Tiene la ventaja didáctica de poder construirse físicamente en el aula antes de la app doblando una tira de papel repetidamente por la mitad y desplegando los pliegues a $90^\circ$.

---

### Categoría 2: Fractales de Ramificación y Naturaleza
*Conceptos clave de ESO: Sistemas dinámicos, probabilidad, transformaciones afines en el plano (rotación, traslación, escala) y modelado botánico.*

#### **Patrón Base: El Helecho de Barnsley**
Descrito en 1988 por el matemático británico Michael Barnsley en su libro *Fractals Everywhere*. Es el homenaje definitivo a Anna Atkins: una hoja vegetal de realismo asombroso generada puramente mediante cuatro fórmulas matemáticas.

##### ¿Cómo funciona? (El "Juego del Caos"):
Un punto parte de las coordenadas $(0, 0)$. En cada turno, se lanza un dado trucado que elige una de 4 transformaciones geométricas afines:
1. **Tallo principal (1% de probabilidad)**: Aplasta el punto hacia el eje vertical para formar el tallo base.
2. **Foliolos sucesivos más pequeños (85% de probabilidad)**: Escala la figura al 85%, la gira unos grados y la desplaza hacia arriba (genera el cuerpo del helecho).
3. **Rama lateral izquierda (7% de probabilidad)**: Escala al 30%, rota a la izquierda y traslada.
4. **Rama lateral derecha (7% de probabilidad)**: Escala al 30%, rota a la derecha y traslada.

Tras iterar decenas de miles de puntos rápidamente, la silueta emerge como por arte de magia.

##### Conexión didáctica en ESO:
* Rompe el mito de que las matemáticas son solo figuras rígidas o líneas rectas.
* Ilustra la **probabilidad compuesta** y cómo reglas deterministas con componente aleatorio modelan el crecimiento biológico.

##### Opciones visuales para cianotipia:
* **Densidad de puntos / Efecto fotográfico**: Al agrupar millones de puntos, las zonas densas (raquis y nervaduras) bloquean totalmente la luz, mientras que las puntas de los foliolos crean una delicada neblina translúcida que en cianotipia genera ricos medios tonos de azul.
* **Variaciones de especie**: Modificando ligeramente los coeficientes de las matrices se obtienen diferentes especies reales: *Helecho común*, *Helecho de Culcita*, o *Árbol fractal cíclico*.

#### **Patrones Complementarios de la Categoría 2:**
* **Árbol Fractal Binario / Árbol de Pitágoras**: Un tronco se divide en dos ramas con un ángulo $\alpha$ y una proporción de reducción $r$, repitiéndose en cada nivel. Muy visual para entender progresiones geométricas ($1 \rightarrow 2 \rightarrow 4 \rightarrow 8 \rightarrow 2^n$ ramas).
* **L-Systems (Gramáticas de Lindenmayer)**: Reescritura formal de símbolos (tipo *Turtle Graphics* de Logo). Muy potente para introducir nociones de algorítmica y programación.

---

### Categoría 3: Geometría Polar y Armónica
*Conceptos clave de ESO: Trigonometría elemental (seno/coseno), relaciones de engranajes, circunferencias, divisibilidad (MCD y MCM), y simetría radial.*

#### **Patrón Base: Curvas Espirográficas (Hipotrocoides y Epitrocoides)**
Simulan el juguete clásico del espirógrafo: una rueda dentada circular pequeña de radio $r$ rueda sin resbalar por el interior (hipotrocoide) o por el exterior (epitrocoide) de un aro circular fijo de radio $R$, con un lápiz situado a una distancia $d$ de su centro.

##### Las ecuaciones paramétricas (simplificadas visualmente):
$$x(\theta) = (R - r)\cos(\theta) + d\cos\left(\frac{R - r}{r}\theta\right)$$
$$y(\theta) = (R - r)\sin(\theta) - d\sin\left(\frac{R - r}{r}\theta\right)$$

##### ¿Por qué es pedagógicamente brillante para ESO?
1. **La matemática del cierre de la curva**: ¿Cuántas vueltas tiene que dar el lápiz para volver al punto de partida exacto? La respuesta reside en la fracción irreducible $r/R$. El denominador indica el número de pétalos o cúspides, conectando directamente con el **Mínimo Común Múltiplo (MCM)** y la simplificación de fracciones.
2. **Experimentación visual inmediata**: Con solo deslizar el valor de $R$, $r$ o $d$, la figura pasa de ser una flor simple a una intrincada malla óptica o un mandala ceremonial.

##### Opciones visuales para cianotipia:
* **Mallas de hilo óptico**: La superposición continua de líneas nítidas crea un efecto de "guilloché" (como el de los billetes de banco de seguridad), que en cianotipia resulta fascinante, dejando ver el blanco del papel entrecruzado con vetas azules intensas.

#### **Patrones Complementarios de la Categoría 3:**
* **Filotaxis de Fibonacci (Espiral Áurea de Girasol)**: Distribución de puntos usando el ángulo áureo ($\approx 137.5^\circ$). Muestra la máxima eficiencia de empaquetamiento en la naturaleza y las espirales de semillas observables en margaritas y piñas de pino.
* **Rosas Polares ($r = a \cos(k\theta)$)**: Curvas armónicas de pétalos cerrados muy limpias y elegantes.

---

### Categoría 4: Autómatas Celulares 1D
*Conceptos clave de ESO: Lógica booleana (verdadero/falso), tablas de verdad, patrones en cuadrícula, sistemas binarios y emergencia de la complejidad.*

#### **Patrón Base: Autómata Elemental de Wolfram**
Popularizado por Stephen Wolfram en los años 80, demuestra que reglas locales extremadamente simples pueden generar desde orden cristalino estricto hasta caos aleatorio o estructuras fractales.

##### ¿Cómo funciona?
* Se parte de una fila horizontal de celdas (la primera fila tiene solo una celda negra en el centro o un patrón inicial).
* Para calcular el estado (blanco o negro) de una celda en la fila siguiente, la celda solo mira a sus **3 vecinas superiores**: la de arriba a la izquierda, la de arriba al centro y la de arriba a la derecha.
* Al haber 3 celdas binarias, hay $2^3 = 8$ combinaciones posibles. Una "regla" es simplemente la asignación de un resultado para cada una de esas 8 combinaciones (un número entre 0 y 255).

##### Las Reglas Estrella para ESO:
1. **Regla 90 (El puente con los fractales)**: Su regla lógica equivale a la operación *XOR* (o suma módulo 2) de sus vecinas laterales. El patrón que dibuja al descender es **idéntico al Triángulo de Sierpinski**. Conecta de golpe dos mundos aparentemente distintos (geometría y lógica digital).
2. **Regla 30 (La matemática de los caracoles marinos)**: A partir de una única celda genera un patrón aperiódico y caótico en el centro flanqueado por triángulos a la derecha. Es exactamente el patrón de pigmentación que la naturaleza dibuja en la concha del caracol marino *Conus textile*.
3. **Regla 110 (Complejidad y computación universal)**: Se demostró en el año 2000 que esta regla es Turing-completa (capaz de realizar cualquier cómputo computable).

##### Opciones visuales para cianotipia:
* **Estética Pixel-Art / Telar**: Crea composiciones en cuadrícula muy contemporáneas, recordando a bordados tradicionales o tejidos Jacquard en azul índigo y blanco.

---

---

### Categoría 5: Teselaciones del Plano (Mosaicos, Penrose y el Problema de Einstein)
*Conceptos clave de ESO: Ángulos interiores de polígonos regulares, suma de ángulos en un vértice ($360^\circ$), periodicidad vs aperiodicidad, proporción áurea $\phi$, cuasicristales e historia viva de las matemáticas contemporáneas.*

#### **Patrón Base: La Tesela Monotile Aperiódica 'El Sombrero' (The Hat - 2023)**
¡Un auténtico hito histórico en las matemáticas del siglo XXI! En marzo de 2023, David Smith (un aficionado apasionado de Yorkshire), junto a los matemáticos Craig S. Kaplan, Joseph Samuel Myers y Chaim Goodman-Strauss, resolvieron uno de los problemas abiertos más famosos de la geometría: el **"Problema de Einstein"** (un juego de palabras en alemán con *ein Stein*, que significa literalmente "una sola piedra/baldosa").

##### ¿Qué enigma resuelve y por qué revolucionó el mundo científico?
* En 1961, Hao Wang conjeturó si era posible embaldosar el plano de forma puramente aperiódica (cubrir una superficie infinita sin huecos ni solapes, pero de forma que **jamás se repita periódicamente por traslación**).
* Robert Berger demostró en 1966 que sí existía un conjunto aperiódico, ¡pero requería **20.426 baldosas distintas**!
* Con los años se redujo a 104, luego a 56, y en 1974 Roger Penrose asombró al mundo al lograrlo con solo **2 baldosas** (los rombos de Penrose).
* Durante casi 50 años, la pregunta permaneció sin respuesta: **¿Existe una ÚNICA figura plana capaz de embaldosar el plano exclusivamente de forma aperiódica?**
* En 2023, la respuesta demostrada fue rotunda: **SÍ, 'El Sombrero'**.

##### Su geometría:
* Es un polígono de 13 lados (una "polikita" formada por la unión de 8 deltas o cometas sobre una red hexagonal).
* Al juntarse, las piezas se encajan forzosamente formando macro-agrupaciones (supertile clusters) que crecen indefinidamente sin repetirse jamás.
* En la aplicación se puede explorar desde la tesela individual (Nivel 0), pasando por el parche de 4 teselas (Nivel 1), el de 77 teselas (Nivel 2) hasta el laberinto aperiódico de 526 teselas (Nivel 3).

##### Opciones visuales para cianotipia y didáctica:
* **Vista en Colores Vivos (Didáctico)**: Rellena cada tipo de polígono con colores vivos y contrastados (naranja para triángulos, verde para cuadrados, azul para hexágonos, magenta para octógonos, amarillo oro para dodecágonos y violeta para pentágonos; o paleta quiral para 'El Sombrero'). Permite a los alumnos identificar de inmediato en pantalla cómo encajan las piezas y sus configuraciones de vértices.
* **Solo bordes / contornos (Negativo Cianotipia)**: Dibuja las aristas y contornos limpios en blanco y negro de alto contraste, ideal para la impresión en transparencia A4 y posterior insolado químico.
* **Centroides geométricos**: Dibuja el centro de masas de cada tesela, revelando la estructura de red aperiódica oculta.

> [!NOTE]
> **Bloqueo automático de repeticiones en Teselaciones**: Dado que las teselaciones recubren por definición todo el plano de forma continua e infinita, los controles de cenefas, columnas o mallas 2D se bloquean automáticamente en esta categoría para evitar redundancias, manteniendo accesibles el encuadre libre (arrastre con ratón), zoom y escala de tesela.

---

#### **Patrones Complementarios de la Categoría 5:**

1. **Teselaciones Regulares con Figuras Únicas (Platón y Kepler)**:
   * Demostración matemática para ESO: Para que un polígono regular de $n$ lados tesele el plano por sí solo, su ángulo interior $\alpha = \frac{(n-2) \cdot 180^\circ}{n}$ debe dividir exactamente a $360^\circ$:
     * Triángulo ($n=3$): $\alpha = 60^\circ \implies 6$ triángulos por vértice ($6 \times 60^\circ = 360^\circ$).
     * Cuadrado ($n=4$): $\alpha = 90^\circ \implies 4$ cuadrados por vértice ($4 \times 90^\circ = 360^\circ$).
     * Hexágono ($n=6$): $\alpha = 120^\circ \implies 3$ hexágonos por vértice ($3 \times 120^\circ = 360^\circ$).
     * Pentágono ($n=5$): $\alpha = 108^\circ$, no divide a $360^\circ$ ($3 \times 108 = 324^\circ$, hueco de $36^\circ$). ¡Es imposible embaldosar el plano con pentágonos regulares!
   * Modos visuales: Vista en Colores Vivos diferenciados y Solo bordes/aristas para cianotipia.

2. **Las 8 Teselaciones Semirregulares Arquimedianas (Kepler, 1619) + El Cairo**:
   Johannes Kepler demostró en su obra *Harmonices Mundi* (1619) que existen exactamente **8 teselaciones semirregulares del plano euclídeo** formadas por más de un polígono regular donde cada vértice es idéntico:
   * **4.8.8 (Cuadrado Truncado)**: Octógonos y cuadrados ($90^\circ + 135^\circ + 135^\circ = 360^\circ$). Clásico de la arquitectura romana y mudéjar.
   * **3.6.3.6 (Trihexagonal / Red Kagome)**: Hexágonos y triángulos equiláteros alternados. Inspirado en el trenzado de bambú japonés y clave en física de materiales cuánticos.
   * **3.12.12 (Hexagonal Truncado)**: Grandes dodecágonos regulares que dejan huecos triangulares ($60^\circ + 150^\circ + 150^\circ = 360^\circ$).
   * **3.4.6.4 (Rhombitrihexagonal)**: En cada vértice confluyen un triángulo, un cuadrado, un hexágono y otro cuadrado ($60^\circ + 90^\circ + 120^\circ + 90^\circ = 360^\circ$).
   * **4.6.12 (Gran Rhombitrihexagonal / Truncado)**: Conexión perfecta de cuadrados, hexágonos y dodecágonos ($90^\circ + 120^\circ + 150^\circ = 360^\circ$).
   * **3.3.3.4.4 (Triangular Alargado)**: Bandas alternadas de cuadrados ortogonales y bandas zigzagueantes de triángulos equiláteros.
   * **3.3.4.3.4 (Cuadrado Chato / Snub Square)**: Cuadrados rotados 15° envueltos por una red continua de triángulos equiláteros; es una teselación quiral.
   * **3.3.3.3.6 (Trihexagonal Chato / Snub Hexagonal)**: Hexágonos regulares aislados rodeados por un mar de triángulos equiláteros en espiral quiral.
   * **Pentagonal de El Cairo (Dual de Snub Square)**: Aunque el pentágono regular no puede teselar el plano, este pentágono no regular equilátero sí lo consigue con 4 pentágonos por nodo.
   * Modos: Colores Vivos según el polígono (triángulo naranja, cuadrado verde, hexágono azul, octógono magenta, dodecágono oro, pentágono violeta) o Solo bordes para cianotipia.

3. **Teselación Cuasiperiódica de Penrose (Rombos Áureos P2/P3)**:
   * Diseñada por el físico matemático Sir Roger Penrose (Premio Nobel de Física 2020).
   * Combina dos rombos áureos: el **rombo grueso** (ángulos de $72^\circ$ y $108^\circ$) y el **rombo fino** (ángulos de $36^\circ$ y $144^\circ$).
   * Todas sus proporciones están gobernadas por el número áureo $\phi = \frac{1+\sqrt{5}}{2} \approx 1.618$.
   * Posee simetría rotacional quíntuple (orden 5). En 1984 llevó al descubrimiento de los **cuasicristales** en aleaciones metálicas (Premio Nobel de Química 2011 a Dan Shechtman).
   * Modos: Colores vivos diferenciando rombos gruesos (azul) y finos (ámbar), Solo bordes nítidos para cianotipia, o con los célebres **Arcos de Ammann**.

---

### Categoría 6: Cimática y Música (Patrones del Sonido)
*Conceptos clave de ESO: Ondas mecánicas y acústicas, interferencia constructiva y destructiva, nodos y antinodos, funciones armónicas, funciones de Bessel en coordenadas polares, ondas de Faraday en fluidos, intervalos de consonancia pitagórica y sinestesia color-sonido.*

#### **Patrón Base: Notas Musicales y Acordes (CymaScope en Agua)**
La técnica del **CymaScope** permite hacer visible el sonido imprimiendo la vibración acústica exacta de cada nota musical sobre una fina película circular de agua. La tensión superficial del agua y la aceleración vertical inducen ondas estacionarias capilares de Faraday y patrones cáusticos de luz con simetrías matemáticas únicas según la frecuencia fundamental y la envolvente armónica de cada nota:
* **Simetría Bilateral ($m=2$)**: Nota **La** (nota de referencia internacional, 440 Hz), manifestando 2 lóbulos principales elípticos.
* **Simetría Hexagonal ($m=6$)**: Notas **Mi**, **Fa** y **Si**, con geometrías cristalinas y flores de agua de 6 pétalos.
* **Simetría Octogonal ($m=8$)**: Notas **Do**, **Do#** y **Re**, desplegando rosetones góticos y estrellas radiantes de 8 puntas.
* **Simetría Concéntrica Pura ($m=0$)**: Nota **Re#**, caracterizada por anillos nodales esféricos de Faraday sin partición angular.
* **Simetría Decagonal ($m=10$)**: Notas **Sol**, **Sol#** y **La#**, con margaritas y coronas sónicas de 10 lóbulos entrelazados.
* **Simetría Dodecagonal ($m=12$)**: Nota **Fa#**, corona de alta vibración armónica con 12 pétalos finos.

##### Opciones en la aplicación:
1. **Modo Monofónico vs. Polifónico**: Generación de notas individuales o acordes completos (*Do Mayor*, *La Menor*, *Sol 7ª*, *Fa Mayor*, *Quinta Justa*, etc.) donde las ondas de cada nota interfieren armónicamente en el mismo cuenco de agua.
2. **Notación Musical Española**: Denominación tradicional estricta (*Do, Do#, Re, Re#, Mi, Fa, Fa#, Sol, Sol#, La, La#, Si*) acorde al currículo escolar de música.
3. **Relieve Volumétrico y Claroscuro (Crestas y Valles)**: Separación tonal continua en tres niveles (valles en sombra profunda, flancos ascendentes saturados y crestas nodales blancas hiperluminosas) que confiere profundidad tridimensional al agua.
4. **Psicodelia Armónica e Interferencia Cromática**: Mapeo vectorial de la interferencia armónica de acordes en un espacio de color espectral propio, donde las frecuencias consonantes originan coronas y rosetones con iridiscencias dinámicas.
5. **Síntesis de Audio Web Audio API en Tiempo Real**: Al activar la animación (`▶️ Animar`), los altavoces reproducen las frecuencias senoidales puras de la nota o acorde acompañadas de sobretonos cálidos, sosteniendo la vibración sonora al terminar el Paso 10 y realizando un suave desvanecimiento (*fade out*).
6. **Estilo CymaScope Azul de Prusia**: Reproduce la estética fotográfica original del agua iluminada, ideal para el revelado en cianotipia con crestas nodales blancas luminosas sobre fondo azul profundo.

#### **Patrones Complementarios de la Categoría 6:**
* **Placa de Chladni (Ondas Estacionarias 2D)**: Figuras acústicas descubiertas por Ernst Chladni (1787). Al frotar una placa metálica con un arco de violín, las partículas de arena son expulsadas de los antinodos y se concentran en las líneas nodales inmóviles. Incluye simulación estocástica de hasta 115.000 granos de arena, líneas vectoriales continuas con claroscuro cromático, isoclinas armónicas y síntesis sonora de placa metálica frotada con filtro de sobretonos.
* **Resonancia Circular & Cuenco Tibetano**: Ondas estacionarias en membranas circulares y cuencos tibetanos regidas por **funciones de Bessel de primer orden $J_m$**. Genera mandalas acústicos con anillos concéntricos y radios diametrales, complementados con rizos perimetrales de ondas de Faraday en gotas de agua, claroscuro volumétrico y síntesis sonora de cuenco tibetano con trémolo acústico natural.
* **Armonógrafo Musical (Intervalos de Pitágoras)**: Aparato del siglo XIX que traduce los intervalos musicales puros (Quinta justa 3:2, Octava 2:1, Cuarta justa 4:3, Tercera mayor 5:4 y Tríadas de acordes mayores) en filigranas caligráficas continuas mediante péndulos acoplados con amortiguamiento exponencial. Progresa didácticamente desde la primera órbita geométrica primordial ($T=3.5\text{ s}$) hasta el tapiz armónico completo con síntesis sonora de acordes puros.

---

### 2.7. Movimientos en el Plano y Composición Artística
*Conceptos clave de ESO: Vectores de traslación, giros o rotaciones con centro, simetría axial y radial, teselaciones y grupos de friso.*

La aplicación permite multiplicar y componer cualquier patrón matemático en el plano según 4 disposiciones fundamentales del currículo de geometría:
1. **Cenefa Horizontal (Friso 1D)**: Aplica traslaciones horizontales equidistantes $\vec{v} = (k \cdot \Delta x, 0)$. Con la opción de inversión alterna, las figuras rotan verticalmente de forma alterna (▲ ▼ ▲ ▼), produciendo frisos de simetría con deslizamiento (*glide reflection*).
2. **Cenefa Vertical (Columna 1D)**: Traslaciones verticales $\vec{v} = (0, k \cdot \Delta y)$ con inversión alterna para crear columnas rítmicas.
3. **Enlosado / Mosaico 2D (Tessellation)**: Red bidimensional $\vec{v} = (i \cdot \Delta x, j \cdot \Delta y)$ en cuadrícula $N \times N$.
   * **Inversión de filas alternas**: Las filas impares se invierten verticalmente ($y \to -y$). En figuras triangulares (Koch, Sierpinski), esto hace que los vértices superiores e inferiores queden **enfrentados en el centro de los triángulos**, creando una armonía de puntas y bases de alto impacto estético.
   * **Entrelazado al tresbolillo**: Desplaza las filas alternas medio paso horizontal para teselar el plano en panal o malla triangular isométrica.
   * **Calibración anti-solapamiento**: Las distancias $\Delta x$ y $\Delta y$ están calculadas a partir de las dimensiones envolventes reales de cada figura para que al 0% de separación no exista colisión ni superposición indeseada.
4. **Rosetón Radial (Mandala / Giros)**: Aplica rotaciones sucesivas de ángulo $\alpha = \frac{360^\circ}{N}$ alrededor del centro, con opción de simetría especular alterna para formar pares quirales.

---

## 3. Plan de la Sesión 1 (Patrones por Autorrepetición e Impresión)

| Tiempo | Actividad | Objetivo de aprendizaje |
| :--- | :--- | :--- |
| **00 - 15 min** | **Introducción a los Patrones por Autorrepetición**: Concepto de regla iterativa, autosemejanza y generación de complejidad a partir de reglas simples. Demostración interactiva en proyector con la App. | Comprensión del concepto matemático nuclear y motivación. |
| **15 - 30 min** | **Recorrido por las 5 Familias en la App**: Visualización de los patrones base (Koch, Barnsley, Espirógrafo, Wolfram y la Tesela Monotile 'El Sombrero') y cómo se construyen paso a paso. | Elección informada de la familia por parte del alumno. |
| **30 - 65 min** | **Taller práctico en ordenadores (Linux)**: Cada alumno o pareja experimenta con los deslizadores, descubre cómo influyen los parámetros, personaliza su diseño único y añade su firma/grupo. | Investigación activa, creatividad y experimentación personal. |
| **65 - 75 min** | **Revisión del Negativo**: Control de grosor de trazo, contraste binario puro (B/N) y previsualización de cianotipia (azul Prusia). | Control de calidad técnico antes de enviar a tóner/acetato. |
| **75 - 90 min** | **Impresión en Transparencia A4**: Impresión de los negativos en acetato mediante la función de impresión calibrada de la app para dejarlos listos para la sesión 2. | Materialización física del negativo. |

---

## 4. Requisitos de la Aplicación Web del Taller

Para que la experiencia en el aula sea fluida con los alumnos, la aplicación:
1. **Funciona en cualquier navegador** (sin instalaciones complejas ni cuentas de usuario, compatible 100% con Linux escolar abriendo directamente `index.html`).
2. **Integra selector para las 6 categorías**:
   - Pestaña 1: Teselaciones del Plano (Monotile 'El Sombrero' 2023, Regulares, Semirregulares y Penrose).
   - Pestaña 2: Espirógrafo & Polares (Trocoides, Girasol y Rosa Polar).
   - Pestaña 3: Fractales Geométricos (Copo de Koch, Sierpinski y Dragón).
   - Pestaña 4: Patrones de Ramificación (Helecho de Barnsley, Árbol y L-Systems).
   - Pestaña 5: Autómatas celulares (Stephen Wolfram, concha Conus textile).
   - Pestaña 6: Cimática & Música (Notas Musicales y Acordes CymaScope, Placa de Chladni, Cuencos de Bessel y Armonógrafo).
3. **Modo Didáctico de Construcción**: Un control deslizante ("Paso 1, Paso 2, Paso 3...") para ver cómo crece la figura desde el origen.
4. **Herramientas de negativo fotográfico**:
   - Invertir colores (Negro sobre transparente / Transparente sobre fondo negro).
   - Grosor de línea ajustable.
   - Encuadre interactivo arrastrando con el ratón (pan) y rueda de zoom.
   - Modos de composición: Friso 1D horizontal y vertical, malla 2D con inversión de filas alternas y rosetón radial.
   - Datos personalizados del alumno (nombre y grupo/curso) y escudo oficial del CPI Ponte Carreira.
5. **Botón "Imprimir en A4"**: Imprime directamente en acetato o guarda en PDF con calibración milimétrica a página completa.

