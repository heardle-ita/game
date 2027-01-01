import { useEffect, useState } from "react";
import LoadingSpinner from "./components/LoadingSpinner";
import { GameContextProvider } from "./components/player/GameContext";
import PlayerContainer from "./components/player/PlayerContainer";
import { EMPTY_SONG_CONFIG } from "./components/utils/constants";
import { getDailySong } from "./services/dataService";
import { fetchServerDate } from "./services/function";
import { getAccessToken } from "./services/spotifyService";
import { SongConfig } from "./types/interfaces/song";
import GameHub from "./components/games/GameHub";
import ChronoOrderGame from "./components/games/ChronoOrderGame";
import { ChronoSong } from "./types/interfaces/chronoSong";
import { getChronoSongs } from "./services/chronoService";
import { GAME_ROUTE_PATHS, GameRoute, getGameRoute } from "./services/gameRouting";
import Header from "./components/Header";
import LegalPolicyPage from "./components/legal/LegalPolicyPage";
import "./App.css";

function getCurrentRoute(): GameRoute {
  const fallbackPath = new URLSearchParams(window.location.search).get("p");
  const pathname =
    window.location.pathname === "/" && fallbackPath
      ? fallbackPath
      : window.location.pathname;
  const normalizedPath = pathname.replace(/\/+$/, "") || "/";
  const route = getGameRoute(normalizedPath);

  if (window.location.pathname !== normalizedPath) {
    window.history.replaceState({}, "", normalizedPath);
  } else if (route === "hub" && normalizedPath !== GAME_ROUTE_PATHS.hub) {
    window.history.replaceState({}, "", GAME_ROUTE_PATHS.hub);
  }

  return route;
}

const APP_VERSION = process.env.REACT_APP_VERSION || "0";
console.debug("v" + APP_VERSION);

const currentVersion = localStorage.getItem("version");
if (currentVersion !== APP_VERSION) {
  console.log(`version upgrated from ${currentVersion} to ${APP_VERSION}`);
  localStorage.setItem("version", APP_VERSION);
}

function App() {
  const [view, setView] = useState<GameRoute>(getCurrentRoute);
  const [loading, setLoading] = useState(false);
  const [currentSongConfig, setCurrentSongConfig] = useState<SongConfig>(EMPTY_SONG_CONFIG);
  const [accessToken, setAccessToken] = useState("");
  const [serverDate, setServerDate] = useState("");
  const [chronoSongs, setChronoSongs] = useState<ChronoSong[]>([]);
  const [loadError, setLoadError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const navigateTo = (route: GameRoute) => {
    window.history.pushState({}, "", GAME_ROUTE_PATHS[route]);
    setView(route);
  };

  useEffect(() => {
    const handlePopState = () => setView(getCurrentRoute());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      if (view === "hub" || view === "privacy" || view === "cookies") return;

      setLoading(true);
      setLoadError("");
      try {
        const token = await getAccessToken();
        if (!token) {
          throw new Error("Impossibile connettersi a Spotify. Riprova tra poco.");
        }
        if (!isMounted) return;

        setAccessToken(token);
        if (view === "heardle") {
          const date = await fetchServerDate();
          if (!isMounted) return;
          setServerDate(date);
          const songConfig = await getDailySong(token, date);
          if (!isMounted) return;
          setCurrentSongConfig(songConfig);
        } else {
          const songs = await getChronoSongs(token);
          if (!isMounted) return;
          setChronoSongs(songs);
        }
      } catch (error) {
        console.error("Game initialization failed:", error);
        if (isMounted) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Impossibile caricare il gioco. Riprova tra poco."
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchData();

    return () => {
      isMounted = false;
    };
  }, [view, retryCount]);

  return (
    <>
      {view === "privacy" || view === "cookies" ? (
        <LegalPolicyPage
          policy={view}
          onBack={() => navigateTo("hub")}
        />
      ) : (
        <>
          <Header view={view} />
          {view === "hub" ? (
            <GameHub
              onPlayHeardle={() => navigateTo("heardle")}
              onPlayChrono={() => navigateTo("chrono")}
              onOpenPrivacy={() => navigateTo("privacy")}
              onOpenCookies={() => navigateTo("cookies")}
            />
          ) : loading ? (
            <LoadingSpinner />
          ) : loadError ? (
            <main className="game-load-error" role="alert">
              <h2>Non riusciamo a caricare il gioco</h2>
              <p>{loadError}</p>
              <div>
                <button type="button" onClick={() => setRetryCount((value) => value + 1)}>
                  Riprova
                </button>
                <button type="button" onClick={() => navigateTo("hub")}>
                  Tutti i giochi
                </button>
              </div>
            </main>
          ) : view === "chrono" ? (
            <ChronoOrderGame
              songs={chronoSongs}
              accessToken={accessToken}
              onBack={() => navigateTo("hub")}
            />
          ) : (
            <>
              <button
                className="game-back-link"
                type="button"
                onClick={() => navigateTo("hub")}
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
              <GameContextProvider date={serverDate}>
                <PlayerContainer
                  songConfig={currentSongConfig}
                  accessToken={accessToken}
                  date={serverDate}
                />
              </GameContextProvider>
            </>
          )}
        </>
      )}
    </>
  );
}

export default App;
