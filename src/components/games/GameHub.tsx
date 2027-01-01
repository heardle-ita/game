import "./GameHub.css";
import CookiePreferencesButton from "../legal/CookiePreferencesButton";

interface GameHubProps {
  onPlayHeardle: () => void;
  onPlayChrono: () => void;
  onOpenPrivacy: () => void;
  onOpenCookies: () => void;
}

function GameHub({
  onPlayHeardle,
  onPlayChrono,
  onOpenPrivacy,
  onOpenCookies,
}: GameHubProps) {
  return (
    <main className="game-hub">
      <section className="hub-hero">
        <h2 className="text-sm text-center uppercase text-custom-line font-semibold tracking-widest">
          Scegli una modalità
        </h2>
        <p className="hub-intro">
          Ascolta i brani e mettiti alla prova.
        </p>
      </section>

      <section className="hub-games" aria-labelledby="hub-games-heading">
        <div className="hub-section-heading">
          <h2 id="hub-games-heading" className="text-sm uppercase text-custom-line font-semibold tracking-widest">
            Giochi disponibili
          </h2>
        </div>

        <div className="hub-game-grid">
          <a
            href="/game1"
            className="hub-game-card hub-game-card--daily"
            onClick={(event) => {
              event.preventDefault();
              onPlayHeardle();
            }}
          >
            <span className="hub-card-icon" aria-hidden="true">♫</span>
            <span className="hub-card-title">Heardle del giorno</span>
            <span className="hub-card-description">
              Indovina la canzone di oggi ascoltando brevi estratti.
            </span>
            <span className="hub-card-cta">Gioca</span>
          </a>

          <a
            href="/chronoGame"
            className="hub-game-card hub-game-card--chrono"
            onClick={(event) => {
              event.preventDefault();
              onPlayChrono();
            }}
          >
            <span className="hub-card-icon" aria-hidden="true">◷</span>
            <span className="hub-card-title">Ordine nel tempo</span>
            <span className="hub-card-description">
              Indovina i brani e mettili in ordine di uscita.
            </span>
            <span className="hub-card-cta">Gioca</span>
          </a>

          <div className="hub-game-card hub-game-card--soon" aria-label="Duello musicale, prossimamente">
            <span className="hub-card-tag">Prossimamente</span>
            <span className="hub-card-title">Duello musicale</span>
            <span className="hub-card-description">
              Chi riconosce la canzone più in fretta?
            </span>
          </div>

          <div className="hub-game-card hub-game-card--soon" aria-label="Playlist segreta, prossimamente">
            <span className="hub-card-tag">Prossimamente</span>
            <span className="hub-card-title">Playlist segreta</span>
            <span className="hub-card-description">
              Scopri il filo che unisce tutti i brani.
            </span>
          </div>
        </div>
      </section>

      <section className="hub-how-to" aria-labelledby="hub-how-heading">
        <div>
          <h2 id="hub-how-heading" className="text-sm text-center uppercase text-custom-line font-semibold tracking-widest">
            Come si gioca
          </h2>
        </div>
        <p>
          Scegli una modalità e segui le istruzioni per iniziare.
        </p>
      </section>

      <footer className="hub-footer">
        <nav aria-label="Informazioni legali e privacy">
          <a
            href="/privacy-policy"
            onClick={(event) => {
              event.preventDefault();
              onOpenPrivacy();
            }}
          >
            Privacy Policy
          </a>
          <a
            href="/cookie-policy"
            onClick={(event) => {
              event.preventDefault();
              onOpenCookies();
            }}
          >
            Cookie Policy
          </a>
          <CookiePreferencesButton />
        </nav>
        <p>© {new Date().getFullYear()} Heardle.it</p>
      </footer>
    </main>
  );
}

export default GameHub;
