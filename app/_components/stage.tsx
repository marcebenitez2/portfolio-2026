"use client";

import { useEffect, useRef } from "react";
import { setMotion, useMotion } from "@/lib/motion";

/** The canvas behind the page. Loads the 3D code only when motion is on. */
export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const motion = useMotion();

  useEffect(() => {
    if (!motion) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    import("@/lib/stage")
      .then(({ startStage }) => {
        if (cancelled || !canvas.current) return;
        stop = startStage(canvas.current, document.documentElement);
      })
      .catch((error) => {
        // No GPU, or the chunk failed to load: fall back to the plain page.
        console.error(error);
        setMotion(false, false);
      });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [motion]);

  // A canvas keeps its first WebGL context forever, so each run gets a new one.
  return motion ? (
    <canvas ref={canvas} aria-hidden="true" className="stage-canvas" />
  ) : null;
}
