const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log("=== EMPAQUETANDO VERSIÓN 1.2 OFICIAL ===");

const targetDir = path.resolve(__dirname, '../releases/v1.2');
if (fs.existsSync(targetDir)) {
  console.log("Limpiando directorio releases/v1.2 existente...");
  fs.rmSync(targetDir, { recursive: true, force: true });
}
fs.mkdirSync(targetDir, { recursive: true });

const filesToCopy = [
  'index.html',
  'manifest.webmanifest',
  'Iniciar_Taller_Cianotipia.bat',
  'GEMINI.md',
  'DOCUMENTACION_PROCESO_CREATIVO.md',
  'Guia_Patrones_Taller_Cianotipia.md',
  'TABLA_VELADURAS_PATRONES.md'
];

for (const file of filesToCopy) {
  const src = path.resolve(__dirname, '..', file);
  const dest = path.join(targetDir, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
    console.log(`✓ Copiado: ${file}`);
  } else {
    console.warn(`⚠ Archivo no encontrado: ${file}`);
  }
}

const dirsToCopy = ['assets', 'css', 'js'];
for (const dir of dirsToCopy) {
  const src = path.resolve(__dirname, '..', dir);
  const dest = path.join(targetDir, dir);
  if (fs.existsSync(src)) {
    fs.cpSync(src, dest, { recursive: true });
    console.log(`✓ Copiada carpeta: ${dir}/`);
  }
}

console.log("Archivos base copiados con éxito a releases/v1.2.");

const zipFile = path.resolve(__dirname, '../releases/Taller_Cianotipia_v1.2.zip');
if (fs.existsSync(zipFile)) {
  fs.unlinkSync(zipFile);
}

console.log("Comprimiendo archivo releases/Taller_Cianotipia_v1.2.zip...");
execSync(`powershell -NoProfile -Command "Compress-Archive -Path '${targetDir}\\*' -DestinationPath '${zipFile}'"`);

const stats = fs.statSync(zipFile);
console.log(`✓ Paquete zip generado con éxito (${(stats.size / 1024).toFixed(1)} KB) en: ${zipFile}`);
console.log("=== EMPAQUETADO V1.2 COMPLETADO CON ÉXITO ===");
