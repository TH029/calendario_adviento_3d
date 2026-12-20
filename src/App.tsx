import { useCallback, useEffect, useRef, useState } from 'react';
import { getAdventDay, TOTAL_ADVENT_DAYS, type AdventDay } from './adventData';
import {
  formatProgressLabel,
  getOpenedCount,
  loadOpenedDays,
  openAllDays,
  openDay,
  resetDays,
  saveOpenedDays,
} from './adventState';
import { MusicBoxAudio } from './audioEngine';
import {
  createAdventHouseScene,
  type AdventSceneController,
} from './houseScene';

export default function App() {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<AdventSceneController | null>(null);
  const audioRef = useRef<MusicBoxAudio | null>(null);
  const openedRef = useRef<number[]>([]);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const [openedDays, setOpenedDays] = useState<number[]>(() => loadOpenedDays());
  const [activeDay, setActiveDay] = useState<AdventDay | null>(null);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  // Keep latest openedDays in ref for Raycaster callback
  useEffect(() => {
    openedRef.current = openedDays;
    sceneRef.current?.setOpenedDays(openedDays);
  }, [openedDays]);

  const handleWindowClick = useCallback((day: number) => {
    const next = openDay(openedRef.current, day);
    saveOpenedDays(next);
    setOpenedDays(next);
    setActiveDay(getAdventDay(day));
    audioRef.current?.playWindowChime();
  }, []);

  // Mount Three.js scene and audio engine once
  useEffect(() => {
    audioRef.current = new MusicBoxAudio();

    const host = canvasHostRef.current;
    if (host) {
      sceneRef.current = createAdventHouseScene(host, loadOpenedDays(), {
        onWindowClick: handleWindowClick,
        onWebGLUnavailable: () => setWebglUnavailable(true),
      });
    }

    return () => {
      sceneRef.current?.dispose();
      sceneRef.current = null;
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, [handleWindowClick]);

  // Close modal with Escape key and manage focus
  useEffect(() => {
    if (!activeDay) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveDay(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDay]);

  const handleToggleMusic = () => {
    if (!audioRef.current) return;
    const playing = audioRef.current.toggle();
    setMusicPlaying(playing);
  };

  const handleCenterView = () => {
    sceneRef.current?.resetCamera();
  };

  const handleOpenAll = () => {
    const all = openAllDays();
    saveOpenedDays(all);
    setOpenedDays(all);
    audioRef.current?.playWindowChime();
  };

  const handleReset = () => {
    const empty = resetDays();
    saveOpenedDays(empty);
    setOpenedDays(empty);
    setActiveDay(null);
  };

  const handleCloseModal = () => {
    setActiveDay(null);
  };

  const openedCount = getOpenedCount(openedDays);
  const progressText = formatProgressLabel(openedDays);

  return (
    <div
      className="app-shell"
      data-opened-count={openedCount}
      data-modal-open={activeDay ? 'true' : 'false'}
    >
      {/* Isolated WebGL canvas container */}
      <div
        ref={canvasHostRef}
        className="scene-canvas-host"
        aria-label="Escena 3D interactiva de la casita navideña rosada con 24 ventanitas"
      />

      {webglUnavailable && (
        <div className="webgl-fallback" role="alert">
          <div className="webgl-fallback-card">
            <h2 className="modal-title">Vista 3D no disponible</h2>
            <p className="modal-message">
              Tu navegador no permite iniciar WebGL en este momento. Intenta abrir
              la página en un navegador actualizado con aceleración gráfica.
            </p>
          </div>
        </div>
      )}

      {/* Minimalist Top Title & Counter */}
      <header className="top-header">
        <h1 className="app-title">Calendario de Adviento</h1>
        <p className="progress-line" aria-live="polite" data-testid="progress-label">
          <span>{progressText}</span>
          <span className="progress-sep" aria-hidden="true">·</span>
          <span className="progress-hint">Gira la casita y toca una ventana</span>
        </p>
      </header>

      {/* Compact Glassmorphism Action Bar */}
      <nav className="controls-dock" aria-label="Controles del calendario">
        <button
          type="button"
          className={`dock-btn${musicPlaying ? ' is-active' : ''}`}
          onClick={handleToggleMusic}
          aria-pressed={musicPlaying}
        >
          <span className="dock-btn-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
          </span>
          <span>Música</span>
        </button>

        <button
          type="button"
          className="dock-btn"
          onClick={handleCenterView}
        >
          <span className="dock-btn-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
            </svg>
          </span>
          <span>Centrar vista</span>
        </button>

        <button
          type="button"
          className="dock-btn"
          onClick={handleOpenAll}
        >
          <span className="dock-btn-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <path d="M12 3v18M3 12h18" />
            </svg>
          </span>
          <span>Abrir todas</span>
        </button>

        <button
          type="button"
          className="dock-btn dock-btn-reset"
          onClick={handleReset}
        >
          <span className="dock-btn-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </span>
          <span>Reiniciar</span>
        </button>
      </nav>

      {/* Frosted-Glass Day Card Modal — strictly hidden (display: none) until user clicks a window */}
      <div
        className={`modal-overlay${activeDay ? ' is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="advent-modal-title"
        aria-hidden={activeDay ? 'false' : 'true'}
        onClick={(e) => {
          if (e.target === e.currentTarget) handleCloseModal();
        }}
      >
        {activeDay && (
          <div className="modal-card">
            <button
              ref={closeBtnRef}
              type="button"
              className="modal-close-btn"
              onClick={handleCloseModal}
              aria-label="Cerrar tarjeta del día"
            >
              ×
            </button>

            <div className="modal-day-meta">
              <span className="modal-day-icon" aria-hidden="true">
                {activeDay.icon}
              </span>
              <span>
                Día {activeDay.day} de {TOTAL_ADVENT_DAYS}
              </span>
            </div>

            <h2 id="advent-modal-title" className="modal-title">
              {activeDay.title}
            </h2>

            <p className="modal-message">{activeDay.message}</p>

            <div className="modal-challenge">
              <p className="modal-challenge-label">Mini reto del día</p>
              <p className="modal-challenge-text">{activeDay.challenge}</p>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="modal-primary-btn"
                onClick={handleCloseModal}
              >
                Volver a la casita
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
