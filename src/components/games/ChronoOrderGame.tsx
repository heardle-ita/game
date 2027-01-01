import {
  PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import Select, {
  ActionMeta,
  SingleValue,
  StylesConfig,
} from "react-select";
import { ChronoSong } from "../../types/interfaces/chronoSong";
import { SongOption } from "../../types/interfaces/options";
import { getList } from "../../services/spotifyService";
import { getChronoSongs } from "../../services/chronoService";
import {
  getCorrectInsertionIndex,
  isChronologicalInsertion,
  normalizeSongGuess,
} from "./chronoUtils";
import "./ChronoOrderGame.css";

const TOTAL_ERRORS = 5;
const STARTING_BONUSES = 3;

interface ChronoOrderGameProps {
  songs: ChronoSong[];
  accessToken: string;
  onBack: () => void;
}

type GuessOutcome = "correct" | "wrong" | "skipped";
type GamePhase =
  | "guess"
  | "first-reveal"
  | "position"
  | "position-result"
  | "result";

function shuffle<T>(values: T[]): T[] {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[randomIndex]] = [result[randomIndex], result[index]];
  }
  return result;
}

const selectStyles: StylesConfig<SongOption, false> = {
  control: (provided, state) => ({
    ...provided,
    backgroundColor: "white",
    color: "black",
    border: state.isFocused ? "1px solid #1E9102" : "1px solid black",
    boxShadow: state.isFocused ? "0 0 0 1px #1E9102" : "none",
    "&:hover": { borderColor: "#1E9102" },
  }),
  menu: (provided) => ({
    ...provided,
    backgroundColor: "white",
    color: "black",
  }),
  menuPortal: (provided) => ({ ...provided, zIndex: 2000 }),
  option: (provided, state) => ({
    ...provided,
    backgroundColor: state.isSelected
      ? "#1E9102"
      : state.isFocused
      ? "lightgreen"
      : "white",
    color: "black",
    border: "1px solid #4F4F4F",
  }),
  placeholder: (provided) => ({ ...provided, color: "black" }),
  input: (provided) => ({ ...provided, color: "black" }),
  singleValue: (provided) => ({ ...provided, color: "black" }),
};

function ChronoOrderGame({
  songs,
  accessToken,
  onBack,
}: ChronoOrderGameProps) {
  const [roundSongs, setRoundSongs] = useState(() => shuffle(songs));
  const [seenSongIds, setSeenSongIds] = useState(() => songs.map((song) => song.id));
  const [timeline, setTimeline] = useState<ChronoSong[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<GamePhase>("guess");
  const [revealedSong, setRevealedSong] = useState<ChronoSong | null>(null);
  const [guessOutcome, setGuessOutcome] = useState<GuessOutcome | null>(null);
  const [guess, setGuess] = useState<SongOption | null>(null);
  const [artistHintShown, setArtistHintShown] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOptions, setSearchOptions] = useState<SongOption[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [errors, setErrors] = useState(0);
  const [pendingLoss, setPendingLoss] = useState(false);
  const [bonuses, setBonuses] = useState(STARTING_BONUSES);
  const [won, setWon] = useState(false);
  const [correctlyPlacedSongIds, setCorrectlyPlacedSongIds] = useState<Set<string>>(
    () => new Set()
  );
  const [attemptedSongIds, setAttemptedSongIds] = useState<Set<string>>(
    () => new Set()
  );
  const [positionCorrect, setPositionCorrect] = useState<boolean | null>(null);
  const [isLoadingRound, setIsLoadingRound] = useState(false);
  const [roundLoadError, setRoundLoadError] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });
  const [dropIndex, setDropIndex] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const dragActiveRef = useRef(false);

  const currentSong = roundSongs[currentIndex];
  const displayedSong = phase === "guess" ? currentSong : revealedSong;

  useEffect(() => {
    const query = searchQuery.trim();
    if (phase !== "guess" || query.length < 3) {
      setSearchOptions([]);
      setIsSearching(false);
      return;
    }

    let isCurrentSearch = true;
    setIsSearching(true);
    const timeout = window.setTimeout(() => {
      getList(accessToken, query)
        .then((options) => {
          if (!isCurrentSearch) return;
          setSearchOptions(
            options.map((option) => {
              const separatorIndex = option.label.indexOf(" - ");
              return {
                ...option,
                value:
                  separatorIndex === -1
                    ? option.value
                    : option.label.slice(separatorIndex + 3),
              };
            })
          );
        })
        .catch((error: unknown) => {
          if (!isCurrentSearch) return;
          console.error("Chrono song search failed:", error);
          setSearchOptions([]);
        })
        .finally(() => {
          if (isCurrentSearch) setIsSearching(false);
        });
    }, 750);

    return () => {
      isCurrentSearch = false;
      window.clearTimeout(timeout);
    };
  }, [accessToken, phase, searchQuery]);

  const finishRound = (success: boolean) => {
    setWon(success);
    setPhase("result");
  };

  const handleGuess = () => {
    if (!currentSong || !guess) return;

    setArtistHintShown(false);
    setAttemptedSongIds((value) => new Set(value).add(currentSong.id));
    const isCorrect =
      normalizeSongGuess(guess.value) === normalizeSongGuess(currentSong.title);
    const outcome: GuessOutcome = isCorrect ? "correct" : "wrong";
    setGuessOutcome(outcome);
    setRevealedSong(currentSong);
    setGuess(null);
    setSearchQuery("");
    setIsPlaying(false);
    audioRef.current?.pause();

    if (isCorrect) {
      setBonuses((value) => value + 1);
    } else {
      const nextErrors = errors + 1;
      setErrors(nextErrors);
      setPendingLoss(nextErrors >= TOTAL_ERRORS);
    }

    if (timeline.length === 0) {
      setTimeline([currentSong]);
      setCorrectlyPlacedSongIds((value) => new Set(value).add(currentSong.id));
      setCurrentIndex((value) => value + 1);
      setPhase("first-reveal");
    } else {
      setPhase("position");
    }
  };

  const handleSkipGuess = () => {
    if (!currentSong || bonuses < 1) return;

    setArtistHintShown(false);
    setAttemptedSongIds((value) => new Set(value).add(currentSong.id));
    setBonuses((value) => value - 1);
    setGuessOutcome("skipped");
    setRevealedSong(currentSong);
    setGuess(null);
    setSearchQuery("");
    setIsPlaying(false);
    audioRef.current?.pause();

    if (timeline.length === 0) {
      setTimeline([currentSong]);
      setCorrectlyPlacedSongIds((value) => new Set(value).add(currentSong.id));
      setCurrentIndex((value) => value + 1);
      setPhase("first-reveal");
    } else {
      setPhase("position");
    }
  };

  const handleArtistHint = () => {
    if (!currentSong || bonuses < 1 || artistHintShown) return;
    setBonuses((value) => value - 1);
    setArtistHintShown(true);
  };

  const continueAfterFirstSong = () => {
    if (pendingLoss) {
      finishRound(false);
      return;
    }
    setRevealedSong(null);
    setGuessOutcome(null);
    setPhase("guess");
  };

  const completePlacement = (index: number, isCorrect: boolean) => {
    if (!currentSong || !revealedSong) return;

    setIsDragging(false);
    setDropIndex(null);

    const nextTimeline = [...timeline];
    const correctIndex = getCorrectInsertionIndex(timeline, revealedSong);
    nextTimeline.splice(isCorrect ? index : correctIndex, 0, revealedSong);
    setTimeline(nextTimeline);
    setPositionCorrect(isCorrect);

    if (!isCorrect) {
      const nextErrors = Math.min(errors + 1, TOTAL_ERRORS);
      setErrors(nextErrors);
      setPhase("position-result");
      return;
    }

    setCorrectlyPlacedSongIds((value) => new Set(value).add(revealedSong.id));
    setGuess(null);
    setSearchQuery("");
    setSearchOptions([]);

    if (pendingLoss) {
      finishRound(false);
      return;
    }

    const nextIndex = currentIndex + 1;
    setCurrentIndex(nextIndex);
    setRevealedSong(null);
    setGuessOutcome(null);
    if (nextIndex >= roundSongs.length) {
      finishRound(true);
    } else {
      setPhase("guess");
    }
  };

  const handlePosition = (index: number) => {
    if (!currentSong || !revealedSong) return;
    completePlacement(
      index,
      isChronologicalInsertion(timeline, revealedSong, index)
    );
  };

  const handleSkipPosition = () => {
    if (!currentSong || !revealedSong || bonuses < 1) return;
    setBonuses((value) => value - 1);
    completePlacement(
      getCorrectInsertionIndex(timeline, revealedSong),
      true
    );
  };

  const continueAfterPositionResult = () => {
    if (pendingLoss || errors >= TOTAL_ERRORS) {
      finishRound(false);
      return;
    }

    const nextIndex = currentIndex + 1;
    setCurrentIndex(nextIndex);
    setRevealedSong(null);
    setGuessOutcome(null);
    setPositionCorrect(null);
    setGuess(null);
    setSearchQuery("");
    setSearchOptions([]);
    if (nextIndex >= roundSongs.length) {
      finishRound(false);
    } else {
      setPhase("guess");
    }
  };

  const findDropIndex = (x: number, y: number): number | null => {
    const target = document.elementFromPoint(x, y) as HTMLElement | null;
    const dropTarget = target?.closest<HTMLElement>("[data-chrono-drop-index]");
    if (!dropTarget) return null;
    return Number(dropTarget.dataset.chronoDropIndex);
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (phase !== "position" || event.button !== 0) return;
    event.preventDefault();
    dragActiveRef.current = true;
    setIsDragging(true);
    setDragPosition({ x: event.clientX, y: event.clientY });
  };

  useEffect(() => {
    if (!isDragging) return;

    const handlePointerMove = (event: PointerEvent) => {
      if (!dragActiveRef.current) return;
      setDragPosition({ x: event.clientX, y: event.clientY });
      setDropIndex(findDropIndex(event.clientX, event.clientY));
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (!dragActiveRef.current) return;
      const index = findDropIndex(event.clientX, event.clientY);
      dragActiveRef.current = false;
      setIsDragging(false);
      setDropIndex(null);
      if (index !== null) handlePosition(index);
    };

    const handlePointerCancel = () => {
      dragActiveRef.current = false;
      setIsDragging(false);
      setDropIndex(null);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerCancel);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerCancel);
    };
  }, [isDragging, phase, currentSong, revealedSong, timeline]);

  const restartRound = async () => {
    setIsLoadingRound(true);
    setRoundLoadError("");
    try {
      const nextSongs = await getChronoSongs(accessToken, seenSongIds);
      setRoundSongs(shuffle(nextSongs));
      setSeenSongIds((value) => [...value, ...nextSongs.map((song) => song.id)]);
    } catch (error) {
      console.error("Chrono round reload failed:", error);
      setRoundLoadError(
        error instanceof Error
          ? error.message
          : "Impossibile caricare nuovi brani. Riprova tra poco."
      );
      setIsLoadingRound(false);
      return;
    }

    setTimeline([]);
    setCurrentIndex(0);
    setPhase("guess");
    setRevealedSong(null);
    setGuessOutcome(null);
    setGuess(null);
    setArtistHintShown(false);
    setSearchQuery("");
    setSearchOptions([]);
    setErrors(0);
    setPendingLoss(false);
    setBonuses(STARTING_BONUSES);
    setWon(false);
    setCorrectlyPlacedSongIds(new Set());
    setAttemptedSongIds(new Set());
    setPositionCorrect(null);
    setIsPlaying(false);
    setIsLoadingRound(false);
  };

  const orderedSongs = [...roundSongs].sort((first, second) =>
    first.year === second.year
      ? first.title.localeCompare(second.title)
      : first.year - second.year
  );

  return (
    <main className="chrono-game">
      <button
        className="game-back-link"
        type="button"
        onClick={onBack}
      >
        <svg
          className="game-back-icon"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="11 18 5 12 11 6" />
        </svg>
        <span>Torna ai giochi</span>
      </button>

      <header className="chrono-heading">
        <p className="chrono-eyebrow">LA NUOVA SFIDA MUSICALE</p>
        <h1>Ordine nel tempo</h1>
        <p>
          Indovina il brano e trascina il disco nel punto giusto della
          cronologia.
        </p>
      </header>

      <section className="chrono-status" aria-label="Stato della partita">
        <div className="chrono-counters">
          <div className="chrono-counter" aria-label={`${bonuses} bonus rimasti`}>
            <span className="chrono-counter-icon" aria-hidden="true">✦</span>
            <span><strong>{bonuses}</strong> bonus rimasti</span>
          </div>
          <div
            className="chrono-counter"
            aria-label={`${TOTAL_ERRORS - errors} errori rimasti su ${TOTAL_ERRORS}`}
          >
            <span className="chrono-lives" aria-hidden="true">
              {Array.from({ length: TOTAL_ERRORS }, (_, index) => (
                <span key={index} className={index < errors ? "is-used" : ""}>●</span>
              ))}
            </span>
            <span><strong>{TOTAL_ERRORS - errors} / {TOTAL_ERRORS}</strong> errori rimasti</span>
          </div>
          <div
            className="chrono-counter"
            aria-label={`${timeline.length} brani posizionati su 10`}
          >
            <span className="chrono-counter-done" aria-hidden="true">✔</span>
            <span><strong>{timeline.length} / 10 </strong> brani posizionati</span>
          </div>
        </div>
      </section>

      {phase !== "result" && displayedSong && (
        <section className="chrono-turn" aria-live="polite">
          <div className="chrono-step-heading">
            <span className="chrono-step-number">
              {phase === "guess" ? "01" : phase === "first-reveal" ? "02" : "02"}
            </span>
            <div>
              <p className="chrono-eyebrow">
                {phase === "guess"
                  ? "ASCOLTA E INDOVINA"
                  : phase === "first-reveal"
                  ? "PRIMO BRANO"
                  : "POSIZIONA IL DISCO"}
              </p>
              <h2>
                {phase === "guess"
                  ? "Che canzone è?"
                  : phase === "first-reveal"
                  ? "Il punto di partenza"
                  : "Trascina nella cronologia"}
              </h2>
            </div>
          </div>

          <div
            key={displayedSong.id}
            className={`chrono-record ${phase !== "guess" ? "is-revealed" : ""} ${phase === "position-result" && !positionCorrect ? "is-broken" : ""}`}
            data-outcome={guessOutcome || "unknown"}
          >
            <div
              className={`chrono-record-inner ${phase === "position" && isDragging ? "is-dragging" : ""} ${isPlaying ? "is-playing" : ""}`}
              role={phase === "position" ? "button" : undefined}
              tabIndex={phase === "position" ? 0 : undefined}
              aria-label={
                phase === "position"
                  ? `Trascina il disco di ${displayedSong.title}, anno nascosto`
                  : undefined
              }
              onPointerDown={handlePointerDown}
            >
              <div className="chrono-record-face chrono-record-front">
                <span
                  className={`chrono-record-center ${
                    phase === "guess" && artistHintShown ? "is-artist-hint" : ""
                  }`}
                >
                  {phase === "guess" && artistHintShown ? displayedSong.artist : "?"}
                </span>
              </div>
              <div className="chrono-record-face chrono-record-back">
                <span className="chrono-record-center chrono-record-info">
                  <span className="chrono-record-outcome">
                    {phase === "position-result" && !positionCorrect
                      ? "POSIZIONE ERRATA"
                      : guessOutcome === "correct"
                      ? "CORRETTO"
                      : guessOutcome === "wrong"
                      ? "SBAGLIATO"
                      : guessOutcome === "skipped"
                      ? "SALTATO"
                      : ""}
                  </span>
                  <strong>{displayedSong.title}</strong>
                  <small>{displayedSong.artist}</small>
                  <b>
                    {phase === "first-reveal" || phase === "position-result"
                      ? displayedSong.year
                      : "????"}
                  </b>
                </span>
              </div>
            </div>
          </div>

          {phase === "guess" && (
            <>
              <p className="chrono-hint">Hai un solo tentativo.</p>
              <audio
                ref={audioRef}
                className="chrono-audio"
                controls
                preload="none"
                src={displayedSong.audioUrl}
                aria-label="Anteprima del brano da indovinare"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
              >
                Il browser non supporta la riproduzione audio.
              </audio>
              <form
                className="chrono-guess-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  handleGuess();
                }}
              >
                <label className="chrono-sr-only" htmlFor="chrono-guess">
                  Titolo della canzone
                </label>
                <Select<SongOption, false>
                  inputId="chrono-guess"
                  aria-label="Titolo della canzone"
                  className="chrono-guess-select"
                  placeholder="La conosci? Cerca per artista/titolo"
                  noOptionsMessage={() =>
                    searchQuery.trim().length < 3
                      ? "Inserisci almeno 3 caratteri"
                      : "Nessuna corrispondenza"
                  }
                  loadingMessage={() => "Ricerca in corso..."}
                  options={searchOptions}
                  value={guess}
                  inputValue={searchQuery}
                  isLoading={isSearching}
                  isClearable
                  blurInputOnSelect
                  menuPlacement="top"
                  menuPortalTarget={document.body}
                  styles={selectStyles}
                  onChange={(
                    newValue: SingleValue<SongOption>,
                    _actionMeta: ActionMeta<SongOption>
                  ) => {
                    setGuess(newValue);
                    setSearchQuery("");
                  }}
                  onInputChange={(value, actionMeta) => {
                    if (actionMeta.action === "input-change") {
                      setSearchQuery(value);
                    }
                  }}
                />
                <div className="chrono-guess-actions">
                  <button
                    className="chrono-skip-button"
                    type="button"
                    disabled={bonuses < 1}
                    onClick={handleSkipGuess}
                  >
                    SALTA <span>(−1 bonus)</span>
                  </button>
                  <button
                    className="chrono-skip-button chrono-help-button"
                    type="button"
                    disabled={bonuses < 1 || artistHintShown}
                    aria-pressed={artistHintShown}
                    onClick={handleArtistHint}
                  >
                    AIUTO <span>(−1 bonus)</span>
                  </button>
                  <button type="submit" disabled={!guess}>
                    CONFERMA
                  </button>
                </div>
              </form>
            </>
          )}

          {phase === "first-reveal" && (
            <button
              className="chrono-primary-button"
              type="button"
              onClick={continueAfterFirstSong}
            >
              Continua
            </button>
          )}

          {(phase === "position" || phase === "position-result") && (
            <>
              <p className="chrono-hint">
                {phase === "position-result"
                  ? "Posizione sbagliata: il brano è stato inserito nel punto corretto della cronologia."
                  : "Trascina il disco nello spazio corretto. L’anno resta nascosto finché non confermi la posizione esatta."}
              </p>
              <div
                className="chrono-timeline-viewport"
                aria-label="Cronologia dal più vecchio al più recente"
              >
                <div className="chrono-timeline">
                  {timeline.map((song, index) => (
                    <div className="chrono-timeline-entry" key={song.id}>
                      {phase === "position" && (
                        <button
                          type="button"
                          className={`chrono-drop-zone ${dropIndex === index ? "is-drop-target" : ""}`}
                          data-chrono-drop-index={index}
                          onClick={() => handlePosition(index)}
                          aria-label={`Inserisci tra gli anni prima di ${song.year}, ${song.title}`}
                        >
                          <span>+</span>
                        </button>
                      )}
                      <article
                        className={`chrono-date-card chrono-date-card--${index % 5} ${
                          phase === "position-result" &&
                          !positionCorrect &&
                          revealedSong?.id === song.id
                            ? "is-placement-correction"
                            : ""
                        }`}
                      >
                        {phase === "position-result" &&
                          !positionCorrect &&
                          revealedSong?.id === song.id && (
                            <span className="chrono-placement-correction">
                              POSIZIONE CORRETTA
                            </span>
                          )}
                        <strong className="chrono-song-year">{song.year}</strong>
                        <span className="chrono-timeline-axis" aria-hidden="true" />
                        <strong className="chrono-song-title">{song.title}</strong>
                        <small className="chrono-song-artist">{song.artist}</small>
                      </article>
                    </div>
                  ))}
                  {phase === "position" && (
                    <button
                      type="button"
                      className={`chrono-drop-zone ${dropIndex === timeline.length ? "is-drop-target" : ""}`}
                      data-chrono-drop-index={timeline.length}
                      onClick={() => handlePosition(timeline.length)}
                      aria-label="Inserisci dopo l'ultimo brano"
                    >
                      <span>+</span>
                    </button>
                  )}
                </div>
              </div>
              {phase === "position" ? (
                <div className="chrono-guess-actions">
                  <button
                    className="chrono-skip-button"
                    type="button"
                    disabled={bonuses < 1}
                    onClick={handleSkipPosition}
                  >
                    SALTA <span>(−1 bonus)</span>
                  </button>
                </div>
              ) : (
                <button
                  className="chrono-primary-button"
                  type="button"
                  onClick={continueAfterPositionResult}
                >
                  Continua
                </button>
              )}
              {isDragging && (
                <div
                  className="chrono-drag-preview"
                  style={{ left: dragPosition.x, top: dragPosition.y }}
                  aria-hidden="true"
                >
                  <div className="chrono-record-face chrono-record-back">
                    <span className="chrono-record-center chrono-record-info">
                      <strong>{displayedSong.title}</strong>
                      <small>{displayedSong.artist}</small>
                      <b>????</b>
                    </span>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {phase === "result" && (
        <section className="chrono-result" aria-live="polite">
          <p className="chrono-eyebrow">{won ? "SFIDA COMPLETATA" : "FINE PARTITA"}</p>
          <ol className="chrono-reveal-list">
            {orderedSongs.map((song) => {
              const isCorrectlyPlaced = correctlyPlacedSongIds.has(song.id);
              const wasAttempted = attemptedSongIds.has(song.id);
              const status = isCorrectlyPlaced
                ? "is-correct"
                : wasAttempted
                ? "is-incorrect"
                : "is-unattempted";
              const description = isCorrectlyPlaced
                ? "posizione corretta"
                : wasAttempted
                ? "brano tentato ma non posizionato correttamente"
                : "brano non tentato";

              return (
                <li key={song.id}>
                  <span
                    className={`chrono-result-year ${status}`}
                    aria-label={`Anno ${song.year}, ${description}`}
                  >
                    {song.year}
                  </span>
                  <span><strong>{song.title}</strong><small>{song.artist}</small></span>
                </li>
              );
            })}
          </ol>
          {roundLoadError && <p className="chrono-feedback" role="alert">{roundLoadError}</p>}
          <button
            className="chrono-primary-button"
            type="button"
            disabled={isLoadingRound}
            onClick={restartRound}
          >
            {isLoadingRound
              ? "Caricamento..."
              : roundLoadError
              ? "Riprova con altre canzoni"
              : "Gioca ancora"}
          </button>
        </section>
      )}
    </main>
  );
}

export default ChronoOrderGame;
