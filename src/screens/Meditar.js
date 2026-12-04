import React from 'react';
import NavBar from '../components/NavBar';
import { trackEvent } from '../analytics';

// Todas las secciones en un solo lugar, ordenadas como el Método:
// del cuerpo a la respiración y de la respiración a la mente.
const GRUPOS = [
  {
    nombre: 'Cuerpo',
    items: [
      { titulo: 'Yoga', sub: '2 clases, de pie', screen: 'yoga', foto: '/ritual/yoga-clase-2-s.webp' },
      { titulo: 'Yoga en silla', sub: '3 clases, sentado', screen: 'silla', foto: '/ritual/yoga-clase-1-s.webp', nuevo: true },
    ],
  },
  {
    nombre: 'Respiración',
    items: [
      { titulo: 'Pranayama', sub: '3 clases en video, por nivel', screen: 'pranayama', foto: '/inicio/atardecer-s.webp', nuevo: true },
      { titulo: 'Respira ahora', sub: 'Guía en pantalla, 1 minuto, sin video', screen: 'respirar', foto: '/inicio/amanecer-s.webp' },
    ],
  },
  {
    nombre: 'Mente',
    items: [
      { titulo: 'Meditaciones', sub: '3 sesiones guiadas', screen: 'meditaciones', foto: '/ritual/observacion-s.webp' },
      { titulo: 'Afirmaciones', sub: 'Frases para la calma', screen: 'afirmaciones', foto: '/ritual/calma-s.webp' },
    ],
  },
];

function Chevron() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M9.5 5.5L16 12l-6.5 6.5" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ fill: 'none', stroke: 'currentColor' }} />
    </svg>
  );
}

function Meditar({ onNavigate }) {
  return (
    <div className="screen">
      <div className="screen-content meditar">
        <h1 className="meditar-titulo">Meditar</h1>
        <p className="meditar-sub">Elige por dónde empezar: el cuerpo, la respiración o la mente.</p>

        <button type="button" className="metodo-tarjeta-chica" onClick={() => { trackEvent('metodo_abierto', { desde: 'meditar' }); onNavigate('metodo'); }}>
          <span className="metodo-icono" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="26" height="26"><path d="M4 18h16M7 18a5 5 0 0 1 10 0M12 7v2M6.5 9.5l1.4 1.4M17.5 9.5l-1.4 1.4" strokeWidth="1.8" strokeLinecap="round" style={{ fill: 'none', stroke: 'currentColor' }} /></svg>
          </span>
          <span className="paso-info">
            <span className="paso-titulo">El Método Umbral</span>
            <span className="paso-meta">Arma tu práctica según tu tiempo</span>
          </span>
          <Chevron />
        </button>

        {GRUPOS.map((g) => (
          <section key={g.nombre} className="meditar-grupo" aria-label={g.nombre}>
            <h2 className="meditar-grupo-titulo">{g.nombre}</h2>
            <div className="recorrido">
              {g.items.map((it) => (
                <button key={it.titulo} type="button" className="paso" onClick={() => onNavigate(it.screen)}>
                  <img className="paso-foto" src={it.foto} alt="" loading="lazy" decoding="async" />
                  <span className="paso-info">
                    <span className="paso-titulo">{it.titulo}{it.nuevo && <span className="etiqueta-nuevo">Nuevo</span>}</span>
                    <span className="paso-meta">{it.sub}</span>
                  </span>
                  <Chevron />
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
      <NavBar active="meditar" onNavigate={onNavigate} />
    </div>
  );
}

export default Meditar;
