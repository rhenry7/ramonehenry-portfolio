"use client";

import { useEffect, useId, useState } from "react";

/**
 * Renders a Mermaid chart as SVG in the browser. Mermaid is large, so it's
 * loaded only when a chart is on the page. The SVG is decorative: pass the
 * same content as text in `description` for screen readers.
 */
export function Mermaid({ chart, description }: { chart: string; description: React.ReactNode }) {
  const id = `mmd-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "base",
          fontFamily: 'Tahoma, "MS Sans Serif", Geneva, Verdana, sans-serif',
          // Windows '94 chrome: grey boxes, black lines, navy accents.
          themeVariables: {
            fontSize: "13px",
            primaryColor: "#c0c0c0",
            primaryTextColor: "#000000",
            primaryBorderColor: "#000000",
            lineColor: "#000000",
            edgeLabelBackground: "#ffffff",
            tertiaryColor: "#ffffff",
          },
          // Labels break lines with <br/> themselves; a wide wrapping width stops Mermaid re-wrapping them.
          markdownAutoWrap: false,
          flowchart: { curve: "linear", padding: 10, nodeSpacing: 24, rankSpacing: 34, useMaxWidth: true, wrappingWidth: 400 },
        });
        const result = await mermaid.render(id, chart);
        if (!cancelled) setSvg(result.svg);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [chart, id]);

  return (
    <>
      {svg ? (
        // Mermaid's own output, rendered with securityLevel "strict" from a chart in this repo.
        <div aria-hidden className="flex justify-center [&_svg]:h-auto [&_svg]:max-w-full" dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <p aria-hidden className="flex min-h-[200px] items-center justify-center text-xs text-bevel">
          {failed ? "The diagram couldn\u2019t load." : "Loading diagram\u2026"}
        </p>
      )}
      <div className="sr-only">{description}</div>
    </>
  );
}
