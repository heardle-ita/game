import {
  getCorrectInsertionIndex,
  isChronologicalInsertion,
  normalizeSongGuess,
} from "./chronoUtils";
import { ChronoSong } from "../../types/interfaces/chronoSong";

const song = (id: string, year: number): ChronoSong => ({
  id,
  title: id,
  artist: "Artista",
  year,
  audioUrl: "",
});

test("normalizes guesses regardless of accents, case, or punctuation", () => {
  expect(normalizeSongGuess("L’Italiano!")).toBe(normalizeSongGuess("l italiano"));
  expect(normalizeSongGuess("Måneskin")).toBe("maneskin");
});

test("finds the insertion point and accepts valid chronology boundaries", () => {
  const timeline = [song("old", 1980), song("new", 2000)];

  expect(getCorrectInsertionIndex(timeline, song("middle", 1990))).toBe(1);
  expect(isChronologicalInsertion(timeline, song("middle", 1990), 1)).toBe(true);
  expect(isChronologicalInsertion(timeline, song("middle", 1990), 0)).toBe(false);
});

test("allows songs released in the same year to be placed next to each other", () => {
  const timeline = [song("same-year", 1990)];

  expect(isChronologicalInsertion(timeline, song("another", 1990), 0)).toBe(true);
  expect(isChronologicalInsertion(timeline, song("another", 1990), 1)).toBe(true);
});
