// Saca de la app instalada (Android e iOS) lo que no necesita llevar adentro.
// Audios y videos de historias se cargan desde umbralapp.lat (ver urlMedia en
// src/nativo.js); las páginas para compartir, las imágenes de vista previa, la
// página de financiamiento y las fotos originales solo sirven en la web.
// Se corre después de "npx cap sync": npm run nativo.
const fs = require('fs');
const path = require('path');

const raiz = path.join(__dirname, '..');
const destinos = ['android/app/src/main/assets/public', 'ios/App/App/public'];
const carpetas = ['historias', 'compartir', 'og', 'financiamiento'];
const archivos = ['financiamiento.html', 'yoga.png', 'yoga2.png', 'yoga3.png', 'yoga.jpg', 'yoga.jpeg'];
const sobra = (nombre) => nombre.endsWith('.mp3');

const peso = (dir) => {
  if (!fs.existsSync(dir)) return 0;
  return fs.readdirSync(dir, { withFileTypes: true }).reduce((t, e) => {
    const p = path.join(dir, e.name);
    return t + (e.isDirectory() ? peso(p) : fs.statSync(p).size);
  }, 0);
};
const mb = (b) => `${(b / 1048576).toFixed(1)} MB`;

for (const rel of destinos) {
  const dir = path.join(raiz, rel);
  if (!fs.existsSync(dir)) continue;
  const antes = peso(dir);
  for (const c of carpetas) fs.rmSync(path.join(dir, c), { recursive: true, force: true });
  for (const a of archivos) fs.rmSync(path.join(dir, a), { force: true });
  for (const a of fs.readdirSync(dir)) if (sobra(a)) fs.rmSync(path.join(dir, a), { force: true });
  console.log(`${rel}: ${mb(antes)} → ${mb(peso(dir))}`);
}
