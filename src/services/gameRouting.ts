export type GameRoute = "hub" | "heardle" | "chrono";

export const GAME_ROUTE_PATHS: Record<GameRoute, string> = {
  hub: "/",
  heardle: "/game1",
  chrono: "/chronoGame",
};

export function getGameRoute(pathname: string): GameRoute {
  const normalizedPath = pathname.replace(/\/+$/, "") || "/";

  if (normalizedPath === GAME_ROUTE_PATHS.heardle) return "heardle";
  if (normalizedPath === GAME_ROUTE_PATHS.chrono) return "chrono";
  return "hub";
}
