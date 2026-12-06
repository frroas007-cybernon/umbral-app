import { pathDe } from './routes';
import { trackEvent } from './analytics';
import { esNativo, compartirNativo, compartirVideoNativo, urlMedia } from './nativo';

// Historias del Inicio: un clip vertical corto de cada práctica y, al final,
// el botón para ir a la clase completa. "Respirar" no es un video: es una
// respiración guiada animada sobre la foto del momento del día.
export const HISTORIAS = [
  { id: 'respiracion', foto: '/ritual/imaginacion-s.webp', nombre: 'Respirar', titulo: 'Respiración, la base de todo', sub: 'Meditación guiada, 11 min', video: '/historias/respiracion-la-base-de-todo.mp4', poster: '/historias/respiracion-la-base-de-todo.webp', screen: 'sesion', param: 1 },
  { id: 'imaginacion', foto: '/ritual/respiracion-s.webp', nombre: 'Purificar', titulo: 'Imaginación que purifica', sub: 'Meditación guiada, 15 min', video: '/historias/imaginacion-que-purifica.mp4', poster: '/historias/imaginacion-que-purifica.webp', screen: 'sesion', param: 2 },
  { id: 'observacion', foto: '/ritual/observacion-s.webp', nombre: 'Observar', titulo: 'Observación que libera', sub: 'Meditación guiada, 18 min', video: '/historias/observacion-que-libera.mp4', poster: '/historias/observacion-que-libera.webp', screen: 'sesion', param: 3 },
  { id: 'calma', foto: '/ritual/calma-s.webp', nombre: 'Calma', titulo: 'Afirmaciones para la calma', sub: 'Afirmaciones, 10 min', video: '/historias/calma.mp4', poster: '/historias/calma.webp', screen: 'afirmacion-detalle', param: null },
  { id: 'yoga-1', foto: '/ritual/yoga-clase-1-s.webp', nombre: 'Yoga', titulo: 'Conecta con tu cuerpo', sub: 'Clase de yoga, 11 min', video: '/historias/conecta-con-tu-cuerpo.mp4', poster: '/historias/conecta-con-tu-cuerpo.webp', screen: 'yoga-detalle', param: 1 },
  { id: 'yoga-2', foto: '/ritual/yoga-clase-2-s.webp', nombre: 'Yoga', titulo: 'Movimiento que libera', sub: 'Clase de yoga, 13 min', video: '/historias/movimiento-que-libera.mp4', poster: '/historias/movimiento-que-libera.webp', screen: 'yoga-detalle', param: 2 },
  { id: 'yoga-3', foto: '/ritual/yoga-clase-3-s.webp', nombre: 'Yoga', titulo: 'Equilibrio que sostiene', sub: 'Clase de yoga, 12 min', video: '/historias/equilibrio-que-sostiene.mp4', poster: '/historias/equilibrio-que-sostiene.webp', screen: 'yoga-detalle', param: 3 },
  { id: 'un-minuto', nombre: '1 minuto', titulo: 'Un minuto para respirar', sub: 'Respiración guiada, 1 min', respiracion: true, screen: 'respirar', param: null },
];

export const historiaDe = (screen, param) =>
  HISTORIAS.find((h) => h.video && h.screen === screen && (h.param ?? null) === (param ?? null)) || null;

export const enlaceDe = (h) => `https://www.umbralapp.lat${pathDe(h.screen, h.param)}`;

// El video de la historia se descarga antes, para que al tocar "Compartir"
// el menú del teléfono se abra en el mismo toque (Safari lo exige).
const archivos = new Map();
export function prepararArchivo(h) {
  if (!h || !h.video || archivos.has(h.id)) return;
  // Versión para compartir: 9:16, con la marca Umbral, el nombre de la
  // práctica y umbralapp.lat sobre el video.
  const promesa = fetch(urlMedia(h.video.replace('.mp4', '-compartir.mp4')))
    .then((r) => (r.ok ? r.blob() : Promise.reject(new Error('sin video'))))
    .then((blob) => { const f = new File([blob], `umbral-${h.id}.mp4`, { type: 'video/mp4' }); archivos.set(h.id, f); return f; })
    .catch(() => { archivos.delete(h.id); return null; });
  archivos.set(h.id, promesa);
}

// Comparte el clip vertical (para subirlo como historia de Instagram) con el
// enlace a la clase. Instagram no recibe el enlace desde el menú de compartir,
// así que antes se copia: se pega en el sticker de enlace.
// Devuelve 'compartido', 'copiado' o 'cancelado'.
export async function compartirHistoria(h, origen) {
  const url = enlaceDe(h);
  const texto = `${h.titulo}, en Umbral. Pruébala gratis: ${url}`;
  let copiado = false;
  try { await navigator.clipboard.writeText(url); copiado = true; } catch (e) { /* sin portapapeles */ }
  const archivo = archivos.get(h.id);
  const listo = archivo instanceof File ? archivo : null;
  trackEvent('historia_compartida', { historia: h.id, origen, con_video: Boolean(listo) });
  if (esNativo()) {
    try {
      if (listo) await compartirVideoNativo(listo, { title: h.titulo, text: texto });
      else await compartirNativo({ title: h.titulo, text: texto, url });
      return 'compartido';
    } catch (e) {
      return 'cancelado';
    }
  }
  try {
    if (listo && navigator.canShare && navigator.canShare({ files: [listo] })) {
      await navigator.share({ files: [listo], title: h.titulo, text: texto });
      return 'compartido';
    }
    if (navigator.share) {
      await navigator.share({ title: h.titulo, text: texto, url });
      return 'compartido';
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return 'cancelado';
  }
  if (!copiado) window.prompt('Copia este enlace:', url);
  return 'copiado';
}
