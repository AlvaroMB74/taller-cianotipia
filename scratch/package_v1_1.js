const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log("Creando carpeta releases/v1.1...");
const targetDir = path.resolve(__dirname, '../releases/v1.1');
if (fs.existsSync(targetDir)) {
  fs.rmSync(targetDir, { recursive: true, force: true });
}
fs.mkdirSync(targetDir, { recursive: true });

const filesToCopy = [
  'index.html',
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
  }
}

const dirsToCopy = ['assets', 'css', 'js'];
for (const dir of dirsToCopy) {
  const src = path.resolve(__dirname, '..', dir);
  const dest = path.join(targetDir, dir);
  if (fs.existsSync(src)) {
    fs.cpSync(src, dest, { recursive: true });
  }
}

console.log("Archivos copiados con éxito a releases/v1.1.");

const zipFile = path.resolve(__dirname, '../releases/Taller_Cianotipia_v1.1.zip');
if (fs.existsSync(zipFile)) {
  fs.unlinkSync(zipFile);
}

console.log("Comprimiendo releases/Taller_Cianotipia_v1.1.zip...");
execSync(`powershell -NoProfile -Command "Compress-Archive -Path '${targetDir}\\*' -DestinationPath '${zipFile}'"`);

console.log("Paquete v1.1 creado exitosamente en:", zipFile);
