import React, { useState } from 'react';
import NavBar from '../components/NavBar';
import Volver from '../components/Volver';
import { trackEvent } from '../analytics';
import { ETAPAS, PLANES, pasosDe, minutosDe, guardarMetodo } from '../metodo';

// El Método Umbral: eliges cuánto tiempo tienes y la app arma la práctica,
// un paso de cuerpo, uno de respiración y uno de mente. Cada paso se puede cambiar.
function Metodo({ onNavigate }) {
  const [plan, setPlan] = useState(1);
  const [elegidas, setElegidas] = useState(PLANES[1].elegidas);
  const pasos = pasosDe(elegidas);

  const elegirPlan = (i) => {
    setPlan(i);
    setElegidas(PLANES[i].elegidas);
    trackEvent('metodo_tiempo', { plan: PLANES[i].nombre });
  };
  const cambiar = (etapa) => {
    const n = ETAPAS[etapa].opciones.length;
    setElegidas(elegidas.map((x, i) => (i === etapa ? (x + 1) % n : x)));
    setPlan(-1);
  };
  const comenzar = () => {
    trackEvent('metodo_comenzado', { minutos: minutosDe(elegidas) });
    guardarMetodo(elegidas, 0);
    onNavigate(pasos[0].screen, pasos[0].param);
  };

  return (
    <div className="screen">
      <div className="screen-content metodo">
        <div className="metodo-cabecera">
          <Volver texto="Inicio" onClick={() => onNavigate('home')} sobreFoto />
          <h1 className="metodo-titulo">El Método Umbral</h1>
          <p className="metodo-intro">Primero mueves el cuerpo, después ordenas la respiración y recién ahí meditas. Vas de lo más concreto a lo más sutil, y la mente llega sola a la quietud. Funciona aunque nunca hayas meditado.</p>
          <ol className="metodo-etapas">
            {ETAPAS.map((e, i) => (
              <li key={e.nombre}>
                <span className="metodo-etapa-num">{i + 1}</span>
                <span className="metodo-etapa-nombre">{e.nombre}</span>
                <span className="metodo-etapa-ayuda">{e.ayuda}</span>
              </li>
            ))}
          </ol>
        </div>

        <h2 className="section-title">¿Cuánto tiempo tienes?</h2>
        <div className="metodo-tiempos" role="group" aria-label="Tiempo disponible">
          {PLANES.map((p, i) => (
            <button key={p.nombre} type="button" aria-pressed={plan === i} onClick={() => elegirPlan(i)}>
              <span className="metodo-tiempo-min">{minutosDe(p.elegidas)} min</span>
              <span className="metodo-tiempo-nombre">{p.nombre}</span>
            </button>
          ))}
        </div>

        <h2 className="section-title">Tu práctica de hoy</h2>
        <ol className="recorrido metodo-pasos">
          {pasos.map((p, i) => (
            <li key={p.etapa} className="paso metodo-paso">
              <span className={`metodo-paso-num etapa-${i}`}>{i + 1}</span>
              <span className="paso-info">
                <span className="paso-meta">{p.etapa}, {p.minutos} min</span>
                <span className="paso-titulo">{p.titulo}</span>
              </span>
              <button type="button" className="metodo-cambiar" onClick={() => cambiar(i)} aria-label={`Cambiar ${p.etapa.toLowerCase()}`}>Cambiar</button>
            </li>
          ))}
        </ol>

        <button type="button" className="btn-main metodo-comenzar" onClick={comenzar}>
          Comenzar el método, {minutosDe(elegidas)} min
        </button>
        <p className="metodo-nota">Al terminar cada parte, la app te lleva a la siguiente.</p>
      </div>
      <NavBar active="meditar" onNavigate={onNavigate} />
    </div>
  );
}

export default Metodo;
