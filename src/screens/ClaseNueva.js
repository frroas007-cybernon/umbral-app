import React from 'react';
import SesionRitual from '../components/SesionRitual';
import { claseDe } from '../clasesNuevas';

// Una clase de Yoga en silla o de Pranayama.
function ClaseNueva({ onNavigate, user, param }) {
  const d = claseDe(param);
  if (!d) return null;
  const { g, c, numero } = d;
  return (
    <SesionRitual
      onNavigate={onNavigate}
      user={user}
      tipo={g.tipo}
      sesionKey={c.slug}
      imagen={c.imagen}
      imagenPos="50% 45%"
      volverA={g.volverA}
      volverTexto={g.nombre}
      titulo={c.titulo}
      meta={`Clase ${numero} de ${g.clases.length}, ${c.nivel.toLowerCase()}, ${c.minutos} minutos`}
      desc={c.desc}
      chips={c.chips}
      guia={c.guia}
      aviso={c.aviso}
      proximamente
    />
  );
}

export default ClaseNueva;
