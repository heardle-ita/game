import { render } from "@testing-library/react";
import TheMoneytizerAd from "./TheMoneytizerAd";

test("loads the requested TheMoneytizer scripts inside its format div", () => {
  const { container } = render(<TheMoneytizerAd siteId="138583" formatId={6} />);
  const adContainer = container.querySelector('[id="138583-6"]');

  if (!adContainer) {
    throw new Error("The TheMoneytizer format container was not rendered.");
  }

  const scripts = Array.from(adContainer.querySelectorAll("script"));
  expect(scripts.map((script) => script.src)).toEqual([
    "https://ads.themoneytizer.com/s/gen.js?type=6",
    "https://ads.themoneytizer.com/s/requestform.js?siteId=138583&formatId=6",
  ]);
  expect(scripts.every((script) => script.async === false)).toBe(true);
});

test("loads TheMoneytizer interstitial format 15", () => {
  const { container } = render(
    <TheMoneytizerAd siteId="138583" formatId={15} scriptPlacement="head" />
  );
  const adContainer = container.querySelector('[id="138583-15"]');

  if (!adContainer) {
    throw new Error("The TheMoneytizer interstitial container was not rendered.");
  }

  const scripts = Array.from(document.head.querySelectorAll<HTMLScriptElement>("script[src]")).filter(
    (script) => script.src.includes("formatId=15") || script.src.includes("type=15")
  );
  expect(scripts.map((script) => script.src)).toEqual([
    "https://ads.themoneytizer.com/s/gen.js?type=15",
    "https://ads.themoneytizer.com/s/requestform.js?siteId=138583&formatId=15",
  ]);
  expect(scripts.every((script) => script.parentElement === document.head)).toBe(true);
});
