export type GameRoute = "hub" | "heardle" | "chrono" | "privacy" | "cookies";

export const GAME_ROUTE_PATHS: Record<GameRoute, string> = {
  hub: "/",
  heardle: "/heardle",
  chrono: "/chrono",
  privacy: "/privacy-policy",
  cookies: "/cookie-policy",
};

export function getGameRoute(pathname: string): GameRoute {
  const normalizedPath = pathname.replace(/\/+$/, "") || "/";

  if (
    normalizedPath === GAME_ROUTE_PATHS.heardle ||
    normalizedPath === "/game1"
  ) {
    return "heardle";
  }
  if (
    normalizedPath === GAME_ROUTE_PATHS.chrono ||
    normalizedPath === "/chronoGame"
  ) {
    return "chrono";
  }
  if (normalizedPath === GAME_ROUTE_PATHS.privacy) return "privacy";
  if (normalizedPath === GAME_ROUTE_PATHS.cookies) return "cookies";
  return "hub";
}
