import type { CSSProperties } from "react";
import Image from "next/image";
import bubble from "./stills/bubble.webp";
import clock from "./stills/clock.webp";
import cloche from "./stills/cloche.webp";
import coil from "./stills/coil.webp";
import name from "./stills/name.webp";
import nameSmall from "./stills/name-small.webp";
import socket from "./stills/socket.webp";

const stills = { bubble, clock, cloche, coil, name, socket };

/** The width of the screen the figures were taken from, in image pixels. */
const SCREEN = 2880;

/**
 * A frame of the 3D scene, for the page without animations. Hidden otherwise,
 * and since it is lazy it is not even downloaded then.
 *
 * The files are ready to serve: `next start` 16.2.6 never answers again for a
 * size whose first request was cut short, so they skip the image optimizer.
 */
export function Still({ of }: { of: keyof typeof stills }) {
  const image = stills[of];
  return (
    <picture className="contents">
      {of === "name" && (
        <source media="(max-width: 47.99rem)" srcSet={nameSmall.src} />
      )}
      <Image
        src={image}
        alt=""
        unoptimized
        className={`still still-${of}`}
        style={{ "--share": (image.width / SCREEN).toFixed(3) } as CSSProperties}
      />
    </picture>
  );
}
