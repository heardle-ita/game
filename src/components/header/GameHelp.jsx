import { useModalData } from "./ModalContext";

function GameHelp() {
  const {
    dispatch,
    state: { currentModal },
  } = useModalData();
  const isDailyHelp = currentModal === "DailyHelp";
  const isChronoHelp = currentModal === "ChronoHelp";

  if (!isDailyHelp && !isChronoHelp) {
    return null;
  }

  const close = () => dispatch({ type: "Reset" });
  const title = isDailyHelp ? "Come si gioca a Heardle" : "Come si gioca a Ordine nel tempo";

  return (
    <div className="modal-background p-3 pointer-events-none">
      <div
        className="pointer-events-auto modal max-w-screen-xs w-full mx-auto top-20 relative rounded-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="game-help-title"
      >
        <div className="bg-custom-bg border border-custom-mg p-6 rounded">
          <div className="flex items-center justify-center mb-6">
            <div className="flex-1 pl-7">
              <h2
                id="game-help-title"
                className="text-sm text-center uppercase text-custom-line font-semibold tracking-widest"
              >
                {title}
              </h2>
            </div>
            <button
              className="border-none text-custom-mg"
              type="button"
              aria-label="Chiudi"
              onClick={close}
            >
              <svg
                className="w-7 h-7"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {isDailyHelp ? (
            <div className="space-y-4">
              <p>Ascolta l’anteprima e cerca il titolo o l’artista del brano.</p>
              <p>Seleziona il risultato corretto e premi “Conferma”. Se sbagli o salti, ascolterai un estratto più lungo.</p>
              <p>Hai sei passaggi per indovinare la canzone del giorno: prova a riconoscerla con meno tentativi possibile.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <p>Ascolta il brano e indovina il titolo; dopo la rivelazione, trascina il disco nella cronologia in base all’anno di uscita.</p>
              <p>Se sbagli posizione, ti mostreremo quella corretta. Hai un numero limitato di errori prima che la partita finisca.</p>
              <p>Puoi usare i bonus per saltare un passaggio o chiedere il nome dell’artista. Completa la cronologia con più posizionamenti corretti possibile.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default GameHelp;
