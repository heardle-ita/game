import { getGameRoute } from "./gameRouting";

test("maps the mini-game paths to their routes", () => {
  expect(getGameRoute("/")).toBe("hub");
  expect(getGameRoute("/game1")).toBe("heardle");
  expect(getGameRoute("/chronoGame")).toBe("chrono");
});

test("accepts a trailing slash on game URLs", () => {
  expect(getGameRoute("/game1/")).toBe("heardle");
  expect(getGameRoute("/chronoGame/")).toBe("chrono");
});
