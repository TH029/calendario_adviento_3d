import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ADVENT_DAYS,
  ARTIST_GROUPS,
  getAdventDay,
  getSpotifySearchUrl,
  getYouTubeSearchUrl,
  TOTAL_ADVENT_DAYS,
  type AdventDay,
} from './adventData';
import {
  filterAdventDays,
  formatProgressLabel,
  getAdjacentDay,
  getOpenedCount,
  isDayFavorite,
  isDayOpened,
  loadFavoriteDays,
  loadOpenedDays,
  openAllDays,
  openDay,
  resetDays,
  saveFavoriteDays,
  saveOpenedDays,
  toggleFavoriteDay,
  type DayFilter,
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
  const drawerCloseBtnRef = useRef<HTMLButtonElement | null>(null);

  const [openedDays, setOpenedDays] = useState<number[]>(() => loadOpenedDays());
  const [favoriteDays, setFavoriteDays] = useState<number[]>(() =>
    loadFavoriteDays()
  );
  const [activeDay, setActiveDay] = useState<AdventDay | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dayFilter, setDayFilter] = useState<DayFilter>('all');
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  // Keep latest openedDays in ref for Raycaster callback and sync 3D shutters
  useEffect(() => {
    openedRef.current = openedDays;
    sceneRef.current?.setOpenedDays(openedDays);
  }, [openedDays]);

  const openLetterDay = useCallback(
    (day: number, options?: { focusScene?: boolean; closeDrawer?: boolean }) => {
      const next = openDay(openedRef.current, day);
      saveOpenedDays(next);
      setOpenedDays(next);
      setActiveDay(getAdventDay(day));
      if (options?.closeDrawer) {
        setDrawerOpen(false);
      }
      if (options?.focusScene) {
        sceneRef.current?.focusWindow(day);
      }
      audioRef.current?.playWindowChime();
    },
    []
  );

  const handleWindowClick = useCallback(
    (day: number) => {
      openLetterDay(day, { focusScene: false, closeDrawer: true });
    },
    [openLetterDay]
  );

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

  // Modal keyboard controls (Escape, ArrowLeft, ArrowRight) and initial focus
  useEffect(() => {
    if (!activeDay) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveDay(null);
      } else if (e.key === 'ArrowLeft') {
        openLetterDay(getAdjacentDay(activeDay.day, -1), { focusScene: true });
      } else if (e.key === 'ArrowRight') {
        openLetterDay(getAdjacentDay(activeDay.day, 1), { focusScene: true });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDay, openLetterDay]);

  // Drawer Escape handling and focus management
  useEffect(() => {
    if (!drawerOpen || activeDay) return;
    drawerCloseBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, activeDay]);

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

  const handleToggleFavorite = (day: number) => {
    setFavoriteDays((prev) => {
      const next = toggleFavoriteDay(prev, day);
      saveFavoriteDays(next);
      return next;
    });
  };

  const handleCloseModal = () => {
    setActiveDay(null);
  };

  const openedCount = getOpenedCount(openedDays);
  const progressText = formatProgressLabel(openedDays);

  const filteredDays = useMemo(
    () => filterAdventDays(ADVENT_DAYS, dayFilter, favoriteDays),
    [dayFilter, favoriteDays]
  );

  const activeIsFavorite = activeDay
    ? isDayFavorite(favoriteDays, activeDay.day)
    : false;

  const groupCounts = useMemo(
    () => ({
      all: TOTAL_ADVENT_DAYS,
      BTS: filterAdventDays(ADVENT_DAYS, 'BTS', []).length,
      'Chase Atlantic': filterAdventDays(ADVENT_DAYS, 'Chase Atlantic', []).length,
      'Latin Mafia': filterAdventDays(ADVENT_DAYS, 'Latin Mafia', []).length,
      favorites: favoriteDays.length,
    }),
    [favoriteDays.length]
  );

  return (
    <div
      className="app-shell"
      data-opened-count={openedCount}
      data-favorites-count={favoriteDays.length}
      data-modal-open={activeDay ? 'true' : 'false'}
      data-drawer-open={drawerOpen ? 'true' : 'false'}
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
            <p className="modal-letter">
              Tu navegador no permite iniciar WebGL en este momento, pero aún
              puedes leer las 24 cartas y canciones desde el botón «Cartas».
            </p>
            <button
              type="button"
              className="modal-primary-btn"
              onClick={() => setDrawerOpen(true)}
            >
              Ver las 24 cartas
            </button>
          </div>
        </div>
      )}

      {/* Minimalist Top Title & Counter */}
      <header className="top-header">
        <h1 className="app-title">Calendario de Adviento</h1>
        <p className="progress-line" aria-live="polite" data-testid="progress-label">
          <span>{progressText}</span>
          <span className="progress-sep" aria-hidden="true">
            ·
          </span>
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
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
          </span>
          <span>Música</span>
        </button>

        <button
          type="button"
          className={`dock-btn${drawerOpen ? ' is-active' : ''}`}
          onClick={() => setDrawerOpen((prev) => !prev)}
          aria-expanded={drawerOpen}
          data-testid="open-drawer-btn"
        >
          <span className="dock-btn-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 6h16M4 12h16M4 18h10" />
            </svg>
          </span>
          <span>Cartas</span>
        </button>

        <button
          type="button"
          className="dock-btn"
          onClick={handleCenterView}
        >
          <span className="dock-btn-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
            </svg>
          </span>
          <span className="dock-label-full">Centrar vista</span>
          <span className="dock-label-short">Centrar</span>
        </button>

        <button
          type="button"
          className="dock-btn"
          onClick={handleOpenAll}
        >
          <span className="dock-btn-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <path d="M12 3v18M3 12h18" />
            </svg>
          </span>
          <span className="dock-label-full">Abrir todas</span>
          <span className="dock-label-short">Todas</span>
        </button>

        <button
          type="button"
          className="dock-btn dock-btn-reset"
          onClick={handleReset}
        >
          <span className="dock-btn-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </span>
          <span>Reiniciar</span>
        </button>
      </nav>

      {/* Frosted-Glass Letters & Playlist Drawer (strictly hidden until toggled) */}
      <div
        className={`drawer-overlay${drawerOpen ? ' is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        aria-hidden={drawerOpen ? 'false' : 'true'}
        onClick={(e) => {
          if (e.target === e.currentTarget) setDrawerOpen(false);
        }}
      >
        {drawerOpen && (
          <aside className="drawer-panel">
            <div className="drawer-header">
              <div>
                <h2 id="drawer-title" className="drawer-title">
                  Cartas y canciones
                </h2>
                <p className="drawer-subtitle">
                  {openedCount} de {TOTAL_ADVENT_DAYS} abiertas ·{' '}
                  {favoriteDays.length} favoritas
                </p>
              </div>
              <button
                ref={drawerCloseBtnRef}
                type="button"
                className="icon-circle-btn"
                onClick={() => setDrawerOpen(false)}
                aria-label="Cerrar lista de cartas"
              >
                ×
              </button>
            </div>

            <div className="drawer-filters" role="tablist" aria-label="Filtrar por artista">
              <button
                type="button"
                role="tab"
                aria-selected={dayFilter === 'all'}
                className={`filter-tab${dayFilter === 'all' ? ' is-active' : ''}`}
                onClick={() => setDayFilter('all')}
              >
                Todas ({groupCounts.all})
              </button>
              {ARTIST_GROUPS.map((group) => (
                <button
                  key={group}
                  type="button"
                  role="tab"
                  aria-selected={dayFilter === group}
                  className={`filter-tab${dayFilter === group ? ' is-active' : ''}`}
                  onClick={() => setDayFilter(group)}
                >
                  {group} ({groupCounts[group]})
                </button>
              ))}
              <button
                type="button"
                role="tab"
                aria-selected={dayFilter === 'favorites'}
                className={`filter-tab${dayFilter === 'favorites' ? ' is-active' : ''}`}
                onClick={() => setDayFilter('favorites')}
              >
                Favoritas ({groupCounts.favorites})
              </button>
            </div>

            <div className="drawer-list" data-testid="drawer-day-list">
              {filteredDays.length === 0 ? (
                <div className="drawer-empty">
                  <p>Aún no has guardado cartas favoritas.</p>
                  <span>
                    Abre cualquier ventanita y toca el corazón para conservar tus
                    mensajes preferidos aquí.
                  </span>
                </div>
              ) : (
                filteredDays.map((entry) => {
                  const opened = isDayOpened(openedDays, entry.day);
                  const fav = isDayFavorite(favoriteDays, entry.day);
                  return (
                    <button
                      key={entry.day}
                      type="button"
                      className={`drawer-row${opened ? ' is-opened' : ''}`}
                      onClick={() =>
                        openLetterDay(entry.day, {
                          focusScene: true,
                          closeDrawer: true,
                        })
                      }
                      data-testid={`drawer-day-${entry.day}`}
                    >
                      <span className="drawer-row-num">
                        {String(entry.day).padStart(2, '0')}
                      </span>
                      <span className="drawer-row-body">
                        <span className="drawer-row-song">{entry.songTitle}</span>
                        <span className="drawer-row-artist">
                          {entry.songArtist} · {entry.dateLabel}
                        </span>
                      </span>
                      <span className="drawer-row-status" aria-label={fav ? 'Favorita' : opened ? 'Abierta' : 'Cerrada'}>
                        {fav && (
                          <svg
                            viewBox="0 0 24 24"
                            width="15"
                            height="15"
                            fill="#d4607e"
                            stroke="#d4607e"
                            strokeWidth="2"
                            aria-hidden="true"
                          >
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                          </svg>
                        )}
                        <span className="drawer-row-state-text">
                          {opened ? 'Abierta' : 'Abrir'}
                        </span>
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </aside>
        )}
      </div>

      {/* Frosted Glass Romantic Letter Modal — strictly hidden (display: none) until clicked */}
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
            <div className="modal-top-bar">
              <div className="modal-day-meta">
                <span>
                  Día {activeDay.day} de {TOTAL_ADVENT_DAYS}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeDay.dateLabel}</span>
              </div>

              <div className="modal-top-actions">
                <button
                  type="button"
                  className={`icon-circle-btn fav-btn${
                    activeIsFavorite ? ' is-favorited' : ''
                  }`}
                  onClick={() => handleToggleFavorite(activeDay.day)}
                  aria-pressed={activeIsFavorite}
                  aria-label={
                    activeIsFavorite
                      ? 'Quitar de favoritas'
                      : 'Guardar en favoritas'
                  }
                  data-testid="favorite-toggle-btn"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="17"
                    height="17"
                    fill={activeIsFavorite ? 'currentColor' : 'none'}
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </button>

                <button
                  ref={closeBtnRef}
                  type="button"
                  className="icon-circle-btn"
                  onClick={handleCloseModal}
                  aria-label="Cerrar tarjeta del día"
                >
                  ×
                </button>
              </div>
            </div>

            {/* Song pairing card */}
            <div className="modal-song">
              <div className="song-disc" aria-hidden="true">
                <span className="song-disc-center" />
              </div>
              <div className="song-meta">
                <span className="song-kicker">Canción del día</span>
                <p id="advent-modal-title" className="song-title">
                  {activeDay.songTitle}
                </p>
                <p className="song-artist">{activeDay.songArtist}</p>
              </div>
              <div className="song-links">
                <a
                  href={getSpotifySearchUrl(activeDay)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="song-link"
                  aria-label={`Escuchar ${activeDay.songTitle} en Spotify`}
                >
                  Spotify
                </a>
                <a
                  href={getYouTubeSearchUrl(activeDay)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="song-link"
                  aria-label={`Escuchar ${activeDay.songTitle} en YouTube`}
                >
                  YouTube
                </a>
              </div>
            </div>

            {/* Editorial serif pull-quote */}
            <blockquote className="modal-quote">“{activeDay.quote}”</blockquote>

            {/* Verbatim personal letter */}
            <p className="modal-letter">{activeDay.letter}</p>

            {/* Footer navigation */}
            <div className="modal-footer">
              <div className="modal-nav-group">
                <button
                  type="button"
                  className="modal-ghost-btn"
                  onClick={() =>
                    openLetterDay(getAdjacentDay(activeDay.day, -1), {
                      focusScene: true,
                    })
                  }
                  aria-label="Ver día anterior"
                >
                  ← Anterior
                </button>
                <button
                  type="button"
                  className="modal-ghost-btn"
                  onClick={() =>
                    openLetterDay(getAdjacentDay(activeDay.day, 1), {
                      focusScene: true,
                    })
                  }
                  aria-label="Ver día siguiente"
                >
                  Siguiente →
                </button>
              </div>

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
