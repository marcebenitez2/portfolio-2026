import type { CSSProperties } from "react";

/**
 * Dark and light themes that take turns down the page. Each one is a single
 * color: the text is always its exact opposite (the page is drawn with
 * `mix-blend-mode: difference`), so only colors far from mid-gray work here.
 *
 * Few on purpose. Night and paper are neutral, indigo and citron are each
 * other's opposite, and sun is kept for the moment the light comes on.
 */
export const themes = {
  night: "#0b0b14",
  paper: "#efefe9",
  indigo: "#1c174f",
  citron: "#e3e8b0",
  sun: "#ffda1f",
} as const satisfies Record<string, string>;

export type ThemeName = keyof typeof themes;

/** The colors of the 3D cast. Coral belongs to the plug and leads every change of theme. */
export const cast = {
  cream: "#fff3dc",
  coral: "#ff4a36",
  blue: "#5660e8",
  yellow: "#ffda1f",
} as const;

export type RGB = [number, number, number];

/** Channels from 0 to 1, as written: no conversion to linear light. */
export function rgb(hex: string): RGB {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function hex(color: RGB) {
  const channel = (v: number) =>
    Math.round(v * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${color.map(channel).join("")}`;
}

const opposite = (color: string) =>
  hex(rgb(color).map((v) => 1 - v) as RGB);

/** Attributes that paint an element with a theme. */
export function themed(name: ThemeName, style?: CSSProperties) {
  const bg = themes[name];
  return {
    "data-theme": name,
    style: { "--bg": bg, "--fg": opposite(bg), ...style } as CSSProperties,
  };
}
