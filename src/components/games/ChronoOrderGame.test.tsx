import { act, fireEvent, render, screen } from "@testing-library/react";
import ChronoOrderGame from "./ChronoOrderGame";
import { ChronoSong } from "../../types/interfaces/chronoSong";
import { getList } from "../../services/spotifyService";
import { SongOption } from "../../types/interfaces/options";
import { getChronoSongs } from "../../services/chronoService";

jest.mock("../../services/spotifyService", () => ({
  getList: jest.fn(),
}));

jest.mock("../../services/chronoService", () => ({
  getChronoSongs: jest.fn(),
}));

const songs: ChronoSong[] = [
  { id: "first", title: "Prima canzone", artist: "Artista A", year: 2000, audioUrl: "first.mp3" },
  { id: "second", title: "Seconda canzone", artist: "Artista B", year: 1990, audioUrl: "second.mp3" },
];

function dispatchPointerEvent(
  target: EventTarget,
  type: string,
  values: { button?: number; clientX: number; clientY: number; pointerId: number }
) {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperties(event, {
    button: { value: values.button || 0 },
    clientX: { value: values.clientX },
    clientY: { value: values.clientY },
    pointerId: { value: values.pointerId },
  });
  act(() => {
    target.dispatchEvent(event);
  });
}

afterEach(() => {
  jest.restoreAllMocks();
  (getList as jest.Mock).mockReset();
  (getChronoSongs as jest.Mock).mockReset();
  Reflect.deleteProperty(document, "elementFromPoint");
});

test("searches after three characters and uses the selected title for the guess", async () => {
  jest.spyOn(Math, "random").mockReturnValue(0.9);
  const search = getList as jest.MockedFunction<typeof getList>;
  search.mockImplementation(async (_token: string, query: string) =>
    ([
      { label: "Artista A - Prima canzone", value: "ArtistaAPrimacanzone" },
      { label: "Artista B - Seconda canzone", value: "ArtistaBSecondacanzone" },
    ] as SongOption[]).filter((option) =>
      option.label.toLowerCase().includes(query.toLowerCase())
    )
  );
  jest
    .spyOn(HTMLMediaElement.prototype, "pause")
    .mockImplementation(() => undefined);
  const { container } = render(
    <ChronoOrderGame
      songs={songs}
      accessToken="test-token"
      onBack={jest.fn()}
    />
  );

  fireEvent.play(screen.getByLabelText("Anteprima del brano da indovinare"));
  expect(container.querySelector(".chrono-record-inner")).toHaveClass("is-playing");
  fireEvent.pause(screen.getByLabelText("Anteprima del brano da indovinare"));

  const input = screen.getByLabelText("Titolo della canzone");
  fireEvent.change(input, {
    target: { value: "Pr" },
  });
  expect(search).not.toHaveBeenCalled();
  fireEvent.change(input, { target: { value: "Pri" } });
  fireEvent.click(
    await screen.findByRole("option", { name: "Artista A - Prima canzone" })
  );
  fireEvent.click(screen.getByRole("button", { name: /conferma/i }));

  expect(screen.getByText("2000")).toBeInTheDocument();
  expect(screen.getByText("Prima canzone")).toBeInTheDocument();
  expect(screen.getByText("Artista A")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Continua" }));

  fireEvent.change(screen.getByLabelText("Titolo della canzone"), {
    target: { value: "Pri" },
  });
  fireEvent.click(
    await screen.findByRole("option", { name: "Artista A - Prima canzone" })
  );
  fireEvent.click(screen.getByRole("button", { name: /conferma/i }));

  expect(screen.queryByLabelText("Titolo della canzone")).not.toBeInTheDocument();
  expect(screen.getByText("Seconda canzone")).toBeInTheDocument();
  expect(screen.getByText("Artista B")).toBeInTheDocument();
  expect(screen.getByText("????")).toBeInTheDocument();
  expect(screen.queryByText("1990")).not.toBeInTheDocument();
  expect(container.querySelector(".chrono-record")).toHaveAttribute("data-outcome", "wrong");

  const dragTo = (dropTarget: HTMLElement) => {
    Object.defineProperty(document, "elementFromPoint", {
      configurable: true,
      value: jest.fn(() => dropTarget),
    });
    const dragSource = container.querySelector(".chrono-record-inner") as HTMLElement;
    dispatchPointerEvent(dragSource, "pointerdown", {
      button: 0,
      clientX: 40,
      clientY: 40,
      pointerId: 1,
    });
    dispatchPointerEvent(window, "pointermove", {
      clientX: 80,
      clientY: 80,
      pointerId: 1,
    });
    expect(container.querySelector(".chrono-drag-preview")).toBeInTheDocument();
    dispatchPointerEvent(window, "pointerup", {
      clientX: 80,
      clientY: 80,
      pointerId: 1,
    });
  };

  dragTo(screen.getByRole("button", { name: "Inserisci dopo l'ultimo brano" }));
  expect(screen.getAllByText("1990")).toHaveLength(2);
  expect(screen.getByText("2000")).toBeInTheDocument();
  expect(container.querySelector(".chrono-record")).toHaveClass("is-broken");
  expect(container.querySelector(".chrono-record-info b")).toHaveTextContent("1990");
  expect(screen.queryByRole("button", { name: /inserisci/i })).not.toBeInTheDocument();
  expect(container.querySelector(".chrono-date-card.is-placement-correction")).toHaveTextContent(
    "POSIZIONE CORRETTA"
  );
  expect(screen.getByText(/Posizione sbagliata: il brano è stato inserito/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Continua" }));

  expect(screen.getByText("FINE PARTITA")).toBeInTheDocument();
  expect(screen.getByLabelText("Anno 2000, posizione corretta")).toHaveClass("is-correct");
  expect(
    screen.getByLabelText("Anno 1990, brano tentato ma non posizionato correttamente")
  ).toHaveClass("is-incorrect");
});

test("spending a skip deducts one bonus", () => {
  jest.spyOn(Math, "random").mockReturnValue(0.9);
  jest
    .spyOn(HTMLMediaElement.prototype, "pause")
    .mockImplementation(() => undefined);
  render(
    <ChronoOrderGame
      songs={songs}
      accessToken="test-token"
      onBack={jest.fn()}
    />
  );

  fireEvent.click(screen.getByRole("button", { name: /salta/i }));

  expect(
    screen.getByLabelText("2 bonus rimasti")
  ).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Continua" })).toBeInTheDocument();
  expect(screen.queryByText("BRANO 1 DI 10")).not.toBeInTheDocument();
  expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
});

test("shows the artist hint on the record for one bonus", () => {
  jest.spyOn(Math, "random").mockReturnValue(0.9);
  const { container } = render(
    <ChronoOrderGame
      songs={songs}
      accessToken="test-token"
      onBack={jest.fn()}
    />
  );

  const helpButton = screen.getByRole("button", { name: /aiuto/i });
  expect(container.querySelector(".chrono-record-front .chrono-record-center")).toHaveTextContent("?");
  fireEvent.click(helpButton);

  expect(screen.getByLabelText("2 bonus rimasti")).toBeInTheDocument();
  expect(container.querySelector(".chrono-record-front .chrono-record-center")).toHaveTextContent(
    "Artista A"
  );
  expect(helpButton).toBeDisabled();
});

test("loads a new set of songs when restarting and excludes the previous set", async () => {
  jest.spyOn(Math, "random").mockReturnValue(0.9);
  jest
    .spyOn(HTMLMediaElement.prototype, "pause")
    .mockImplementation(() => undefined);
  const nextSongs: ChronoSong[] = [
    { id: "third", title: "Terza canzone", artist: "Artista C", year: 1980, audioUrl: "third.mp3" },
    { id: "fourth", title: "Quarta canzone", artist: "Artista D", year: 2010, audioUrl: "fourth.mp3" },
  ];
  (getChronoSongs as jest.Mock).mockResolvedValue(nextSongs);
  const { container } = render(
    <ChronoOrderGame
      songs={songs}
      accessToken="test-token"
      onBack={jest.fn()}
    />
  );

  fireEvent.click(screen.getByRole("button", { name: /salta/i }));
  fireEvent.click(screen.getByRole("button", { name: "Continua" }));
  fireEvent.click(screen.getByRole("button", { name: /salta/i }));
  fireEvent.click(
    screen.getByRole("button", {
      name: "Inserisci tra gli anni prima di 2000, Prima canzone",
    })
  );
  fireEvent.click(screen.getByRole("button", { name: "Gioca ancora" }));

  expect(getChronoSongs).toHaveBeenCalledWith("test-token", ["first", "second"]);
  await screen.findByLabelText("Anteprima del brano da indovinare");
  expect(container.querySelector("audio")).toHaveAttribute("src", "third.mp3");
});

test("shows unattempted songs in gray at the end of a lost round", async () => {
  jest.spyOn(Math, "random").mockReturnValue(0.9);
  jest
    .spyOn(HTMLMediaElement.prototype, "pause")
    .mockImplementation(() => undefined);
  const search = getList as jest.MockedFunction<typeof getList>;
  search.mockResolvedValue([
    { label: "Artista - Risposta errata", value: "RispostaErrata" },
  ]);
  const roundSongs: ChronoSong[] = [
    { id: "one", title: "Brano uno", artist: "Artista 1", year: 2000, audioUrl: "one.mp3" },
    { id: "two", title: "Brano due", artist: "Artista 2", year: 1990, audioUrl: "two.mp3" },
    { id: "three", title: "Brano tre", artist: "Artista 3", year: 1980, audioUrl: "three.mp3" },
    { id: "four", title: "Brano quattro", artist: "Artista 4", year: 1970, audioUrl: "four.mp3" },
  ];
  render(
    <ChronoOrderGame
      songs={roundSongs}
      accessToken="test-token"
      onBack={jest.fn()}
    />
  );

  const submitWrongGuess = async () => {
    fireEvent.change(screen.getByLabelText("Titolo della canzone"), {
      target: { value: "err" },
    });
    fireEvent.click(
      await screen.findByRole("option", { name: "Artista - Risposta errata" })
    );
    fireEvent.click(screen.getByRole("button", { name: /conferma/i }));
  };

  await submitWrongGuess();
  fireEvent.click(screen.getByRole("button", { name: "Continua" }));
  await submitWrongGuess();
  fireEvent.click(screen.getByRole("button", { name: "Inserisci dopo l'ultimo brano" }));
  fireEvent.click(screen.getByRole("button", { name: "Continua" }));
  await submitWrongGuess();
  fireEvent.click(screen.getByRole("button", { name: "Inserisci dopo l'ultimo brano" }));
  fireEvent.click(screen.getByRole("button", { name: "Continua" }));

  expect(screen.getByLabelText("Anno 1970, brano non tentato")).toHaveClass("is-unattempted");
  expect(screen.getByLabelText("Anno 1990, brano tentato ma non posizionato correttamente")).toHaveClass(
    "is-incorrect"
  );
});
