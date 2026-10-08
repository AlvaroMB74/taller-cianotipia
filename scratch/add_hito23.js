const fs = require('fs');
let doc = fs.readFileSync('DOCUMENTACION_PROCESO_CREATIVO.md', 'utf8');

const target = '## 💡 Claves Pedagógicas para la Formación Docente';

const hito23 = `### Hito 23: Espirógrafo Armónico Multi-Capa con Efecto Cinta, Epitrocoides y Rosetones Guilloché
- **Petición del Docente**:
  - Incrementar la vistosidad, riqueza cromática y dinamismo orgánico de las curvas espirográficas.
  - Incorporar superposición de múltiples curvas en diferentes colores, grosores variables en los trazos (efecto "cinta" caligráfica) y opciones visualmente atractivas manteniendo el rigor geométrico y la utilidad en cianotipia.

- **Diseño e Implementación Técnica**:
  1. **Tipologías Geométricas de Curvas**:
     - **1. Hipotrocoides (Rueda interior)**: Modela el rodamiento de una rueda menor dentro del aro guía ($R - r$), generando estrellas, lazos y pétalos interiores.
     - **2. Epitrocoides (Rueda exterior)**: Modela el rodamiento por el exterior ($R + r$), produciendo flores exuberantes y dalias gigantes.
     - **3. Rosetones Guilloché (Desfase armónico)**: Superpone ondas armónicas de fase angular $\Delta\phi$, emulando los grabados de seguridad de billetes y rosetones catedralicios antiguos.
  2. **Polifonía Espirográfica (1 a 4 Plumas Concéntricas)**:
     - Permite trazar simultáneamente de 1 a 4 curvas desfasadas en distancia radial de lápiz $d_i = d \cdot (1 - 0.16 \cdot i)$ y fase angular, asociando a cada pluma un color de la paleta temática ($C_1, C_2, C_3, C_4$).
  3. **Efectos Orgánicos de Trazo**:
     - **Efecto Cinta Caligráfica (\`ribbon\`)**: Modula el grosor del trazo en función del vector tangente y la orientación angular ($w(\theta) = w_{\\text{base}} \cdot (0.8 + 2.4\\sin^2(\\theta_{\\text{tang}} - 45^\\circ))$), creando la apariencia de una cinta de seda continua y fluida.
     - **Banda Doble Sombreada (\`double_ribbon\`)**: Genera un lazo tridimensional con bordes definidos y relleno traslúcido para veladuras fotográficas.
     - **Línea Fina Uniforme (\`uniform\`)**: Trazado geométrico puro de alta precisión.
  4. **Acabados Gráficos y Paleta Universal**:
     - Integración completa con el catálogo de 6 paletas cromáticas (\`rainbow\`, \`ocean\`, \`warm\`, \`neon\`, \`pastel\`, \`custom\`), modo *Degradado Continuo*, escala de grises para veladuras en Azul de Prusia y monocromo de alto contraste.

---

`;

if (!doc.includes('Hito 23')) {
  doc = doc.replace(target, hito23 + target);
  fs.writeFileSync('DOCUMENTACION_PROCESO_CREATIVO.md', doc, 'utf8');
  console.log('Added Hito 23 successfully.');
} else {
  console.log('Hito 23 already present.');
}
