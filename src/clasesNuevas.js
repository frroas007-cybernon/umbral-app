// Yoga en silla y Pranayama: clases nuevas cuyo video todavía se está grabando.
// Mientras no tengan video, la clase muestra "El video llega pronto".
// Las fotos son provisorias (de otras clases) hasta tener las propias.

const CATY = { nombre: 'Caty', usuario: 'eres_masdeloquecrees', foto: '/ritual/guia-caty.webp' };
const FRANCISCO = { nombre: 'Francisco', usuario: 'franciscoroa.7', foto: '/ritual/guia-francisco.webp' };

export const GRUPOS = {
  'yoga-en-silla': {
    nombre: 'Yoga en silla',
    volverA: 'silla',
    tipo: 'yoga',
    clases: [
      {
        slug: 'despierta-en-tu-silla', titulo: 'Despierta en tu silla', minutos: 10, nivel: 'Suave',
        imagen: '/ritual/yoga-clase-1.webp', guia: CATY,
        desc: 'Cuello, hombros y columna en movimiento, sin pararte de la silla. La pausa perfecta en medio del trabajo para volver a sentir el cuerpo.',
      },
      {
        slug: 'espalda-que-descansa', titulo: 'Espalda que descansa', minutos: 12, nivel: 'Suave',
        imagen: '/ritual/yoga-clase-2.webp', guia: CATY,
        desc: 'Torsiones, inclinaciones laterales y apertura de pecho para aliviar la espalda que pasa el día sentada.',
      },
      {
        slug: 'raiz-y-equilibrio', titulo: 'Raíz y equilibrio', minutos: 15, nivel: 'Intermedia',
        imagen: '/ritual/yoga-clase-1.webp', guia: CATY,
        desc: 'La silla como apoyo para trabajar piernas, caderas y equilibrio, sentado y de pie, sin miedo a caer.',
      },
    ],
  },
  pranayama: {
    nombre: 'Pranayama',
    volverA: 'pranayama',
    tipo: 'respiracion',
    clases: [
      {
        slug: 'calma-que-vuelve', titulo: 'Calma que vuelve', minutos: 5, nivel: 'Suave',
        imagen: '/inicio/amanecer.webp', guia: FRANCISCO,
        chips: ['Respiración abdominal', 'Exhalación larga'],
        desc: 'Respiración abdominal y exhalaciones más largas que las inhalaciones, para calmar el sistema nervioso. Para cualquier persona, en cualquier momento.',
      },
      {
        slug: 'equilibrio-que-respira', titulo: 'Equilibrio que respira', minutos: 8, nivel: 'Intermedia',
        imagen: '/inicio/dia.webp', guia: FRANCISCO,
        chips: ['Nadi Shodhana', 'Ujjayi'],
        desc: 'Respiración alterna por las fosas nasales y respiración oceánica, para ordenar la mente y equilibrar la energía.',
      },
      {
        slug: 'fuego-interior', titulo: 'Fuego interior', minutos: 12, nivel: 'Intensa',
        imagen: '/inicio/atardecer.webp', guia: FRANCISCO,
        chips: ['Kapalabhati', 'Bhastrika', 'Retención del aire'],
        desc: 'Respiraciones de fuego, fuelle y retenciones del aire. Despierta todo el cuerpo y deja la mente clara.',
        aviso: 'No es para ti si estás embarazada, tienes presión alta, problemas al corazón, epilepsia, una cirugía reciente o crisis de pánico frecuentes. Hazla sentado y con el estómago vacío, nunca manejando ni en el agua. Si te mareas, vuelve a respirar normal.',
      },
    ],
  },
};

export function claseDe(param) {
  const [grupo, slug] = String(param || '').split('/');
  const g = GRUPOS[grupo];
  const c = g && g.clases.find((x) => x.slug === slug);
  return c ? { grupo, g, c, numero: g.clases.indexOf(c) + 1 } : null;
}
