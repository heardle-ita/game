import { fireEvent, render, screen } from "@testing-library/react";
import ChronoOrderGame from "./ChronoOrderGame";
import { ChronoSong } from "../../types/interfaces/chronoSong";

const songs: ChronoSong[] = [
  { id: "first", title: "Prima canzone", artist: "Artista A", year: 2000, audioUrl: "first.mp3" },
  { id: "second", title: "Seconda canzone", artist: "Artista B", year: 1990, audioUrl: "second.mp3" },
];

afterEach(() => {
  jest.restoreAllMocks();
});

test("allows one guess, then shows year markers and placement ranges", () => {
  jest.spyOn(Math, "random").mockReturnValue(0.9);
  render(<ChronoOrderGame songs={songs} onBack={jest.fn()} />);

  fireEvent.change(screen.getByLabelText("Titolo della canzone"), {
    target: { value: "Prima canzone" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Conferma" }));

  expect(screen.getByRole("status")).toHaveTextContent("riferimento: 2000");

  fireEvent.change(screen.getByLabelText("Titolo della canzone"), {
    target: { value: "Risposta errata" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Conferma" }));

  expect(screen.queryByLabelText("Titolo della canzone")).not.toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Seconda canzone" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Inserisci prima di Prima canzone" })).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Inserisci prima di Prima canzone" }));

  expect(screen.getByRole("heading", { name: "Hai completato la cronologia!" })).toBeInTheDocument();
  expect(screen.getByText("1990")).toBeInTheDocument();
  expect(screen.getByText("2000")).toBeInTheDocument();
});
