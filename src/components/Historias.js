import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { HISTORIAS, prepararArchivo, compartirHistoria } from '../historias';
import { trackEvent } from '../analytics';
import { urlMedia } from '../nativo';

const VISTAS = 'umbral_historias_vistas';
const RESPIRAR_MS = 24000; // tres respiraciones de 4 s + 4 s

function leerVistas() {
  try { return new Set(JSON.parse(localStorage.getItem(VISTAS) || '[]')); } catch (e) { return new Set(); }
}
function guardarVista(id) {
  try {
    const v = leerVistas(); v.add(id);
    localStorage.setItem(VISTAS, JSON.stringify([...v]));
  } catch (e) { /* sin almacenamiento */ }
}
function barajar(lista) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Fila de círculos del Inicio. El orden es al azar en cada visita, con las
// historias que la persona aún no ve primero (como en Instagram).
function Historias({ onNavigate, fotoRespirar, sobreFoto = false }) {
  const [vistas, setVistas] = useState(leerVistas);
  const orden = useMemo(() => {
    const v = leerVistas();
    return [...barajar(HISTORIAS.filter((h) => !v.has(h.id))), ...barajar(HISTORIAS.filter((h) => v.has(h.id)))];
  }, []);
  const [abierta, setAbierta] = useState(null);

  const marcarVista = useCallback((id) => {
    guardarVista(id);
    setVistas(leerVistas());
  }, []);

  return (
    <>
      <div className={`historias ${sobreFoto ? 'historias-foto' : ''}`} role="list" aria-label="Historias">
        {orden.map((h, i) => (
          <button
            key={h.id}
            type="button"
            role="listitem"
            className={`historia-circulo ${vistas.has(h.id) ? 'vista' : ''}`}
            onClick={() => { setAbierta(i); trackEvent('historia_abierta', { historia: h.id, desde: 'fila' }); }}
            aria-label={`Ver la historia ${h.titulo}${vistas.has(h.id) ? ', ya vista' : ''}`}
          >
            <span className="historia-anillo">
              <img src={h.foto || fotoRespirar.replace('.webp', '-s.webp')} alt="" loading="lazy" decoding="async" />
            </span>
            <span className="historia-nombre">{h.nombre}</span>
          </button>
        ))}
      </div>
      {abierta !== null && createPortal(
        <Visor
          lista={orden}
          inicio={abierta}
          fotoRespirar={fotoRespirar}
          onVista={marcarVista}
          onCerrar={() => setAbierta(null)}
          onIr={(h) => {
            trackEvent('historia_a_clase', { historia: h.id });
            setAbierta(null);
            onNavigate(h.screen, h.param);
          }}
        />,
        document.body,
      )}
    </>
  );
}

// Visor a pantalla completa: toca a la derecha para avanzar, a la izquierda
// para volver, mantén apretado para pausar y desliza hacia abajo para cerrar.
function Visor({ lista, inicio, fotoRespirar, onVista, onCerrar, onIr }) {
  const [indice, setIndice] = useState(inicio);
  const [progreso, setProgreso] = useState(0);
  const [pausa, setPausa] = useState(false);
  const [sonido, setSonido] = useState(false);
  const [aviso, setAviso] = useState('');
  const video = useRef(null);
  const respirarInicio = useRef(0);
  const respirarAcumulado = useRef(0);
  const toque = useRef(null);
  const h = lista[indice];

  const siguiente = useCallback(() => {
    onVista(lista[indice].id);
    if (indice < lista.length - 1) setIndice(indice + 1);
    else onCerrar();
  }, [indice, lista, onVista, onCerrar]);
  const anterior = useCallback(() => { if (indice > 0) setIndice(indice - 1); }, [indice]);

  // Bloquea el desplazamiento del Inicio mientras el visor está abierto.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const tecla = (e) => {
      if (e.key === 'Escape') onCerrar();
      if (e.key === 'ArrowRight') siguiente();
      if (e.key === 'ArrowLeft') anterior();
    };
    window.addEventListener('keydown', tecla);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', tecla); };
  }, [onCerrar, siguiente, anterior]);

  useEffect(() => {
    setProgreso(0);
    setPausa(false);
    respirarAcumulado.current = 0;
    respirarInicio.current = performance.now();
    prepararArchivo(h);
    const sig = lista[indice + 1];
    if (sig && sig.poster) { const im = new Image(); im.src = sig.poster; }
  }, [indice]); // eslint-disable-line react-hooks/exhaustive-deps

  // Avance: el del video se lee de su tiempo; el de Respirar, del reloj.
  useEffect(() => {
    let raf;
    const paso = () => {
      if (h.respiracion) {
        if (!pausa) {
          const t = respirarAcumulado.current + (performance.now() - respirarInicio.current);
          const p = Math.min(1, t / RESPIRAR_MS);
          setProgreso(p);
          if (p >= 1) { siguiente(); return; }
        }
      } else if (video.current && video.current.duration) {
        setProgreso(video.current.currentTime / video.current.duration);
      }
      raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [h, pausa, siguiente]);

  useEffect(() => {
    const v = video.current;
    if (h.respiracion) {
      if (pausa) respirarAcumulado.current += performance.now() - respirarInicio.current;
      else respirarInicio.current = performance.now();
      return;
    }
    if (!v) return;
    if (pausa) v.pause();
    else v.play().catch(() => { /* el navegador puede pedir un toque */ });
  }, [pausa, h]);

  const alApretar = (e) => {
    toque.current = { x: e.clientX, y: e.clientY, t: Date.now() };
    setPausa(true);
  };
  const alSoltar = (e) => {
    const t = toque.current;
    toque.current = null;
    setPausa(false);
    if (!t) return;
    const dy = e.clientY - t.y;
    const dx = e.clientX - t.x;
    if (dy > 90 && Math.abs(dy) > Math.abs(dx)) { onCerrar(); return; }
    if (Date.now() - t.t > 350 || Math.abs(dx) > 30) return; // fue pausa o arrastre
    if (e.clientX < window.innerWidth * 0.33) anterior(); else siguiente();
  };

  const compartir = async (e) => {
    e.stopPropagation();
    setPausa(true);
    const r = await compartirHistoria(h, 'visor');
    if (r !== 'cancelado') {
      setAviso('Enlace copiado. En Instagram, pégalo con el sticker de enlace.');
      setTimeout(() => setAviso(''), 4000);
    }
    setPausa(false);
  };

  const fase = h.respiracion ? Math.floor((progreso * RESPIRAR_MS) / 4000) % 2 : 0;

  return (
    <div className="visor" role="dialog" aria-modal="true" aria-label={`Historia: ${h.titulo}`}>
      <div
        className="visor-escena"
        onPointerDown={alApretar}
        onPointerUp={alSoltar}
        onPointerCancel={() => { toque.current = null; setPausa(false); }}
        onContextMenu={(e) => e.preventDefault()}
      >
        {h.respiracion ? (
          <div className={`visor-respirar ${pausa ? 'en-pausa' : ''}`}>
            <img src={fotoRespirar} alt="" />
            <div className="visor-respirar-circulo" aria-hidden="true" />
            <div className="visor-respirar-texto" aria-live="polite">{fase === 0 ? 'Inhala' : 'Exhala'}</div>
          </div>
        ) : (
          <video
            key={h.id}
            ref={video}
            src={urlMedia(h.video)}
            poster={h.poster}
            autoPlay
            muted={!sonido}
            playsInline
            preload="auto"
            onEnded={siguiente}
            disablePictureInPicture
          />
        )}
        <div className="visor-velo" aria-hidden="true" />
      </div>

      <div className="visor-arriba">
        <div className="visor-barras" aria-hidden="true">
          {lista.map((x, i) => (
            <span key={x.id}><span style={{ transform: `scaleX(${i < indice ? 1 : i === indice ? progreso : 0})` }} /></span>
          ))}
        </div>
        <div className="visor-cabecera">
          <div className="visor-quien">
            <span className="visor-nombre">{h.titulo}</span>
            <span className="visor-sub">{h.sub}</span>
          </div>
          {!h.respiracion && (
            <button type="button" className="visor-icono" onClick={() => { setSonido(!sonido); trackEvent('historia_sonido', { activo: !sonido }); }} aria-label={sonido ? 'Silenciar' : 'Activar el sonido'}>
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" style={{ fill: 'currentColor' }} />
                {sonido
                  ? <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" strokeWidth="2" strokeLinecap="round" style={{ fill: 'none', stroke: 'currentColor' }} />
                  : <path d="M16 9.5l5 5M21 9.5l-5 5" strokeWidth="2" strokeLinecap="round" style={{ fill: 'none', stroke: 'currentColor' }} />}
              </svg>
            </button>
          )}
          <button type="button" className="visor-icono" onClick={onCerrar} aria-label="Cerrar">
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" strokeWidth="2.2" strokeLinecap="round" style={{ fill: 'none', stroke: 'currentColor' }} />
            </svg>
          </button>
        </div>
      </div>

      <div className="visor-abajo">
        {aviso && <div className="visor-aviso" role="status">{aviso}</div>}
        <div className="visor-acciones">
          <button type="button" className="visor-ir" onClick={() => onIr(h)}>
            {h.respiracion ? 'Respirar un minuto completo' : h.screen === 'yoga-detalle' ? 'Ver la clase completa' : 'Escuchar la práctica completa'}
          </button>
          {!h.respiracion && (
            <button type="button" className="visor-compartir" onClick={compartir} aria-label="Compartir como historia">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 13v5.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V13" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ fill: 'none', stroke: 'currentColor' }} />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Historias;
