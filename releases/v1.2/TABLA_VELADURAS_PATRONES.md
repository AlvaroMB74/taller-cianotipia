# Guía de Referencia Didáctica: Acabados Gráficos y Veladuras en Cianotipia

Esta tabla recoge la especificación técnica y didáctica de los 8 patrones con rellenos sólidos implementados en la aplicación del **Taller de Cianotipia Matemática (CPI Ponte Carreira)**.
Está concebida para ser integrada directamente en la interfaz de la aplicación (en forma de modal de ayuda, guía de laboratorio o panel didáctico para el alumnado).

---

## 📊 Tabla Comparativa de Patrones con Rellenos y Veladuras

| Categoría | Patrón | Selector | Opciones disponibles | Comportamiento del gris y veladura en cianotipia |
| :--- | :--- | :--- | :--- | :--- |
| **1. Teselaciones del Plano** | **Teselaciones Regulares** | `regFill` | • Vista en Colores Vivos (Visualización didáctica)<br>• **Escala de grises (Veladuras para cianotipia)**<br>• Solo bordes / aristas (Cianotipia B/N) | **Hexágonos**: 3 grises contrastados alternados ($25\%, 55\%, 85\%$).<br>**Cuadrados**: Damero de 2 grises ($30\%, 80\%$).<br>**Triángulos**: 3 grises contrastados ($22\%, 52\%, 85\%$).<br>*Contornos vectoriales al 100% de opacidad.* |
| **1. Teselaciones del Plano** | **8 Semirregulares + El Cairo** | `semiFill` | • Vista en Colores Vivos (Un color por figura)<br>• **Escala de grises (Veladuras para cianotipia)**<br>• Solo bordes / aristas (Cianotipia B/N) | **Densidad calibrada por polígono regular**:<br>• Triángulos: $22\%$ ($D \approx 0.11$, azul muy claro)<br>• Cuadrados: $42\%$ ($D \approx 0.24$, azul medio-claro)<br>• Pentágonos: $48\% / 72\%$ (alternancia en El Cairo)<br>• Hexágonos: $72\%$ ($D \approx 0.55$, azul intenso)<br>• Octógonos: $82\%$ ($D \approx 0.74$, azul profundo)<br>• Dodecágonos: $90\%$ ($D \approx 1.00$, azul noche) |
| **1. Teselaciones del Plano** | **Penrose P3 (Rombos Áureos)** | `penroseStyle` | • Vista en Colores Vivos (Rombos áureos)<br>• **Escala de grises (Veladuras para cianotipia)**<br>• Solo bordes / aristas (Cianotipia B/N)<br>• Arcos de Ammann (Bandas de cuasicristal) | Contraste marcado entre dos densidades de transmisión UV:<br>• **Rombos anchos** ($108^\circ/72^\circ$): $32\%$ opacidad.<br>• **Rombos estrechos** ($36^\circ/144^\circ$): $82\%$ opacidad.<br>Resalta la simetría quíntuple y cuasiperiódica. |
| **1. Teselaciones del Plano** | **Monotile "El Sombrero" (Einstein)** | `hatStyle` | • Vista en Colores Vivos (Visualización didáctica)<br>• **Escala de grises (Veladuras para cianotipia)**<br>• Solo bordes / contornos (Cianotipia B/N)<br>• Contorno con centroides geométricos | Secuencia cíclica de 4 densidades de gris ($20\%, 44\%, 68\%, 88\%$). Permite distinguir las teselas directas de las reflejadas enantiomorfas con bordes nítidos. |
| **2. Espirógrafo (Curvas Polares)** | **Filotaxis Áurea (Girasol)** | `sunflowerStyle` | • Puntos sólidos B/N (Clásico)<br>• **Escala de grises (Veladura radial para cianotipia)**<br>• Vista en Colores Vivos (Ángulo áureo)<br>• Solo anillos / bordes circulares | **Gradiente radial continuo** según la fórmula $r = c\sqrt{n}$:<br>Semillas del núcleo al $90\%$ de opacidad, degradando suavemente hacia el $22\%$ en la periferia, produciendo una corona de veladura solar. |
| **3. Fractales Geométricos** | **Copo de Nieve de Koch** | `kochStyle` | • Solo bordes / aristas (Cianotipia B/N)<br>• **Escala de grises (Veladura para cianotipia)**<br>• Silueta sólida opaca (B/N)<br>• Vista en Colores Vivos (Didáctica) | Relleno interior calibrado en gris medio fotográfico ($48\%$) enmarcado por el perímetro fractal exterior al 100% de tinta negra, destacando la paradoja del perímetro infinito con área finita. |
| **3. Fractales Geométricos** | **Triángulo de Sierpinski** | `sierpinskiStyle` | • Relleno sólido opaco (B/N clásico)<br>• **Escala de grises (Veladuras por rama para cianotipia)**<br>• Vista en Colores Vivos (Didáctica)<br>• Solo bordes / alambre (Cianotipia lineal) | Tres niveles tonales de veladura ($25\%, 55\%, 85\%$) asignados a los tres vértices o ramas del fractal (superior, inferior-izquierdo, inferior-derecho), confiriendo volumen tridimensional. |
| **5. Autómatas Celulares** | **Autómata 1D (Wolfram)** | `wolframStyle` | • Relleno sólido opaco (B/N clásico)<br>• **Escala de grises (Veladura temporal para cianotipia)**<br>• Vista en Colores Vivos (Gradiente espectral)<br>• Solo bordes / celdas huecas | **Gradiente temporal de exposición**:<br>Las primeras generaciones (parte superior) reciben una densidad del $90\%$, decayendo linealmente hasta el $25\%$ en las filas inferiores, simulando el paso del tiempo en la computación celular. |

---

## 🔬 Fundamento Físico-Químico para el Taller

1. **Exposición UV y Fotolito**:
   - En cianotipia, el fotolito se imprime sobre transparencia (acetato o poliéster translúcido).
   - Las zonas negras al 100% bloquean la radiación ultravioleta: la mezcla de citrato férrico amónico y ferricianuro potásico no reacciona $\to$ tras el lavado con agua, el papel queda blanco.
   - Las zonas transparentes permiten el paso total del UV $\to$ reacción química completa que produce **Azul de Prusia (hexacianoferrato férrico)** insoluble de máxima intensidad.
2. **El Papel de las Escalas de Grises (Veladuras)**:
   - Los grises intermedios bloquean sólo una fracción de la luz solar o lámpara UV.
   - La formación de Azul de Prusia es proporcional a la dosis de radiación recibida (ley de reciprocidad fotográfica), lo que genera **veladuras continuas de diversos tonos de azul**.
   - Los contornos de todas las figuras se mantienen al 100% de opacidad para que las aristas geométricas queden siempre nítidas y limpias como líneas blancas de reserva.
