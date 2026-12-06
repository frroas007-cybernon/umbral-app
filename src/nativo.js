import { Capacitor } from '@capacitor/core';

// Puentes con el teléfono cuando Umbral corre como app instalada (iOS o Android).
// En la web no se usan: ahí sirven navigator.share y el iframe normal de YouTube.
export const esNativo = () => Capacitor.isNativePlatform();

// Comparte texto y enlace con el menú del teléfono.
export async function compartirNativo({ title, text, url }) {
  const { Share } = await import('@capacitor/share');
  await Share.share({ title, text, url, dialogTitle: title });
}

// Comparte un video (un File del navegador): se guarda en la caché de la app
// y se abre el menú del teléfono con ese archivo.
export async function compartirVideoNativo(archivo, { title, text }) {
  const [{ Share }, { Filesystem, Directory }] = await Promise.all([
    import('@capacitor/share'),
    import('@capacitor/filesystem'),
  ]);
  const base64 = await new Promise((ok, mal) => {
    const lector = new FileReader();
    lector.onload = () => ok(String(lector.result).split(',')[1]);
    lector.onerror = () => mal(lector.error);
    lector.readAsDataURL(archivo);
  });
  const { uri } = await Filesystem.writeFile({ path: archivo.name, data: base64, directory: Directory.Cache });
  await Share.share({ title, text, files: [uri], dialogTitle: title });
}

// Audios y videos de historias no van dentro de la app instalada (la harían
// pesar más de 100 MB): ahí se cargan desde umbralapp.lat. En la web, igual que siempre.
export function urlMedia(ruta) {
  return esNativo() ? `https://www.umbralapp.lat${ruta}` : ruta;
}

// YouTube no reproduce videos incrustados en una app sin dirección web propia
// (iOS muestra "Error 153"). En la app instalada el video se carga a través de
// una página de umbralapp.lat, que sí tiene dirección web.
export function urlVideo(videoId, autoplay) {
  if (esNativo()) {
    return `https://www.umbralapp.lat/video.html?v=${encodeURIComponent(videoId)}${autoplay ? '&autoplay=1' : ''}`;
  }
  return `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1${autoplay ? '&autoplay=1' : ''}`;
}
