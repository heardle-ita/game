import { render, screen } from '@testing-library/react';

jest.mock('./components/player/GameContext', () => ({
  GameContextProvider: ({ children }) => children,
}));
jest.mock('./components/player/PlayerContainer', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('./services/dataService', () => ({ getDailySong: jest.fn() }));
jest.mock('./services/function', () => ({ fetchServerDate: jest.fn() }));
jest.mock('./services/chronoService', () => ({ getChronoSongs: jest.fn() }));

import App from './App';

beforeEach(() => {
  window.history.replaceState({}, '', '/');
});

test('renders the mini-game hub and available games', () => {
  render(<App />);
  expect(
    screen.getByRole('heading', { name: /scegli una modalità/i })
  ).toBeInTheDocument();
  expect(
    screen.getByRole('link', { name: /heardle del giorno/i })
  ).toBeInTheDocument();
  expect(
    screen.getByRole('link', { name: /ordine nel tempo/i })
  ).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /heardle del giorno/i })).toHaveAttribute('href', '/game1');
  expect(screen.getByRole('link', { name: /ordine nel tempo/i })).toHaveAttribute('href', '/chronoGame');
});
