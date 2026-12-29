"use client";

import { useEffect, useRef } from "react";
import { useMotion } from "@/lib/motion";

/** A disc that trails the mouse and turns whatever is under it inside out. */
export function Lens() {
  const disc = useRef<HTMLDivElement>(null);
  const motion = useMotion();

  useEffect(() => {
    const el = disc.current;
    if (!motion || !el || !matchMedia("(hover: hover) and (pointer: fine)").matches)
      return;

    const at = { x: 0, y: 0, size: 0 };
    const to = { x: 0, y: 0, size: 0 };
    let frame = 0;

    const draw = () => {
      at.x += (to.x - at.x) * 0.2;
      at.y += (to.y - at.y) * 0.2;
      at.size += (to.size - at.size) * 0.16;
      el.style.transform = `translate(${at.x}px, ${at.y}px) translate(-50%, -50%) scale(${at.size})`;
      const settled =
        Math.abs(to.x - at.x) + Math.abs(to.y - at.y) < 0.1 &&
        Math.abs(to.size - at.size) < 0.002;
      frame = settled ? 0 : requestAnimationFrame(draw);
    };
    const wake = () => {
      frame ||= requestAnimationFrame(draw);
    };
    const fit = (target: Element | null) => {
      to.size = target?.closest?.("a, button") ? 1 : 0.2;
      wake();
    };
    const onMove = (event: PointerEvent) => {
      if (to.size === 0) {
        at.x = event.clientX;
        at.y = event.clientY;
      }
      to.x = event.clientX;
      to.y = event.clientY;
      fit(event.target as Element | null);
    };
    // Scrolling slides links under a mouse that is standing still.
    const onScroll = () => {
      if (to.size) fit(document.elementFromPoint(to.x, to.y));
    };
    const onLeave = () => {
      to.size = 0;
      wake();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [motion]);

  return motion ? (
    <div ref={disc} aria-hidden="true" className="lens" />
  ) : null;
}
