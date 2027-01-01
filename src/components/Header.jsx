import { useModalData } from "./header/ModalContext";

function Header({ view }) {
  const { dispatch } = useModalData();
  const isHub = view === "hub";
  const isDailyGame = view === "heardle";

  const openModal = (type) => dispatch({ type });
  const buttonClassName =
    "px-2 py-2 uppercase tracking-widest border-none flex items-center font-semibold text-sm";

  return (
    <div className="flex-none">
      <header className="border-b border-gray-500" role="banner">
        <div className="max-w-screen-md mx-auto">
          <div className="flex justify-evenly text-custom-fgcolor p-3 items-center">
            <div className="flex flex-1">
              {isHub ? (
                <>
                  <button
                    className={buttonClassName}
                    onClick={() => openModal("About")}
                    type="button"
                    aria-label="Informazioni su Heardle Italia"
                    title="Informazioni"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="16" x2="12" y2="12" />
                      <line x1="12" y1="8" x2="12.01" y2="8" />
                    </svg>
                  </button>
                  <button
                    className={buttonClassName}
                    onClick={() => openModal("Hearth")}
                    type="button"
                    aria-label="Ringraziamenti"
                    title="Ringraziamenti"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                  </button>
                </>
              ) : (
                <button
                  className={buttonClassName}
                  onClick={() => openModal(isDailyGame ? "DailyHelp" : "ChronoHelp")}
                  type="button"
                  aria-label={isDailyGame ? "Come si gioca a Heardle" : "Come si gioca a Ordine nel tempo"}
                  title="Come si gioca"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                    <line x1="12" y1="17" x2="12.01" y2="17" />
                  </svg>
                </button>
              )}
            </div>

            <h1 className="text-3xl font-bold flex-grow text-center flex-2" alt="Heardle Italia">
              Heardle Italia
            </h1>

            <div className="flex flex-1 justify-end">
              {isHub && (
                <button
                  className={buttonClassName}
                  onClick={() => openModal("Versions")}
                  type="button"
                  aria-label="Altre modalità"
                  title="Altre modalità"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    fill="currentColor"
                    viewBox="0 0 16 16"
                    aria-hidden="true"
                  >
                    <path d="M2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2H2zm6.5 4.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3a.5.5 0 0 1 1 0z" />
                    <animate attributeName="opacity" from="1" to="0.5" dur="1s" repeatCount="indefinite" />
                  </svg>
                </button>
              )}
              {isDailyGame && (
                <button
                  className={buttonClassName}
                  onClick={() => openModal("Stats")}
                  type="button"
                  aria-label="Statistiche"
                  title="Statistiche"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 20v-6M6 20V10M18 20V4" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>
    </div>
  );
}

export default Header;
