"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Desktop } from "@/components/desktop/desktop";

const ComputerScene = dynamic(() => import("@/components/computer/scene"), { ssr: false });

/** Big enough, with a mouse: phones, tablets and narrow windows get the flat desktop. */
const BIG_WITH_MOUSE = "(min-width: 900px) and (pointer: fine)";

/** WebGL works, and the window is big enough and has a mouse. */
function wants3D() {
  if (!window.matchMedia(BIG_WITH_MOUSE).matches) return false;
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

/**
 * The home page: the 3D computer on large screens with a mouse, the flat
 * desktop everywhere else (and if the model fails to load). The flat desktop
 * is what the server renders, so the content is in the HTML either way.
 */
export function Home({ initialProject }: { initialProject?: string }) {
  const [mode, setMode] = useState<"pending" | "3d" | "flat">("pending");
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- depends on the browser, known only after mount
    setMode(wants3D() ? "3d" : "flat");
    // Follow the window as it's resized or a tablet is rotated, so a narrow window always gets
    // the flat desktop.
    const query = window.matchMedia(BIG_WITH_MOUSE);
    const onChange = () => setMode(wants3D() ? "3d" : "flat");
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  if (mode === "3d" && !failed) return <ComputerScene initialProject={initialProject} onFail={() => setFailed(true)} />;
  return (
    <div style={mode === "pending" ? { visibility: "hidden" } : undefined}>
      <Desktop initialProject={initialProject} />
    </div>
  );
}
