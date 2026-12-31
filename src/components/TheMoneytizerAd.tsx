import { useEffect, useRef } from "react";

type TheMoneytizerAdProps = {
  siteId: string;
  formatId: number;
};

function TheMoneytizerAd({ siteId, formatId }: TheMoneytizerAdProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const generatorScript = document.createElement("script");
    generatorScript.src = `https://ads.themoneytizer.com/s/gen.js?type=${formatId}`;
    generatorScript.async = false;
    generatorScript.onerror = () => {
      console.error("Failed to load TheMoneytizer generator script.", generatorScript.src);
    };

    const requestScript = document.createElement("script");
    requestScript.src = `https://ads.themoneytizer.com/s/requestform.js?siteId=${encodeURIComponent(siteId)}&formatId=${formatId}`;
    requestScript.async = false;
    requestScript.onerror = () => {
      console.error("Failed to load TheMoneytizer request script.", requestScript.src);
    };

    container.append(generatorScript, requestScript);

    return () => {
      container.replaceChildren();
    };
  }, [formatId, siteId]);

  return <div id={`${siteId}-${formatId}`} ref={containerRef} />;
}

export default TheMoneytizerAd;
