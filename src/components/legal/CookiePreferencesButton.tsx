import { useState } from "react";

declare global {
  interface Window {
    revisitCkyConsent?: () => void;
  }
}

interface CookiePreferencesButtonProps {
  className?: string;
}

function CookiePreferencesButton({ className = "" }: CookiePreferencesButtonProps) {
  const [unavailable, setUnavailable] = useState(false);

  return (
    <span className="cookie-preferences-control">
      <button
        className={`cky-banner-element ${className}`.trim()}
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          const reopenPreferences = window.revisitCkyConsent;
          if (typeof reopenPreferences !== "function") {
            setUnavailable(true);
            return;
          }

          setUnavailable(false);
          reopenPreferences();
        }}
      >
        Gestisci preferenze cookie
      </button>
      {unavailable && (
        <span className="cookie-preferences-error" role="alert">
          Le preferenze cookie non sono disponibili. Verifica la connessione e
          riprova.
        </span>
      )}
    </span>
  );
}

export default CookiePreferencesButton;
