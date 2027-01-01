import { fireEvent, render, screen } from "@testing-library/react";
import Header from "./Header";
import About from "./header/About";
import GameHelp from "./header/GameHelp";

const mockDispatch = jest.fn();
let mockCurrentModal = "";

jest.mock("./header/ModalContext", () => ({
  useModalData: () => ({
    dispatch: mockDispatch,
    state: { currentModal: mockCurrentModal },
  }),
}));

beforeEach(() => {
  mockDispatch.mockClear();
});

test("hub shows about, heart, and versions without statistics", () => {
  render(<Header view="hub" />);

  expect(screen.getByRole("button", { name: "Informazioni su Heardle Italia" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Ringraziamenti" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Altre modalità" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Statistiche" })).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Informazioni su Heardle Italia" }));
  expect(mockDispatch).toHaveBeenCalledWith({ type: "About" });
});

test("each mini-game shows its own help and only Heardle shows statistics", () => {
  const { rerender } = render(<Header view="heardle" />);

  fireEvent.click(screen.getByRole("button", { name: "Come si gioca a Heardle" }));
  expect(mockDispatch).toHaveBeenCalledWith({ type: "DailyHelp" });
  expect(screen.getByRole("button", { name: "Statistiche" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Ringraziamenti" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Altre modalità" })).not.toBeInTheDocument();

  rerender(<Header view="chrono" />);
  fireEvent.click(screen.getByRole("button", { name: "Come si gioca a Ordine nel tempo" }));
  expect(mockDispatch).toHaveBeenCalledWith({ type: "ChronoHelp" });
  expect(screen.queryByRole("button", { name: "Statistiche" })).not.toBeInTheDocument();
});

test("about popup explains Heardle Italia and the games on the page", () => {
  mockCurrentModal = "About";
  render(<About />);

  expect(screen.getByRole("heading", { name: "Che cos’è Heardle Italia?" })).toBeInTheDocument();
  expect(screen.getByText(/pagina di giochi musicali/i)).toBeInTheDocument();
  expect(screen.getByText(/Ordine nel tempo/)).toBeInTheDocument();
  mockCurrentModal = "";
});

test("game help explains how to play the selected mode", () => {
  mockCurrentModal = "ChronoHelp";
  render(<GameHelp />);

  expect(screen.getByRole("heading", { name: "Come si gioca a Ordine nel tempo" })).toBeInTheDocument();
  expect(screen.getByText(/trascina il disco nella cronologia/i)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Chiudi" }));
  expect(mockDispatch).toHaveBeenCalledWith({ type: "Reset" });
  mockCurrentModal = "";
});
