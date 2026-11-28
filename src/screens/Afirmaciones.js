import React from 'react';
import NavBar from '../components/NavBar';
import Programa from '../components/Programa';

const afirmaciones = [
  {
    id: 1,
    emoji: '🌊',
    titulo: 'Calma', imagen: '/ritual/calma.webp',
    duracion: '10 min',
    tipo: 'Libre',
    free: true,
    color: 'var(--mar)',
    videoId: 'AP5qWR0b7s8'
  },
 {
   id: 2,
   emoji: '🦁',
   titulo: 'Confianza',
   duracion: '12 min',
   tipo: 'Próximamente',
   free: false,
   color: 'var(--sol)'
 },
 {
   id: 3,
   emoji: '🌟',
   titulo: 'Abundancia',
   duracion: '15 min',
   tipo: 'Próximamente',
   free: false,
   color: 'var(--sol)'
 },
];

function Afirmaciones({ onNavigate, user }) {
  return (
    <div className="screen screen-programa">
      <div className="screen-content">

        <Programa
          onVolver={() => onNavigate('home')}
          seccion="afirmaciones"
          onIrSeccion={(k) => onNavigate(k)}
          nombre="Afirmaciones"
          imagen="/ritual/calma.webp"
          imagenPos="50% 40%"
          titulo="Reprograma tu subconsciente"
          subtitulo="Frases diseñadas para transformar tu mente desde adentro"
          unidad="sesiones"
          items={afirmaciones}
          singular="sesión"
          onAbrir={() => onNavigate('afirmacion-detalle')}
        />

      </div>

      <NavBar active="meditar" onNavigate={onNavigate} />
    </div>
  );
}

export default Afirmaciones;