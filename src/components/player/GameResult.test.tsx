import { buildShareText, buildWhatsAppShareUrl } from "./GameResult";

jest.mock("../../services/function", () => ({
  buildScore: () => 100,
  getDayFormattedText: () => "31/12/2026",
  getDayStr: () => "20261231",
}));
jest.mock("./NextTimer", () => ({ __esModule: true, default: () => null }));
jest.mock("./Scoreboard", () => ({ __esModule: true, default: () => null }));

test("builds a Unicode-safe share message with result icons, date, streak, and link", () => {
  const guessList = [
    { isCorrect: true, isSkipped: false, answer: "A" },
    { isCorrect: false, isSkipped: false, answer: "B" },
    { isCorrect: false, isSkipped: true, answer: "" },
    { isCorrect: false, isSkipped: false, answer: "" },
    { isCorrect: false, isSkipped: false, answer: "" },
    { isCorrect: false, isSkipped: false, answer: "" },
  ];

  expect(buildShareText(guessList, 1)).toBe(
    "\uD83D\uDD0A\uD83D\uDFE9\uD83D\uDFE5\u2B1B\uFE0F\u2B1C\u2B1C\u2B1C" +
      "\n#HeardleItalia 31/12/2026\nStreak: 1 \uD83D\uDD25\n\nhttps://heardle.it"
  );
});

test("encodes the WhatsApp share text as UTF-8 and preserves the original message", () => {
  const text = "\uD83D\uDD0A\n#HeardleItalia\nStreak: 1 \uD83D\uDD25";
  const url = buildWhatsAppShareUrl(text);

  expect(new URL(url).searchParams.get("text")).toBe(text);
  expect(url).toContain("%F0%9F%94%8A");
  expect(url).not.toContain("%EF%BF%BD");
});
