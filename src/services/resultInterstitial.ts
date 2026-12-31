import { uid } from "uid";

export const RESULT_INTERSTITIAL_ENABLED = true;

const STORAGE_KEY_PREFIX = "heardle.resultInterstitial";
const GUEST_PLAYER_ID_KEY = "heardle.interstitialPlayerId";

const getPlayerId = (): string => {
  const userId = localStorage.getItem("uid");
  if (userId) {
    return userId;
  }

  const guestId = localStorage.getItem(GUEST_PLAYER_ID_KEY);
  if (guestId) {
    return guestId;
  }

  const newGuestId = uid(16);
  localStorage.setItem(GUEST_PLAYER_ID_KEY, newGuestId);
  return newGuestId;
};

const getLocalDateKey = (): string => {
  const today = new Date();
  const month = today.getMonth() + 1;
  const day = today.getDate();

  return `${today.getFullYear()}-${month < 10 ? "0" : ""}${month}-${day < 10 ? "0" : ""}${day}`;
};

const getStorageKey = (): string =>
  `${STORAGE_KEY_PREFIX}:${encodeURIComponent(getPlayerId())}`;

export const hasShownResultInterstitialToday = (): boolean =>
  localStorage.getItem(getStorageKey()) === getLocalDateKey();

export const markResultInterstitialShownToday = (): void => {
  localStorage.setItem(getStorageKey(), getLocalDateKey());
};
