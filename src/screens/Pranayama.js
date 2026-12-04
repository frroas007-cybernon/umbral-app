import React from 'react';
import NavBar from '../components/NavBar';
import Programa from '../components/Programa';
import { GRUPOS } from '../clasesNuevas';

const grupo = GRUPOS.pranayama;
const clases = grupo.clases.map((c) => ({
  id: c.slug, titulo: c.titulo, imagen: c.imagen, duracion: `${c.minutos} min, ${c.nivel.toLowerCase()}`, free: true,
}));

function Pranayama({ onNavigate }) {
  return (
    <div className="screen screen-programa">
      <div className="screen-content">
        <Programa
          onVolver={() => onNavigate('meditar')}
          volverTexto="Meditar"
          nombre="Pranayama"
          imagen="/inicio/atardecer.webp"
          imagenPos="50% 60%"
          titulo="Clases de respiración en video, en 3 niveles"
          subtitulo="Cambiar cómo respiras cambia cómo te sientes. Elige el nivel que tu cuerpo pide hoy"
          unidad="clases"
          singular="clase"
          items={clases}
          onAbrir={(c) => onNavigate('clase-nueva', `pranayama/${c.id}`)}
        />
      </div>
      <NavBar active="meditar" onNavigate={onNavigate} />
    </div>
  );
}

export default Pranayama;
