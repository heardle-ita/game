import {
  hasShownResultInterstitialToday,
  markResultInterstitialShownToday,
} from "./resultInterstitial";

describe("result interstitial frequency cap", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("shows at most once per day for each local player ID", () => {
    localStorage.setItem("uid", "player-one");
    expect(hasShownResultInterstitialToday()).toBe(false);

    markResultInterstitialShownToday();
    expect(hasShownResultInterstitialToday()).toBe(true);

    localStorage.setItem("uid", "player-two");
    expect(hasShownResultInterstitialToday()).toBe(false);

    markResultInterstitialShownToday();
    localStorage.setItem("uid", "player-one");
    expect(hasShownResultInterstitialToday()).toBe(true);
  });

  it("allows the interstitial again on the next local calendar day", () => {
    jest.useFakeTimers("modern");
    try {
      jest.setSystemTime(new Date("2026-12-31T12:00:00"));
      localStorage.setItem("uid", "player-one");
      markResultInterstitialShownToday();

      jest.setSystemTime(new Date("2027-01-01T12:00:00"));
      expect(hasShownResultInterstitialToday()).toBe(false);
    } finally {
      jest.useRealTimers();
    }
  });

  it("uses a persistent browser ID if no player UID exists", () => {
    expect(hasShownResultInterstitialToday()).toBe(false);
    markResultInterstitialShownToday();
    expect(hasShownResultInterstitialToday()).toBe(true);
    expect(localStorage.getItem("heardle.interstitialPlayerId")).toBeTruthy();
  });
});
