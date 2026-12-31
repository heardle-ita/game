import { ChronoSong } from "../../types/interfaces/chronoSong";

export function normalizeSongGuess(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export function getCorrectInsertionIndex(
  timeline: ChronoSong[],
  song: ChronoSong
): number {
  const index = timeline.findIndex((placedSong) => placedSong.year > song.year);
  return index === -1 ? timeline.length : index;
}

export function isChronologicalInsertion(
  timeline: ChronoSong[],
  song: ChronoSong,
  index: number
): boolean {
  const previousSong = timeline[index - 1];
  const nextSong = timeline[index];
  return (
    (!previousSong || previousSong.year <= song.year) &&
    (!nextSong || song.year <= nextSong.year)
  );
}
