import { recordDailyPlay } from "./dailyStreak";

describe("recordDailyPlay", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("increments once for consecutive days, including leap day", () => {
    expect(recordDailyPlay("2024/02/28")).toBe(1);
    expect(recordDailyPlay("2024/02/29")).toBe(2);
    expect(recordDailyPlay("2024/03/01")).toBe(3);
  });

  it("does not increment when the same game date is revisited", () => {
    expect(recordDailyPlay("2026/12/30")).toBe(1);
    expect(recordDailyPlay("2026/12/30")).toBe(1);
  });

  it("starts a new streak after a missed day", () => {
    recordDailyPlay("2026/12/28");
    expect(recordDailyPlay("2026/12/30")).toBe(1);
  });

  it("does not move the saved streak backward for an older game", () => {
    recordDailyPlay("2026/12/30");
    expect(recordDailyPlay("2026/12/29")).toBe(1);
    expect(recordDailyPlay("2026/12/31")).toBe(2);
  });
});
