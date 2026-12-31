import { act, fireEvent, render, screen } from "@testing-library/react";
import ChronoOrderGame from "./ChronoOrderGame";
import { ChronoSong } from "../../types/interfaces/chronoSong";
import { getList } from "../../services/spotifyService";
import { SongOption } from "../../types/interfaces/options";

jest.mock("../../services/spotifyService", () => ({
  getList: jest.fn(),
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
  fireEvent.click(screen.getByRole("button", { name: "Conferma" }));

  expect(screen.getByRole("status")).toHaveTextContent("riferimento (2000)");
  expect(screen.getByText("Prima canzone")).toBeInTheDocument();
  expect(screen.getByText("Artista A")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Continua" }));

  fireEvent.change(screen.getByLabelText("Titolo della canzone"), {
    target: { value: "Pri" },
  });
  fireEvent.click(
    await screen.findByRole("option", { name: "Artista A - Prima canzone" })
  );
  fireEvent.click(screen.getByRole("button", { name: "Conferma" }));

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
  expect(screen.getByText("????")).toBeInTheDocument();
  expect(screen.queryByText("1990")).not.toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent("Posizione sbagliata");

  dragTo(
    screen.getByRole("button", {
      name: "Inserisci tra gli anni prima di 2000, Prima canzone",
    })
  );

  expect(screen.getByRole("heading", { name: "Hai completato la cronologia!" })).toBeInTheDocument();
  expect(screen.getByText("1990")).toBeInTheDocument();
  expect(screen.getByText("2000")).toBeInTheDocument();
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

  fireEvent.click(screen.getByRole("button", { name: /Salta l’indovinello/ }));

  expect(
    screen.getByLabelText("2 bonus rimasti")
  ).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Continua" })).toBeInTheDocument();
  expect(screen.queryByText("BRANO 1 DI 10")).not.toBeInTheDocument();
  expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
});
