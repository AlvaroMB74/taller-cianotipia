const fs = require('fs');
let doc = fs.readFileSync('DOCUMENTACION_PROCESO_CREATIVO.md', 'utf8');

const target = '## 💡 Claves Pedagógicas para la Formación Docente';

const hito22 = `### Hito 22: Reseteo Didáctico a Nivel Inicial (1 Tesela) al Cambiar de Pantalla en Teselados
- **Petición del Docente**:
  - Al cambiar de pantalla o seleccionar un patrón de teselación, el número de teselas / densidad debe inicializarse siempre en el paso base (1 tesela / nivel 1).

- **Diseño e Implementación Técnica**:
  - Se homogeneizó el parámetro \`defaultStep\` en todos los patrones de la categoría \`tessellation\` para que arranquen en su estado fundamental pedagógico:
    - **Monotile de Einstein**: Arranca en el \`Nivel 0\` (exactamente **1 tesela** individual aislada en el origen $(0,0)$).
    - **Teselaciones Regulares**: Arrancan en densidad 1.
    - **Teselaciones Semirregulares**: Arrancan en densidad 1.
    - **Penrose P2 (Cometas y Dardos)**: Arranca en el nivel inicial 1.
    - **Penrose P3 (Rombos Áureos)**: Arranca en el nivel inicial 1.
  - Esto permite al estudiante construir y observar la génesis del embaldosado paso a paso desde la figura elemental.

---

`;

if (!doc.includes('Hito 22')) {
  doc = doc.replace(target, hito22 + target);
  fs.writeFileSync('DOCUMENTACION_PROCESO_CREATIVO.md', doc, 'utf8');
  console.log('Added Hito 22 successfully.');
} else {
  console.log('Hito 22 already present.');
}
