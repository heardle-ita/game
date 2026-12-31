import { useState } from "react";
import { ChronoSong } from "../../types/interfaces/chronoSong";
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
  onBack: () => void;
}

function shuffle<T>(values: T[]): T[] {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[randomIndex]] = [result[randomIndex], result[index]];
  }
  return result;
}

function ChronoOrderGame({ songs, onBack }: ChronoOrderGameProps) {
  const [roundSongs, setRoundSongs] = useState(() => shuffle(songs));
  const [timeline, setTimeline] = useState<ChronoSong[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<"guess" | "position" | "result">("guess");
  const [guess, setGuess] = useState("");
  const [errors, setErrors] = useState(0);
  const [bonuses, setBonuses] = useState(STARTING_BONUSES);
  const [message, setMessage] = useState("");
  const [won, setWon] = useState(false);

  const currentSong = roundSongs[currentIndex];

  const finishRound = (success: boolean) => {
    setWon(success);
    setPhase("result");
    setMessage(
      success
        ? "Hai completato la cronologia!"
        : "Hai raggiunto il limite di errori."
    );
  };

  const advanceWithSong = (
    song: ChronoSong,
    addBonus: boolean,
    resultMessage: string
  ) => {
    if (addBonus) setBonuses((value) => value + 1);

    if (timeline.length === 0) {
      setTimeline([song]);
      setCurrentIndex((value) => value + 1);
      setGuess("");
      setMessage(
        `${resultMessage} Primo brano aggiunto come riferimento: ${song.year}.`
      );
      return;
    }

    setGuess("");
    setMessage(resultMessage);
    setPhase("position");
  };

  const handleGuess = () => {
    if (!currentSong || !guess.trim()) return;

    const isCorrect =
      normalizeSongGuess(guess) === normalizeSongGuess(currentSong.title);
    if (isCorrect) {
      advanceWithSong(currentSong, true, "Risposta corretta! Hai guadagnato un bonus.");
      return;
    }

    const nextErrors = errors + 1;
    setErrors(nextErrors);
    setGuess("");
    if (nextErrors >= TOTAL_ERRORS) {
      finishRound(false);
    } else {
      advanceWithSong(
        currentSong,
        false,
        `Risposta sbagliata. Il brano era ${currentSong.title}. Ora posizionalo nella cronologia.`
      );
    }
  };

  const handleSkipGuess = () => {
    if (!currentSong || bonuses < 1) return;
    setBonuses((value) => value - 1);
    advanceWithSong(currentSong, false, "Brano svelato usando un bonus.");
  };

  const completePlacement = (index: number, isCorrect: boolean) => {
    if (!currentSong) return;

    const insertionIndex = isCorrect
      ? index
      : getCorrectInsertionIndex(timeline, currentSong);
    const nextTimeline = [...timeline];
    nextTimeline.splice(insertionIndex, 0, currentSong);
    setTimeline(nextTimeline);
    setGuess("");

    if (!isCorrect) {
      const nextErrors = errors + 1;
      setErrors(nextErrors);
      if (nextErrors >= TOTAL_ERRORS) {
        finishRound(false);
        return;
      }
      setMessage(
        `Quasi! ${currentSong.title} è del ${currentSong.year}. La cronologia è stata aggiornata.`
      );
    } else {
      setMessage("Ottimo, posizione corretta!");
    }

    const nextIndex = currentIndex + 1;
    setCurrentIndex(nextIndex);
    if (nextIndex >= roundSongs.length) {
      setWon(true);
      setPhase("result");
      setMessage("Hai completato la cronologia!");
    } else {
      setPhase("guess");
    }
  };

  const handlePosition = (index: number) => {
    if (!currentSong) return;
    completePlacement(
      index,
      isChronologicalInsertion(timeline, currentSong, index)
    );
  };

  const handleSkipPosition = () => {
    if (!currentSong || bonuses < 1) return;
    setBonuses((value) => value - 1);
    completePlacement(
      getCorrectInsertionIndex(timeline, currentSong),
      true
    );
  };

  const restartRound = () => {
    setRoundSongs(shuffle(songs));
    setTimeline([]);
    setCurrentIndex(0);
    setPhase("guess");
    setGuess("");
    setErrors(0);
    setBonuses(STARTING_BONUSES);
    setMessage("");
    setWon(false);
  };

  const orderedSongs = [...roundSongs].sort((first, second) =>
    first.year === second.year
      ? first.title.localeCompare(second.title)
      : first.year - second.year
  );
  const completedCount = timeline.length;
  const progress =
    phase === "result" && won ? 10 : Math.min(currentIndex + 1, 10);

  return (
    <main className="chrono-game">
      <button className="chrono-back" type="button" onClick={onBack}>
        <span aria-hidden="true">←</span> Tutti i giochi
      </button>

      <header className="chrono-heading">
        <p className="chrono-eyebrow">LA NUOVA SFIDA MUSICALE</p>
        <h1>Ordine nel tempo</h1>
        <p>
          Riconosci il brano dall’ascolto, poi inseriscilo nella cronologia
          giusta.
        </p>
      </header>

      <section className="chrono-status" aria-label="Stato della partita">
        <div className="chrono-progress-label">
          <span>{phase === "result" ? "PARTITA CONCLUSA" : `BRANO ${progress} DI 10`}</span>
          <span>{completedCount} IN CRONOLOGIA</span>
        </div>
        <div
          className="chrono-progress-track"
          role="progressbar"
          aria-label="Avanzamento"
          aria-valuemin={0}
          aria-valuemax={10}
          aria-valuenow={completedCount}
        >
          <span style={{ width: `${completedCount * 10}%` }} />
        </div>
        <div className="chrono-counters">
          <div className="chrono-counter">
            <span className="chrono-counter-icon" aria-hidden="true">✦</span>
            <span><strong>{bonuses}</strong> bonus</span>
          </div>
          <div className="chrono-counter">
            <span className="chrono-lives" aria-hidden="true">
              {Array.from({ length: TOTAL_ERRORS }, (_, index) => (
                <span key={index} className={index < errors ? "is-used" : ""}>●</span>
              ))}
            </span>
            <span><strong>{TOTAL_ERRORS - errors}</strong> errori rimasti</span>
          </div>
        </div>
      </section>

      {phase !== "result" && currentSong && (
        <section className="chrono-turn" aria-live="polite">
          {phase === "guess" ? (
            <>
              <div className="chrono-step-heading">
                <span className="chrono-step-number">01</span>
                <div>
                  <p className="chrono-eyebrow">ASCOLTA E INDOVINA</p>
                  <h2>Che canzone è?</h2>
                </div>
              </div>
              <p className="chrono-hint">
                Hai un solo tentativo. Una risposta corretta vale un bonus.
              </p>
              <audio
                className="chrono-audio"
                controls
                preload="none"
                src={currentSong.audioUrl}
                aria-label="Anteprima del brano da indovinare"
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
                <input
                  id="chrono-guess"
                  autoComplete="off"
                  placeholder="Scrivi il titolo del brano"
                  value={guess}
                  onChange={(event) => setGuess(event.target.value)}
                />
                <button type="submit" disabled={!guess.trim()}>
                  Conferma
                </button>
              </form>
              <button
                className="chrono-text-action"
                type="button"
                disabled={bonuses < 1}
                onClick={handleSkipGuess}
              >
                Salta l’indovinello <span>−1 bonus</span>
              </button>
            </>
          ) : (
            <>
              <div className="chrono-step-heading">
                <span className="chrono-step-number">02</span>
                <div>
                  <p className="chrono-eyebrow">METTILO IN ORDINE</p>
                  <h2>{currentSong.title}</h2>
                  <p className="chrono-current-artist">{currentSong.artist}</p>
                </div>
              </div>
              <p className="chrono-hint">
                Inserisci il brano tra gli anni già in cronologia. Dal più vecchio al più recente.
              </p>
              <div
                className="chrono-timeline-viewport"
                aria-label="Cronologia dal più vecchio al più recente"
              >
                <div className="chrono-timeline">
                {timeline.map((song, index) => (
                  <div className="chrono-timeline-entry" key={song.id}>
                    <button
                      type="button"
                      className="chrono-insert"
                      onClick={() => handlePosition(index)}
                      aria-label={`Inserisci prima di ${song.title}`}
                    >
                      <span>+</span>
                      <small>Qui</small>
                    </button>
                    <div className="chrono-placed-song">
                      <strong className="chrono-song-year">{song.year}</strong>
                      <span className="chrono-timeline-axis" aria-hidden="true" />
                      <strong className="chrono-song-title">{song.title}</strong>
                      <small className="chrono-song-artist">{song.artist}</small>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  className="chrono-insert"
                  onClick={() => handlePosition(timeline.length)}
                  aria-label="Inserisci alla fine della cronologia"
                >
                  <span>+</span>
                  <small>Qui</small>
                </button>
                </div>
              </div>
              <button
                className="chrono-text-action"
                type="button"
                disabled={bonuses < 1}
                onClick={handleSkipPosition}
              >
                Salta il posizionamento <span>−1 bonus</span>
              </button>
            </>
          )}
          {message && <p className="chrono-feedback" role="status">{message}</p>}
        </section>
      )}

      {phase === "result" && (
        <section className="chrono-result" aria-live="polite">
          <span className="chrono-result-icon" aria-hidden="true">{won ? "✦" : "↻"}</span>
          <p className="chrono-eyebrow">{won ? "SFIDA COMPLETATA" : "FINE PARTITA"}</p>
          <h2>{message}</h2>
          <p className="chrono-result-summary">
            {timeline.length} brani posizionati · {errors} errori · {bonuses} bonus rimasti
          </p>
          <ol className="chrono-reveal-list">
            {orderedSongs.map((song) => (
              <li key={song.id}>
                <span>{song.year}</span>
                <span><strong>{song.title}</strong><small>{song.artist}</small></span>
              </li>
            ))}
          </ol>
          <button className="chrono-primary-button" type="button" onClick={restartRound}>
            Gioca ancora
          </button>
        </section>
      )}

      <footer className="chrono-rules">
        <span>3 bonus iniziali</span>
        <span>·</span>
        <span>5 errori totali</span>
        <span>·</span>
        <span>un solo tentativo per brano</span>
        <span>·</span>
        <span>un errore per ogni risposta o posizione sbagliata</span>
        <span>·</span>
        <span>dal più vecchio al più recente</span>
      </footer>
    </main>
  );
}

export default ChronoOrderGame;
