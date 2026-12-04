import { pathDe } from './routes';

// El Método Umbral: cuerpo, respiración y mente, en ese orden.
// Cada etapa tiene sus opciones; los planes eligen una por etapa según el tiempo.
export const ETAPAS = [
  {
    nombre: 'Cuerpo', ayuda: 'Sueltas la tensión acumulada',
    opciones: [
      { titulo: 'Despierta en tu silla', minutos: 10, screen: 'clase-nueva', param: 'yoga-en-silla/despierta-en-tu-silla' },
      { titulo: 'Conecta con tu cuerpo', minutos: 11, screen: 'yoga-detalle', param: 1 },
      { titulo: 'Espalda que descansa', minutos: 12, screen: 'clase-nueva', param: 'yoga-en-silla/espalda-que-descansa' },
      { titulo: 'Movimiento que libera', minutos: 13, screen: 'yoga-detalle', param: 2 },
    ],
  },
  {
    nombre: 'Respiración', ayuda: 'Calmas el sistema nervioso',
    opciones: [
      { titulo: 'Calma que vuelve', minutos: 5, screen: 'clase-nueva', param: 'pranayama/calma-que-vuelve' },
      { titulo: 'Equilibrio que respira', minutos: 8, screen: 'clase-nueva', param: 'pranayama/equilibrio-que-respira' },
      { titulo: 'Fuego interior', minutos: 12, screen: 'clase-nueva', param: 'pranayama/fuego-interior' },
    ],
  },
  {
    nombre: 'Mente', ayuda: 'Meditas con la mente ya quieta',
    opciones: [
      { titulo: 'Afirmaciones para la calma', minutos: 10, screen: 'afirmacion-detalle', param: null },
      { titulo: 'Respiración, la base de todo', minutos: 11, screen: 'sesion', param: 1 },
      { titulo: 'Imaginación que purifica', minutos: 15, screen: 'sesion', param: 2 },
      { titulo: 'Observación que libera', minutos: 18, screen: 'sesion', param: 3 },
    ],
  },
];

// Índices de la opción elegida en cada etapa.
export const PLANES = [
  { nombre: 'Corto', elegidas: [0, 0, 0] },
  { nombre: 'Medio', elegidas: [1, 1, 2] },
  { nombre: 'Profundo', elegidas: [3, 2, 3] },
];

export const pasosDe = (elegidas) => ETAPAS.map((e, i) => ({ etapa: e.nombre, ...e.opciones[elegidas[i]] }));
export const minutosDe = (elegidas) => pasosDe(elegidas).reduce((a, p) => a + p.minutos, 0);

// El método en curso vive en la sesión del navegador: qué pasos y en cuál vas.
const CLAVE = 'umbral_metodo';
export function guardarMetodo(elegidas, paso) {
  try { sessionStorage.setItem(CLAVE, JSON.stringify({ elegidas, paso })); } catch (e) { /* sin almacenamiento */ }
}
export function terminarMetodo() {
  try { sessionStorage.removeItem(CLAVE); } catch (e) { /* sin almacenamiento */ }
}
// Si la pantalla actual es el paso en curso del método, devuelve ese paso y el siguiente.
export function pasoActual(pathname) {
  try {
    const m = JSON.parse(sessionStorage.getItem(CLAVE) || 'null');
    if (!m) return null;
    const pasos = pasosDe(m.elegidas);
    const p = pasos[m.paso];
    if (!p || pathDe(p.screen, p.param) !== pathname) return null;
    return { ...m, numero: m.paso + 1, total: pasos.length, siguiente: pasos[m.paso + 1] || null };
  } catch (e) {
    return null;
  }
}
