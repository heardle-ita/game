import { useGameData } from "./GameContext";
import copy from 'copy-to-clipboard';
import NextTimer from "./NextTimer";
import { useState, useEffect } from "react";
import { GAME_RESULT_FAILED_MESSAGE, GAME_RESULT_MESSAGES, HEARDLE_IT_WEB_URL } from "../utils/constants";
import { buildScore, getDayFormattedText } from "../../services/function";
import { recordDailyPlay } from "../../services/dailyStreak";
import Table from "./Scoreboard";
import TheMoneytizerAd from "../TheMoneytizerAd";
import {
  hasShownResultInterstitialToday,
  markResultInterstitialShownToday,
  RESULT_INTERSTITIAL_ENABLED,
} from "../../services/resultInterstitial";

const SHARE_EMOJI = {
  skipped: "\u2B1B\uFE0F",
  correct: "\uD83D\uDFE9",
  wrong: "\uD83D\uDFE5",
  empty: "\u2B1C",
  speakerLoud: "\uD83D\uDD0A",
  speakerMute: "\uD83D\uDD07",
  speakerLow: "\uD83D\uDD08",
  speakerMedium: "\uD83D\uDD09",
  fire: "\uD83D\uDD25",
};

const buildBoxIcons = (guessList: any[]) => {
  let icons = guessList.map(function (item, i) {
    if (item.isSkipped) {
      return SHARE_EMOJI.skipped
    }
    if (item.isCorrect) {
      return SHARE_EMOJI.correct
    }
    if (item.isSkipped === false && item.isCorrect === false && item.answer) {
      return SHARE_EMOJI.wrong
    }
    return SHARE_EMOJI.empty
  }).join("");

  return icons;
}

const buildResultIcons = (guessList: any[]) => {
  let icons = guessList.map(function (item, i) {
    if (item.isSkipped) {
      return <p key={i} className="w-4 h-1 mx-0.5 bg-custom-mg"></p>
    }
    if (item.isCorrect) {
      return <p key={i} className="w-4 h-1 mx-0.5 bg-custom-positive"></p>
    }
    if (item.isSkipped === false && item.isCorrect === false && item.answer) {
      return <p key={i} className="w-4 h-1 mx-0.5 bg-custom-negative"></p>
    }
    return <p key={i} className="w-4 h-1 mx-0.5 bg-custom-fg"></p>
  });

  return icons;
}


const getSpeakerIcon = (score: number) => {
  if (score === 100) {
    return SHARE_EMOJI.speakerLoud;
  } else if (score === 0) {
    return SHARE_EMOJI.speakerMute;
  } else if (score < 50) {
    return SHARE_EMOJI.speakerLow;
  } else {
    return SHARE_EMOJI.speakerMedium;
  }
}

const getResultIcons = (guessList: any[]) => {
  let score = buildScore(guessList);
  console.debug("score:", score)
  return buildResultIcons(guessList);
}

const getBoxIcons = (guessList: any[]) => {
  let score = buildScore(guessList);
  console.debug("score:", score)
  return getSpeakerIcon(score) + buildBoxIcons(guessList);
}

export const buildShareText = (guessList: any[], dailyStreak: number) => {
  let icons = getBoxIcons(guessList);
  let todayStr = getDayFormattedText();

  return `${icons}\n#HeardleItalia ${todayStr}\nStreak: ${dailyStreak} ${SHARE_EMOJI.fire}\n\n${HEARDLE_IT_WEB_URL}`;
}

export const buildWhatsAppShareUrl = (text: string) => {
  const params = new URLSearchParams({ text });
  return `https://api.whatsapp.com/send?${params.toString()}`;
}



function GameResult({ songConfig, date }: { songConfig: any, date: string }) {

  const [weeks, setWeeks] = useState(0);

  const { state: { guessList } } = useGameData();
  const guessScore = guessList.findIndex((guess: any) => guess.isCorrect);

  const [showCopied, setShowCopied] = useState(false);
  const [dailyStreak, setDailyStreak] = useState(0);
  const [shouldLoadInterstitialAd] = useState(
    () => RESULT_INTERSTITIAL_ENABLED && !hasShownResultInterstitialToday()
  );

  useEffect(() => {
    const interval = setInterval(() => {
      const today = new Date(date);
      const startOfYear = new Date(today.getFullYear(), 0, 1); // 1° gennaio dell'anno corrente
      const diffTime = today.getTime() - startOfYear.getTime();
      const diffWeeks = Math.floor(diffTime / (7 * 24 * 60 * 60 * 1000));
      setWeeks(diffWeeks + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setDailyStreak(recordDailyPlay(date));
  }, [date]);

  useEffect(() => {
    if (shouldLoadInterstitialAd) {
      markResultInterstitialShownToday();
    }
  }, [shouldLoadInterstitialAd]);

  const copyResult = (text: string) => {
    const copied = copy(text, {
      debug: true,
      message: 'Press #{key} to copy',
    });

    if (!copied) {
      console.error("Could not copy the Heardle result to the clipboard.");
      return;
    }

    setShowCopied(true);
    window.setTimeout(() => {
      setShowCopied(false);
    }, 2000);
  };

  const onShareClicked = async () => {
    const text = buildShareText(guessList, dailyStreak);

    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }
        console.error("Native sharing failed; copying the result instead.", error);
      }
    }

    copyResult(text);
  }

  const onWhatsAppShareClicked = () => {
    const text = buildShareText(guessList, dailyStreak);
    const url = buildWhatsAppShareUrl(text);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (

    <div id="result" className="w-full flex flex-col flex-grow relative">
      {shouldLoadInterstitialAd && (
        <TheMoneytizerAd siteId="138583" formatId={15} scriptPlacement="head" />
      )}
      <div className="max-w-screen-sm w-full mx-auto h-full flex flex-col justify-between overflow-auto">
        <div className="p-3 pb-0 flex-col items-evenly">
          {
            songConfig.soundSpotifyLink &&
            <div className="mt-2">
              <iframe id="spotify" src={songConfig.soundSpotifyLink + "?utm_source=heardle.it"}
                title={"Ascolta su Spotify " + songConfig.trackName}
                className="song-link"
                width="100%" height="80" frameBorder="0" allowFullScreen={false}
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>
            </div>
          }
        </div>


        <div className="text-center px-3">
          <div className="flex justify-center my-2">
            {
              getResultIcons(guessList)
            }
          </div>
          <p className="text-sm text-custom-line">Streak giornaliera: {dailyStreak} 🔥</p>
          {
            guessScore > -1 && guessScore < 6 &&
            <>
              <p className="text-lg text-custom-line">{GAME_RESULT_MESSAGES[guessScore]}</p>
            </>
          }
          {
            guessScore < 0 &&
            <p className="text-lg text-custom-line">{GAME_RESULT_FAILED_MESSAGE}</p>
          }

          <div className="flex justify-center items-center pt-2">
            <button className="px-2 py-2 uppercase tracking-widest border-none rounded-full flex items-center font-semibold text-sm bg-custom-positive mr-2"
              onClick={onShareClicked}>
              {showCopied ? "Copiato" : "Condividi il risultato"}
              <svg xmlns="http://www.w3.org/2000/svg" width="40" height="16" fill="currentColor" viewBox="0 0 16 16"><title>Condividi</title><path d="M13.5 1a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM11 2.5a2.5 2.5 0 1 1 .603 1.628l-6.718 3.12a2.499 2.499 0 0 1 0 1.504l6.718 3.12a2.5 2.5 0 1 1-.488.876l-6.718-3.12a2.5 2.5 0 1 1 0-3.256l6.718-3.12A2.5 2.5 0 0 1 11 2.5zm-8.5 4a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm11 5.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" /> </svg>
            </button>
            <button className="px-2 py-2 uppercase tracking-widest border-none rounded-full flex items-center font-semibold text-sm text-white bg-green-600"
              aria-label="Condividi su WhatsApp"
              onClick={onWhatsAppShareClicked}>
              {/* Font Awesome Free WhatsApp icon, Fonticons Inc., CC BY 4.0: fontawesome.com/license/free */}
              <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" aria-hidden="true">
                <title>WhatsApp</title>
                <path fill="currentColor" d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/>
              </svg>
            </button>
          </div>
        </div>
        <div>

          <div className="flex flex-col justify-center items-center">
            <p className="text-custom-line text-lg mb-2">Classifica Settimana #{weeks}</p>
          </div>
          <div className="flex justify-center text-custom-line mb-5">
            <Table />
          </div>
          <NextTimer/>
          <TheMoneytizerAd siteId="138583" formatId={6} />

        </div>

      </div>
    </div>
  );
}

export default GameResult;