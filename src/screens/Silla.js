import React from 'react';
import NavBar from '../components/NavBar';
import Programa from '../components/Programa';
import { GRUPOS } from '../clasesNuevas';

const grupo = GRUPOS['yoga-en-silla'];
const clases = grupo.clases.map((c) => ({
  id: c.slug, titulo: c.titulo, imagen: c.imagen, duracion: `${c.minutos} min, ${c.nivel.toLowerCase()}`, free: true,
}));

function Silla({ onNavigate }) {
  return (
    <div className="screen screen-programa">
      <div className="screen-content">
        <Programa
          onVolver={() => onNavigate('meditar')}
          volverTexto="Meditar"
          nombre="Yoga en silla"
          imagen="/ritual/yoga-clase-2.webp"
          imagenPos="50% 40%"
          titulo="Yoga suave sin bajar al suelo"
          subtitulo="Para la oficina, para la casa o si tu cuerpo hoy pide ir con calma. Solo necesitas una silla firme"
          unidad="clases"
          singular="clase"
          items={clases}
          onAbrir={(c) => onNavigate('clase-nueva', `yoga-en-silla/${c.id}`)}
        />
      </div>
      <NavBar active="meditar" onNavigate={onNavigate} />
    </div>
  );
}

export default Silla;
