import { fireEvent, render, screen } from '@testing-library/react';

jest.mock('./components/player/GameContext', () => ({
  GameContextProvider: ({ children }) => children,
}));
jest.mock('./components/player/PlayerContainer', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('./components/Header', () => () => null);
jest.mock('./services/dataService', () => ({ getDailySong: jest.fn() }));
jest.mock('./services/function', () => ({ fetchServerDate: jest.fn() }));
jest.mock('./services/chronoService', () => ({ getChronoSongs: jest.fn() }));
jest.mock('./services/spotifyService', () => ({ getAccessToken: jest.fn() }));

import App from './App';
import { getAccessToken } from './services/spotifyService';

beforeEach(() => {
  jest.clearAllMocks();
  delete window.revisitCkyConsent;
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
  const openPreferences = jest.fn();
  window.revisitCkyConsent = openPreferences;
  const preferencesButton = screen.getByRole('button', { name: /gestisci preferenze cookie/i });
  expect(preferencesButton).toHaveClass('cky-banner-element');
  fireEvent.click(preferencesButton);
  expect(openPreferences).toHaveBeenCalledTimes(1);
});

test('opens legal pages from the hub without initializing game services', () => {
  const openPreferences = jest.fn();
  window.revisitCkyConsent = openPreferences;
  render(<App />);
  fireEvent.click(screen.getByRole('link', { name: 'Privacy Policy' }));

  expect(
    screen.getByRole('heading', { name: 'Informativa Privacy' })
  ).toBeInTheDocument();
  expect(getAccessToken).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole('button', { name: /torna ai giochi/i }));
  fireEvent.click(screen.getByRole('link', { name: 'Cookie Policy' }));

  expect(screen.getByRole('heading', { name: 'Cookie Policy' })).toBeInTheDocument();
  const preferencesButton = screen.getByRole('button', { name: /gestisci preferenze cookie/i });
  expect(preferencesButton).toHaveClass('cky-banner-element');
  fireEvent.click(preferencesButton);
  expect(openPreferences).toHaveBeenCalledTimes(1);
  expect(getAccessToken).not.toHaveBeenCalled();
});

test('shows an error if the CookieYes preference panel is unavailable', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /gestisci preferenze cookie/i }));

  expect(screen.getByRole('alert')).toHaveTextContent(
    'Le preferenze cookie non sono disponibili'
  );
});

test('renders a legal page when its route is loaded directly', () => {
  window.history.replaceState({}, '', '/privacy-policy');

  render(<App />);

  expect(
    screen.getByRole('heading', { name: 'Informativa Privacy' })
  ).toBeInTheDocument();
  expect(getAccessToken).not.toHaveBeenCalled();
});
